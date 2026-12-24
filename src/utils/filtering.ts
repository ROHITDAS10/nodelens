
import type {
  ProjectFile,
  IgnoredProjectFile,
  IgnoreReason,
} from "../types";

import {
  IGNORE_DIRECTORIES,
  IGNORE_FILES,
  IGNORE_FILE_PREFIXES,
  IGNORE_EXTENSIONS,
} from "../config/ignoreRules";

const IGNORE_FILE_SUFFIXES = [
  ".min.js",
  ".min.css",
];

export function getIgnoreReason(
  file: ProjectFile
): IgnoreReason | null {
  const normalizedPath = file.path.toLowerCase();
  const normalizedName = file.name.toLowerCase();
  const normalizedExtension = file.extension.toLowerCase();

  const pathSegments = normalizedPath
    .split("/")
    .filter(Boolean);

  // Check ignored directories.
  const hasIgnoredDirectory = pathSegments
    .slice(0, -1)
    .some((segment) => IGNORE_DIRECTORIES.has(segment));

  if (hasIgnoredDirectory) {
    return "directory";
  }

  // Check explicitly ignored filenames.
  if (IGNORE_FILES.has(normalizedName)) {
    return "filename";
  }

  // Check environment files.
  if (
    IGNORE_FILE_PREFIXES.some((prefix) =>
      normalizedName.startsWith(prefix.toLowerCase())
    )
  ) {
    return "environment";
  }

  // Check ignored extensions.
  if (IGNORE_EXTENSIONS.has(normalizedExtension)) {
    return "extension";
  }

  // Check generic lockfiles.
  if (
    normalizedName.endsWith(".lock") ||
    normalizedName.endsWith(".lockb")
  ) {
    return "lockfile";
  }

  // Check minified files.
  if (
    IGNORE_FILE_SUFFIXES.some((suffix) =>
      normalizedName.endsWith(suffix)
    )
  ) {
    return "minified";
  }

  return null;
}

export function shouldIgnoreFile(file: ProjectFile): boolean {
  return getIgnoreReason(file) !== null;
}

export function classifyProjectFiles(files: ProjectFile[]) {
  const includedFiles: ProjectFile[] = [];
  const ignoredFiles: IgnoredProjectFile[] = [];

  for (const file of files) {
    const reason = getIgnoreReason(file);

    if (reason) {
      ignoredFiles.push({
        ...file,
        ignoreReason: reason,
      });
    } else {
      includedFiles.push(file);
    }
  }

  return {
    includedFiles,
    ignoredFiles,
  };
}
