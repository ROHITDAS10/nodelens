import { unzipSync } from "fflate";

const WORKER_URL = "https://nodelens-git-proxy.rohitdaas2244.workers.dev";
const SKIP_DIRS = ["node_modules/", ".git/", "dist/", "build/", ".next/"];
const SKIP_EXT = /\.(png|jpe?g|gif|webp|ico|pdf|zip|tar|gz|7z|rar|woff2?|ttf|eot|mp4|mp3|exe|dll|so|dylib|bin|lock)$/i;

const MAX_EXTRACTED_BYTES = 50 * 1024 * 1024; // 50 MB total decompressed cap
const MAX_FILE_COUNT = 1500;
const MAX_SINGLE_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB per text file

export type ImportedRepoFile = {
	file: File;
	relativePath: string;
};

function formatProxyError(status: number, bodyText: string): string {
	const trimmed = bodyText.trim();
	if (status === 413) {
		return "Repository archive exceeds the import size limit. Download the ZIP from GitHub and drop it below.";
	}
	if (status === 429) {
		return "Too many GitHub imports right now. Wait a moment or use the ZIP fallback below.";
	}
	if (status === 403) {
		return trimmed || "Import blocked by origin policy.";
	}
	if (status === 504) {
		return "GitHub archive request timed out. Try again or use the ZIP fallback below.";
	}
	return `Proxy failed (${status}): ${trimmed || "Unable to fetch archive."}`;
}

export async function fetchPublicRepoFiles(
	owner: string,
	repo: string,
	ref = "HEAD"
): Promise<ImportedRepoFile[]> {
	const endpoint = `${WORKER_URL}/?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}&ref=${encodeURIComponent(ref)}`;
	const res = await fetch(endpoint);
	if (!res.ok) {
		const bodyText = await res.text().catch(() => "");
		throw new Error(formatProxyError(res.status, bodyText));
	}

	const entries = unzipSync(new Uint8Array(await res.arrayBuffer()));
	const files: ImportedRepoFile[] = [];
	let totalExtractedBytes = 0;

	for (const [rawPath, bytes] of Object.entries(entries)) {
		if (rawPath.endsWith("/") || bytes.byteLength === 0) continue;

		totalExtractedBytes += bytes.byteLength;
		if (totalExtractedBytes > MAX_EXTRACTED_BYTES) {
			throw new Error(
				"Extracted repository is too large to load safely. Download the ZIP and use the folder dropzone below."
			);
		}

		const slashIdx = rawPath.indexOf("/");
		const relPath = slashIdx >= 0 ? rawPath.slice(slashIdx + 1) : rawPath;
		if (!relPath) continue;
		if (SKIP_DIRS.some((d) => relPath.includes(`/${d}`) || relPath.startsWith(d))) continue;
		if (SKIP_EXT.test(relPath)) continue;
		if (bytes.byteLength > MAX_SINGLE_FILE_BYTES) continue;

		if (files.length >= MAX_FILE_COUNT) {
			throw new Error(
				`Repository has more than ${MAX_FILE_COUNT} readable files. Download the ZIP and select the folder locally.`
			);
		}

		const copy = new Uint8Array(bytes.byteLength);
		copy.set(bytes);
		const file = new File([copy], relPath.split("/").pop() ?? relPath, {
			type: "text/plain",
		});

		files.push({ file, relativePath: relPath });
	}

	return files;
}