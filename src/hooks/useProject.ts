import { useRef, useState } from "react";

import type {
  ProcessedFile,
  ProjectFile,
  IgnoredProjectFile,
  TreeNode,
} from "../types";

import {
  createProjectFiles,
  getEntriesFromFileList,
  type FileEntry,
} from "../utils/ingestion";

import { classifyProjectFiles } from "../utils/filtering";
import { isProtectedIgnoredFile } from "../utils/ignoredFileCategorizer";
import { buildFileTree } from "../utils/treeBuilder";
import {
  readFileContent,
  countLines,
} from "../utils/fileReader";
import { estimateTokens } from "../utils/tokenEstimator";

interface ProjectState {
  name: string;
  files: ProcessedFile[];
  ignoredFiles: IgnoredProjectFile[];
  tree: TreeNode[];
}

async function processFile(
  file: ProjectFile
): Promise<ProcessedFile | null> {
  const content = await readFileContent(file);

  if (content === null) {
    return null;
  }

  return {
    ...file,
    content,
    lineCount: countLines(content),
    estimatedTokens: estimateTokens(content),
  };
}

export function useProject() {
  const [project, setProject] = useState<ProjectState | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const importRequestRef = useRef(0);

  async function importEntries(entries: FileEntry[]): Promise<void> {
    if (entries.length === 0) return;

    const requestId = ++importRequestRef.current;
    setIsProcessing(true);
    setError(null);
    setProject(null);

    try {
      // Step 1: Convert incoming files into NodeLens records.
      const ingested = createProjectFiles(entries);

      // Step 2: Classify files instead of permanently removing ignored files.
      const {
        includedFiles,
        ignoredFiles,
      } = classifyProjectFiles(ingested.files);

      // Step 3: Process normal files, skipping binary content.
      const results = await Promise.all(
        includedFiles.map(processFile)
      );
      if (importRequestRef.current !== requestId) return;

      const processedFiles: ProcessedFile[] = results.filter(
        (file): file is ProcessedFile => file !== null
      );

      // Step 4: Build the folder hierarchy.
      const tree = buildFileTree(processedFiles);

      // Step 5: Save the project, including ignored files.
      setProject({
        name: ingested.name,
        files: processedFiles,
        ignoredFiles,
        tree,
      });
    } catch (err) {
      if (importRequestRef.current !== requestId) return;
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while processing the project."
      );
    } finally {
      if (importRequestRef.current === requestId) {
        setIsProcessing(false);
      }
    }
  }

  async function includeIgnoredFile(fileId: string): Promise<void> {
    if (!project) return;

    const ignoredFile = project.ignoredFiles.find(
      (file) => file.id === fileId
    );

    if (!ignoredFile) return;
    if (isProtectedIgnoredFile(ignoredFile)) return;

    // Avoid processing the same file twice.
    if (project.files.some((file) => file.id === fileId)) return;

    setError(null);

    try {
      const processedFile = await processFile(ignoredFile);

      if (!processedFile) {
        setError(
          `${ignoredFile.path} is a binary file and cannot be included.`
        );
        return;
      }

      setProject((previous) => {
        if (!previous) return previous;
        if (previous.files.some((file) => file.id === fileId)) return previous;

        const files = [...previous.files, processedFile];

        return {
          ...previous,
          files,
          tree: buildFileTree(files),
        };
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to include ${ignoredFile.path}.`
      );
    }
  }

  function excludeIgnoredFile(fileId: string): void {
    setProject((previous) => {
      if (!previous) return previous;

      const files = previous.files.filter(
        (file) => file.id !== fileId
      );

      return {
        ...previous,
        files,
        tree: buildFileTree(files),
      };
    });
  }

  function importProject(fileList: FileList): void {
    void importEntries(getEntriesFromFileList(fileList));
  }

  function clearProject(): void {
    importRequestRef.current += 1;
    setProject(null);
    setError(null);
    setIsProcessing(false);
  }

  return {
    project,
    importProject,
    importEntries,
    includeIgnoredFile,
    excludeIgnoredFile,
    clearProject,
    hasProject: project !== null,
    isProcessing,
    error,
  };
}