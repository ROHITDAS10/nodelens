export interface Env {
  ALLOWED_ORIGINS?: string;
}

const MAX_ZIP_BYTES = 15 * 1024 * 1024; // 15 MB compressed cap
const FETCH_TIMEOUT_MS = 12_000;
const CACHE_TTL_SECONDS = 300; // 5 min dedupe across users

// Best-effort Free-plan rate limit (per isolate / POP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const ipHits = new Map<string, number[]>();

const SAFE_SEGMENT = /^[A-Za-z0-9._-]{1,100}$/;
const SAFE_REF = /^[A-Za-z0-9._/-]{1,120}$/;

function getCorsHeaders(origin: string | null, allowedList: string[]): HeadersInit {
  const allowed = origin && allowedList.includes(origin) ? origin : "";
  return {
    ...(allowed ? { "Access-Control-Allow-Origin": allowed } : {}),
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function isValidRef(ref: string): boolean {
  if (!SAFE_REF.test(ref)) return false;
  return !ref.includes("..") && !ref.startsWith("/") && !ref.endsWith("/");
}

function checkRateLimit(ip: string, now: number): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipHits.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipHits.set(ip, recent);

  // Light pruning to bound isolate memory
  if (ipHits.size > 2000) {
    for (const [key, timestamps] of ipHits.entries()) {
      const kept = timestamps.filter((ts) => ts > cutoff);
      if (kept.length === 0) ipHits.delete(key);
      else ipHits.set(key, kept);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const allowedOrigins = (env.ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const origin = request.headers.get("Origin");
    const corsHeaders = getCorsHeaders(origin, allowedOrigins);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (allowedOrigins.length > 0 && (!origin || !allowedOrigins.includes(origin))) {
      return new Response("Forbidden origin", { status: 403, headers: corsHeaders });
    }

    const clientIp = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const rate = checkRateLimit(clientIp, Date.now());
    if (!rate.allowed) {
      return new Response("Too many requests. Please wait a moment and try again.", {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": String(rate.retryAfterSec),
        },
      });
    }

    const url = new URL(request.url);
    const owner = url.searchParams.get("owner")?.trim() ?? "";
    const repo = url.searchParams.get("repo")?.trim() ?? "";
    const ref = url.searchParams.get("ref")?.trim() || "HEAD";

    if (!SAFE_SEGMENT.test(owner) || !SAFE_SEGMENT.test(repo) || !isValidRef(ref)) {
      return new Response("Invalid repository parameters", { status: 400, headers: corsHeaders });
    }

    const cacheKey = new Request(
      `https://cache.nodelens.internal/gh-zip?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}&ref=${encodeURIComponent(ref)}`,
      { method: "GET" }
    );

    const cache = caches.default;
    const cached = await cache.match(cacheKey);
    if (cached) {
      const headers = new Headers(cached.headers);
      Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
      headers.set("X-Cache", "HIT");
      return new Response(cached.body, { status: cached.status, headers });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const upstreamUrl =
      ref === "HEAD"
        ? `https://codeload.github.com/${owner}/${repo}/zip/HEAD`
        : `https://codeload.github.com/${owner}/${repo}/zip/${encodeURIComponent(ref)}`;

    let upstream: Response;
    try {
      upstream = await fetch(upstreamUrl, {
        signal: controller.signal,
        headers: { "User-Agent": "NodeLens-Importer" },
      });
    } catch {
      clearTimeout(timeoutId);
      return new Response("Upstream timeout or network error", { status: 504, headers: corsHeaders });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!upstream.ok || !upstream.body) {
      return new Response(`GitHub archive error (${upstream.status})`, {
        status: upstream.status === 404 ? 404 : 502,
        headers: corsHeaders,
      });
    }

    const contentLength = Number(upstream.headers.get("Content-Length") ?? "0");
    if (contentLength > MAX_ZIP_BYTES) {
      return new Response("Repository archive exceeds size limit", { status: 413, headers: corsHeaders });
    }

    let totalBytes = 0;
    const reader = upstream.body.getReader();

    const guardedStream = new ReadableStream<Uint8Array>({
      async pull(controllerStream) {
        try {
          const { done, value } = await reader.read();
          if (done) {
            controllerStream.close();
            return;
          }
          totalBytes += value.byteLength;
          if (totalBytes > MAX_ZIP_BYTES) {
            reader.cancel();
            controllerStream.error(new Error("SIZE_LIMIT_EXCEEDED"));
            return;
          }
          controllerStream.enqueue(value);
        } catch (err) {
          controllerStream.error(err);
        }
      },
      cancel() {
        reader.cancel();
      },
    });

    const responseHeaders = new Headers(corsHeaders);
    responseHeaders.set("Content-Type", "application/zip");
    responseHeaders.set("Cache-Control", `public, max-age=${CACHE_TTL_SECONDS}`);
    responseHeaders.set("X-Cache", "MISS");

    const [clientStream, cacheStream] = guardedStream.tee();
    const cacheResponse = new Response(cacheStream, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}`,
      },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheResponse));

    return new Response(clientStream, { status: 200, headers: responseHeaders });
  },
};