
import type { ProjectFile } from "../types";

export interface FileEntry {
  file: File;
  path: string;
}

export interface IngestedProject {
  name: string;
  files: ProjectFile[];
}

function normalizePath(path: string): string {
  return path
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "");
}

function getExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");

  if (lastDot <= 0) {
    return "";
  }

  return filename.slice(lastDot).toLowerCase();
}

export function createProjectFiles(
  entries: FileEntry[]
): IngestedProject {
  if (entries.length === 0) {
    return {
      name: "project",
      files: [],
    };
  }

  const normalizedEntries = entries.map((entry) => ({
    file: entry.file,
    path: normalizePath(entry.path),
  }));

  // Folder picker paths normally begin with the selected folder name.
  const firstPath = normalizedEntries[0].path;
  const rootName = firstPath.split("/")[0] || "project";

  const files: ProjectFile[] = normalizedEntries.map(
    ({ file, path }) => {
      const segments = path.split("/");

      // Remove the selected root folder from each relative path.
      const relativePath =
        segments.length > 1 && segments[0] === rootName
          ? segments.slice(1).join("/")
          : path;

      const name = relativePath.split("/").pop() || file.name;

      return {
        id: relativePath,
        path: relativePath,
        name,
        extension: getExtension(name),
        size: file.size,
        lastModified: file.lastModified,
        file,
      };
    }
  );

  return {
    name: rootName,
    files,
  };
}

export function getEntriesFromFileList(
  fileList: FileList
): FileEntry[] {
  return Array.from(fileList).map((file) => ({
    file,
    path:
      (file as File & { webkitRelativePath?: string })
        .webkitRelativePath || file.name,
  }));
}
