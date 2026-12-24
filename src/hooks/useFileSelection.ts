
import { useMemo, useState } from "react";

import type { TreeNode } from "../types";

export function useFileSelection(tree: TreeNode[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set()
  );

  // Collect all file IDs inside a tree node.
  function getDescendantFileIds(node: TreeNode): string[] {
    if (node.type === "file") {
      return node.fileId ? [node.fileId] : [];
    }

    return (node.children ?? []).flatMap(getDescendantFileIds);
  }

  // Select or deselect one file or an entire folder.
  function toggleNode(node: TreeNode): void {
    const fileIds = getDescendantFileIds(node);

    setSelectedIds((previous) => {
      const next = new Set(previous);

      const allSelected = fileIds.every((id) => next.has(id));

      if (allSelected) {
        fileIds.forEach((id) => next.delete(id));
      } else {
        fileIds.forEach((id) => next.add(id));
      }

      return next;
    });
  }

  // Select every file in the project.
  function selectAll(): void {
    const allIds = tree.flatMap(getDescendantFileIds);
    setSelectedIds(new Set(allIds));
  }

  // Deselect every file.
  function deselectAll(): void {
    setSelectedIds(new Set());
  }

  // Determine the selection state of a file or folder.
  function getNodeSelectionState(
    node: TreeNode
  ): "checked" | "unchecked" | "indeterminate" {
    const fileIds = getDescendantFileIds(node);

    if (fileIds.length === 0) {
      return "unchecked";
    }

    const selectedCount = fileIds.filter((id) =>
      selectedIds.has(id)
    ).length;

    if (selectedCount === 0) {
      return "unchecked";
    }

    if (selectedCount === fileIds.length) {
      return "checked";
    }

    return "indeterminate";
  }

  // Keep selected IDs that still exist in the current project.
  const validFileIds = useMemo(() => {
    return new Set(tree.flatMap(getDescendantFileIds));
  }, [tree]);

  const activeSelectedIds = useMemo(() => {
    return new Set(
      [...selectedIds].filter((id) => validFileIds.has(id))
    );
  }, [selectedIds, validFileIds]);

  return {
    selectedIds: activeSelectedIds,
    toggleNode,
    selectAll,
    deselectAll,
    getNodeSelectionState,
  };
}
