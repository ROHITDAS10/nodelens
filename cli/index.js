#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const targetDir = path.resolve(process.argv[2] || ".");
const projectName = path.basename(targetDir);
const outputFile = path.join(targetDir, "nodelens-output.xml");

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".wrangler",
  ".cloudflare",
  "coverage",
]);

const IGNORED_EXTS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".svg",
  ".pdf", ".zip", ".tar", ".gz", ".7z",
  ".mp4", ".mov", ".mp3", ".wav",
  ".woff", ".woff2", ".ttf", ".eot",
  ".exe", ".dll", ".so", ".dylib", ".lock",
]);

const IGNORED_FILES = new Set([
  "nodelens-output.xml",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
]);

const MAX_FILE_SIZE = 512 * 1024; // 512 KB cap per file

function walk(dir, baseDir = dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walk(fullPath, baseDir, results);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (IGNORED_EXTS.has(ext)) continue;

      const stat = fs.statSync(fullPath);
      if (stat.size > MAX_FILE_SIZE) continue;

      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, "/");
      results.push({ relPath, fullPath });
    }
  }
  return results;
}

const files = walk(targetDir).sort((a, b) => a.relPath.localeCompare(b.relPath));

const structure = files.map((f) => f.relPath).join("\n");
const contents = files
  .map((f) => {
    const text = fs.readFileSync(f.fullPath, "utf8");
    return `<file path="${f.relPath}">\n${text}\n</file>`;
  })
  .join("\n\n");

const output = `<project name="${projectName}">

<file_structure>
${structure}
</file_structure>

<file_contents>
${contents}
</file_contents>

</project>
`;

fs.writeFileSync(outputFile, output, "utf8");
console.log(`Done! Packed ${files.length} files into ${outputFile}`);