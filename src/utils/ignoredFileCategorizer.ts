import type { IgnoredProjectFile } from "../types";

export type IgnoredFileCategory =
  | "dependencies"
  | "build"
  | "version-control"
  | "environment"
  | "data-config"
  | "documents"
  | "web-assets"
  | "media-binary"
  | "minified"
  | "other";

export interface IgnoredFileGroup {
  id: IgnoredFileCategory;
  label: string;
  description: string;
  files: IgnoredProjectFile[];
}

const categoryDefinitions: Omit<IgnoredFileGroup, "files">[] = [
  {
    id: "data-config",
    label: "Data & Configuration",
    description: "JSON, YAML, XML, CSV, TOML and configuration files.",
  },
  {
    id: "documents",
    label: "Documents",
    description: "PDF, Word, Excel, PowerPoint and text documents.",
  },
  {
    id: "web-assets",
    label: "Web Assets",
    description: "SVG, images, fonts and design assets.",
  },
  {
    id: "dependencies",
    label: "Dependencies",
    description: "Third-party packages and vendor directories.",
  },
  {
    id: "build",
    label: "Build & Generated Files",
    description: "Build output, caches and generated files.",
  },
  {
    id: "version-control",
    label: "Version Control",
    description: "Git, SVN and other version-control internals.",
  },
  {
    id: "environment",
    label: "Environment & Secrets",
    description: "Environment files that may contain credentials.",
  },
  {
    id: "minified",
    label: "Minified Files",
    description: "Compressed JavaScript and CSS files.",
  },
  {
    id: "media-binary",
    label: "Media & Binary",
    description: "Audio, video, archives, executables and databases.",
  },
  {
    id: "other",
    label: "Other Ignored Files",
    description: "Files that do not fit another category.",
  },
];

const dependencyDirectories = new Set([
  "node_modules",
  "vendor",
  "bower_components",
]);

const buildDirectories = new Set([
  "dist",
  "build",
  "out",
  "target",
  "coverage",
  ".next",
  ".nuxt",
  ".output",
  ".angular",
  ".svelte-kit",
  ".vercel",
  ".netlify",
  ".cache",
  ".turbo",
  ".parcel-cache",
  ".vite",
  ".gradle",
  "__pycache__",
  ".pytest_cache",
  ".mypy_cache",
  ".ruff_cache",
  ".tox",
  ".nox",
  "venv",
  ".venv",
]);

const versionControlDirectories = new Set([
  ".git",
  ".svn",
  ".hg",
]);

const dataConfigExtensions = new Set([
  ".json",
  ".jsonc",
  ".json5",
  ".yaml",
  ".yml",
  ".toml",
  ".xml",
  ".ini",
  ".conf",
  ".config",
  ".properties",
  ".csv",
  ".tsv",
]);

const documentExtensions = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".odt",
  ".ods",
  ".odp",
  ".txt",
  ".md",
  ".rtf",
]);

const webAssetExtensions = new Set([
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".bmp",
  ".tiff",
  ".psd",
  ".ai",
  ".heic",
  ".raw",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
]);

const mediaBinaryExtensions = new Set([
  ".mp3",
  ".mp4",
  ".wav",
  ".ogg",
  ".mov",
  ".avi",
  ".webm",
  ".mkv",
  ".flac",
  ".aac",
  ".m4a",
  ".zip",
  ".rar",
  ".7z",
  ".tar",
  ".gz",
  ".bz2",
  ".xz",
  ".zst",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".bin",
  ".class",
  ".jar",
  ".war",
  ".pyc",
  ".pyo",
  ".wasm",
  ".o",
  ".obj",
  ".a",
  ".lib",
  ".pdb",
  ".db",
  ".sqlite",
  ".sqlite3",
  ".mdb",
]);

function normalizeExtension(ext: string): string {
  const lower = ext.trim().toLowerCase();
  if (!lower) return "";
  return lower.startsWith(".") ? lower : `.${lower}`;
}

function getPathSegments(filePath: string): string[] {
  return filePath
    .replace(/\\/g, "/")
    .toLowerCase()
    .split("/")
    .filter(Boolean);
}

export function isProtectedIgnoredFile(
  file: IgnoredProjectFile
): boolean {
  const pathSegments = getPathSegments(file.path);

  return pathSegments.includes("node_modules");
}

function getCategory(
  file: IgnoredProjectFile
): IgnoredFileCategory {
  const normalizedName = file.name.toLowerCase();
  const extension = normalizeExtension(file.extension);

  const pathSegments = getPathSegments(file.path);
  const parentDirectories = pathSegments.slice(0, -1);

  if (
    file.ignoreReason === "environment" ||
    normalizedName === ".env" ||
    normalizedName.startsWith(".env.")
  ) {
    return "environment";
  }

  if (
    parentDirectories.some((directory) =>
      versionControlDirectories.has(directory)
    )
  ) {
    return "version-control";
  }

  if (
    parentDirectories.some((directory) =>
      dependencyDirectories.has(directory)
    )
  ) {
    return "dependencies";
  }

  if (
    parentDirectories.some((directory) =>
      buildDirectories.has(directory)
    )
  ) {
    return "build";
  }

  if (
    file.ignoreReason === "minified" ||
    normalizedName.endsWith(".min.js") ||
    normalizedName.endsWith(".min.css")
  ) {
    return "minified";
  }

  if (dataConfigExtensions.has(extension)) {
    return "data-config";
  }

  if (documentExtensions.has(extension)) {
    return "documents";
  }

  if (webAssetExtensions.has(extension)) {
    return "web-assets";
  }

  if (mediaBinaryExtensions.has(extension)) {
    return "media-binary";
  }

  return "other";
}

export function groupIgnoredFiles(
  files: IgnoredProjectFile[]
): IgnoredFileGroup[] {
  const groups: IgnoredFileGroup[] = categoryDefinitions.map(
    (definition) => ({
      ...definition,
      files: [],
    })
  );

  const groupMap = new Map(
    groups.map((group) => [group.id, group])
  );

  for (const file of files) {
    const category = getCategory(file);
    groupMap.get(category)?.files.push(file);
  }

  return groups.filter((group) => group.files.length > 0);
}