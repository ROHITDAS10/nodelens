
export function minifyContent(
  content: string,
  extension: string
): string {
  const normalizedExtension = extension.toLowerCase();

  const hashCommentExtensions = new Set([
    ".py",
    ".sh",
    ".yml",
    ".yaml",
    ".toml",
    ".rb",
    ".r",
  ]);

  const slashCommentExtensions = new Set([
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".mjs",
    ".cjs",
    ".css",
    ".scss",
    ".java",
    ".c",
    ".cpp",
    ".h",
    ".hpp",
    ".go",
    ".rs",
    ".swift",
    ".kt",
    ".kts",
    ".php",
    ".dart",
    ".vue",
    ".svelte",
  ]);

  const sqlCommentExtensions = new Set([".sql"]);

  const lines = content.split(/\r\n|\r|\n/);

  const filteredLines = lines.filter((line, index) => {
    const trimmed = line.trim();

    // Remove empty lines.
    if (!trimmed) return false;

    // Preserve shebangs.
    if (index === 0 && trimmed.startsWith("#!")) {
      return true;
    }

    // Remove full-line // comments only in relevant languages.
    if (
      slashCommentExtensions.has(normalizedExtension) &&
      trimmed.startsWith("//")
    ) {
      return false;
    }

    // Remove full-line # comments for relevant languages.
    if (
      hashCommentExtensions.has(normalizedExtension) &&
      trimmed.startsWith("#")
    ) {
      return false;
    }

    // Remove full-line SQL comments.
    if (
      sqlCommentExtensions.has(normalizedExtension) &&
      trimmed.startsWith("--")
    ) {
      return false;
    }

    return true;
  });

  // Preserve indentation while removing unnecessary blank lines.
  return filteredLines.join("\n");
}
