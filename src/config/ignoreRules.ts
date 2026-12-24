
export const IGNORE_DIRECTORIES = new Set([
  // Dependencies
  "node_modules",
  "vendor",
  "bower_components",

  // Version control
  ".git",
  ".svn",
  ".hg",

  // Build output
  "dist",
  "build",
  "out",
  "target",
  "coverage",

  // Framework-generated directories
  ".next",
  ".nuxt",
  ".output",
  ".angular",
  ".svelte-kit",
  ".vercel",
  ".netlify",

  // Caches
  ".cache",
  ".turbo",
  ".parcel-cache",
  ".vite",
  ".gradle",

  // Python environments and caches
  "__pycache__",
  ".pytest_cache",
  ".mypy_cache",
  ".ruff_cache",
  ".tox",
  ".nox",
  "venv",
  ".venv",
]);

export const IGNORE_FILES = new Set([
  // Operating system files
  ".DS_Store",
  "Thumbs.db",
  "desktop.ini",

  // JavaScript package lockfiles
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lock",
  "bun.lockb",

  // Other dependency lockfiles
  "composer.lock",
  "Cargo.lock",
  "Gemfile.lock",
  "Pipfile.lock",
  "poetry.lock",
  "uv.lock",
  "go.sum",
  "shrinkwrap.yaml",
  ".terraform.lock.hcl",
]);

export const IGNORE_FILE_PREFIXES = [
  // Environment and secret files
  ".env",
];

export const IGNORE_EXTENSIONS = new Set([
  // Images
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".bmp",
  ".tiff",
  ".svg",
  ".psd",
  ".ai",
  ".heic",
  ".raw",

  // Audio and video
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

  // Fonts
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",

  // Archives
  ".zip",
  ".rar",
  ".7z",
  ".tar",
  ".gz",
  ".bz2",
  ".xz",
  ".zst",

  // Executables and binaries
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

  // Database files
  ".db",
  ".sqlite",
  ".sqlite3",
  ".mdb",

  // Documents and other binary formats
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

  // Generated and temporary files
  ".map",
  ".log",
  ".tmp",
]);
