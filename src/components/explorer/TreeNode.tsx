
import { useState } from "react";

import type { TreeNode as TreeNodeType } from "../../types";

import styles from "./TreeNode.module.css";

interface TreeNodeProps {
  node: TreeNodeType;
  getNodeSelectionState: (
    node: TreeNodeType
  ) => "checked" | "unchecked" | "indeterminate";
  toggleNode: (node: TreeNodeType) => void;
}

function TreeNode({
  node,
  getNodeSelectionState,
  toggleNode,
}: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const selectionState = getNodeSelectionState(node);
  const isDirectory = node.type === "directory";

  return (
    <li className={styles.node}>
      <div
        className={`${styles.row} ${
          selectionState === "checked" ? styles.selected : ""
        }`}
      >
        {isDirectory ? (
          <button
            type="button"
            className={styles.expandButton}
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.name}`}
          >
            <span
              className={`${styles.chevron} ${
                isExpanded ? styles.expanded : ""
              }`}
            >
              ›
            </span>
          </button>
        ) : (
          <span className={styles.expandSpacer} />
        )}

        <input
          className={styles.checkbox}
          type="checkbox"
          checked={selectionState === "checked"}
          ref={(element) => {
            if (element) {
              element.indeterminate =
                selectionState === "indeterminate";
            }
          }}
          onChange={() => toggleNode(node)}
          aria-label={`Select ${node.name}`}
        />

        <button
          type="button"
          className={styles.nodeContent}
          onClick={
            isDirectory
              ? () => setIsExpanded((previous) => !previous)
              : undefined
          }
          disabled={!isDirectory}
        >
          <span
            className={
              isDirectory ? styles.folderIcon : styles.fileIcon
            }
            aria-hidden="true"
          />

          <span className={styles.nodeName} title={node.name}>
            {node.name}
          </span>

          {isDirectory && node.children && (
            <span className={styles.childCount}>
              {node.children.length}
            </span>
          )}
        </button>
      </div>

      {isDirectory && isExpanded && node.children && (
        <ul className={styles.children}>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              getNodeSelectionState={getNodeSelectionState}
              toggleNode={toggleNode}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default TreeNode;
