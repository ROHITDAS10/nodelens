
export interface ProjectFile {
  id: string;
  path: string;
  name: string;
  extension: string;
  size: number;
  lastModified: number;
  file: File;
}

export type IgnoreReason =
  | "directory"
  | "filename"
  | "environment"
  | "extension"
  | "lockfile"
  | "minified";

export interface IgnoredProjectFile extends ProjectFile {
  ignoreReason: IgnoreReason;
}

export interface ProcessedFile extends ProjectFile {
  content: string;
  lineCount: number;
  estimatedTokens: number;
}

export interface TreeNode {
  id: string;
  name: string;
  path: string;
  type: "file" | "directory";
  children?: TreeNode[];
  fileId?: string;
}

export interface Project {
  name: string;
  files: ProcessedFile[];
  ignoredFiles: IgnoredProjectFile[];
  tree: TreeNode[];
}

export type OutputMode = "tree" | "full" | "minified";

export interface TokenEstimate {
  totalTokens: number;
  totalLines: number;
  totalFiles: number;
}

export interface FileSelection {
  selectedIds: Set<string>;
}
