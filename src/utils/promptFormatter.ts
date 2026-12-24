
import type {
  ProcessedFile,
  TreeNode,
  OutputMode,
} from "../types";

import { buildFileTree } from "./treeBuilder";
import { minifyContent } from "./minifier";

interface PromptFormatterOptions {
  projectName: string;
  files: ProcessedFile[];
  mode: OutputMode;
}

// Convert the file tree into readable text.
function formatTree(
  nodes: TreeNode[],
  depth = 0
): string {
  return nodes
    .map((node) => {
      const indentation = "  ".repeat(depth);

      if (node.type === "directory") {
        const children = formatTree(
          node.children ?? [],
          depth + 1
        );

        return `${indentation}${node.name}/\n${children}`;
      }

      return `${indentation}${node.name}`;
    })
    .join("\n");
}

// Generate the selected project's folder structure.
function generateTree(files: ProcessedFile[]): string {
  const tree = buildFileTree(files);

  return formatTree(tree);
}

// Generate the full context pack.
function generateFullContext(
  projectName: string,
  files: ProcessedFile[],
  minified: boolean
): string {
  const tree = generateTree(files);

  const fileContents = files
    .map((file) => {
      const content = minified
        ? minifyContent(file.content, file.extension)
        : file.content;

      return [
        `<file path="${file.path}">`,
        content,
        `</file>`,
      ].join("\n");
    })
    .join("\n\n");

  return [
    `<project name="${projectName}">`,
    "",
    "<file_structure>",
    tree,
    "</file_structure>",
    "",
    "<file_contents>",
    fileContents,
    "</file_contents>",
    "",
    "</project>",
  ].join("\n");
}

// Main formatter.
export function formatPrompt({
  projectName,
  files,
  mode,
}: PromptFormatterOptions): string {
  if (mode === "tree") {
    return [
      `Project: ${projectName}`,
      "",
      generateTree(files),
    ].join("\n");
  }

  if (mode === "full") {
    return generateFullContext(
      projectName,
      files,
      false
    );
  }

  if (mode === "minified") {
    return generateFullContext(
      projectName,
      files,
      true
    );
  }

  return "";
}
