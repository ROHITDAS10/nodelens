
import type { ProjectFile, TreeNode } from "../types";

export function buildFileTree(
  files: ProjectFile[]
): TreeNode[] {
  const root: TreeNode[] = [];

  const directoryMap = new Map<string, TreeNode>();

  for (const file of files) {
    const segments = file.path.split("/").filter(Boolean);

    if (segments.length === 0) {
      continue;
    }

    let currentLevel = root;
    let currentPath = "";

    // Create directory nodes.
    for (let i = 0; i < segments.length - 1; i++) {
      const segment = segments[i];

      currentPath = currentPath
        ? `${currentPath}/${segment}`
        : segment;

      let directory = directoryMap.get(currentPath);

      if (!directory) {
        directory = {
          id: `dir:${currentPath}`,
          name: segment,
          path: currentPath,
          type: "directory",
          children: [],
        };

        directoryMap.set(currentPath, directory);
        currentLevel.push(directory);
      }

      currentLevel = directory.children!;
    }

    // Add the file node.
    currentLevel.push({
      id: `file:${file.id}`,
      name: file.name,
      path: file.path,
      type: "file",
      fileId: file.id,
    });
  }

  // Sort directories first, then files alphabetically.
  function sortNodes(nodes: TreeNode[]): void {
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "directory" ? -1 : 1;
      }

      return a.name.localeCompare(b.name);
    });

    for (const node of nodes) {
      if (node.children) {
        sortNodes(node.children);
      }
    }
  }

  sortNodes(root);

  return root;
}
