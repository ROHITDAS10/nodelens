import type { TokenEstimate, TreeNode } from "../../types";

import TreeGraph from "./TreeGraph";

interface FileTreeProps {
  tree: TreeNode[];
  getNodeSelectionState: (
    node: TreeNode
  ) => "checked" | "unchecked" | "indeterminate";
  toggleNode: (node: TreeNode) => void;
  stats: TokenEstimate;
  projectFileCount: number;
}

function FileTree({
  tree,
  getNodeSelectionState,
  toggleNode,
  stats,
  projectFileCount,
}: FileTreeProps) {
  if (tree.length === 0) {
    return <p>No files to display.</p>;
  }

  return (
    <TreeGraph
      tree={tree}
      getNodeSelectionState={getNodeSelectionState}
      toggleNode={toggleNode}
      stats={stats}
      projectFileCount={projectFileCount}
    />
  );
}

export default FileTree;