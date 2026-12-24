import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import type { TokenEstimate, TreeNode } from "../../types";
import styles from "./TreeGraph.module.css";

type State = "checked" | "unchecked" | "indeterminate";

interface TreeGraphProps {
  tree: TreeNode[];
  getNodeSelectionState: (node: TreeNode) => State;
  toggleNode: (node: TreeNode) => void;
  stats: TokenEstimate;
  projectFileCount: number;
}

interface Item {
  key: string;
  x: number;
  y: number;
  parent?: Item;
  node?: TreeNode;
  moreOf?: TreeNode;
  hidden?: number;
}

const W = 210;
const H = 54;
const COL = 280;
const ROW = 68;
const PAGE = 12;

function layout(
  roots: TreeNode[],
  open: Set<string>,
  limits: Record<string, number>
): Item[] {
  const items: Item[] = [];
  let row = 0;

  function walk(
    node: TreeNode,
    depth: number,
    parent?: Item
  ): Item {
    const item: Item = {
      key: String(node.id),
      node,
      parent,
      x: depth * COL,
      y: 0,
    };

    items.push(item);

    const children = node.children ?? [];

    if (!open.has(item.key) || children.length === 0) {
      item.y = row++ * ROW;
      return item;
    }

    const limit = limits[item.key] ?? PAGE;

    const visibleChildren = children
      .slice(0, limit)
      .map((child) => walk(child, depth + 1, item));

    if (children.length > limit) {
      const more: Item = {
        key: `${item.key}:more`,
        moreOf: node,
        hidden: children.length - limit,
        parent: item,
        x: (depth + 1) * COL,
        y: row++ * ROW,
      };

      items.push(more);
      visibleChildren.push(more);
    }

    item.y =
      (visibleChildren[0].y +
        visibleChildren[visibleChildren.length - 1].y) / 2;

    return item;
  }

  for (const root of roots) {
    walk(root, 0);
  }

  return items;
}

function TreeGraph({
  tree,
  getNodeSelectionState,
  toggleNode,
  stats,
  projectFileCount,
}: TreeGraphProps) {
  const [isFullScreen, setFullScreen] = useState(false);

  // Escape leaves full screen. The page behind does not scroll meanwhile.
  useEffect(() => {
    if (!isFullScreen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullScreen(false);
    };
    const overflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isFullScreen]);

  const [open, setOpen] = useState(
    () => new Set(tree.map((node) => String(node.id)))
  );

  const [limits, setLimits] = useState<Record<string, number>>({});

  const [view, setView] = useState({
    x: 32,
    y: 200,
    k: 1,
  });

  const [hover, setHover] = useState<Item>();
  const [focus, setFocus] = useState<string | null>(
    tree.length > 0 ? String(tree[0].id) : null
  );

  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const items = layout(tree, open, limits);

  // Move the viewport towards the focused folder.
  useEffect(() => {
    const item = items.find((entry) => entry.key === focus);
    const element = box.current;

    if (!item || !element) return;

    setView((previous) => ({
      ...previous,
      x: Math.min(
        32,
        element.clientWidth * 0.3 - item.x * previous.k
      ),
      y:
        element.clientHeight / 2 -
        (item.y + H / 2) * previous.k,
    }));

    setFocus(null);
  }, [focus, items]);

  // Cursor-centred zoom.
  useEffect(() => {
    const element = box.current;

    if (!element) return;

    const zoom = (event: WheelEvent) => {
      event.preventDefault();

      const rect = element.getBoundingClientRect();

      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;

      setView((previous) => {
        const k = Math.min(
          1.6,
          Math.max(
            0.3,
            previous.k * Math.exp(-event.deltaY * 0.0015)
          )
        );

        return {
          k,
          x: px - ((px - previous.x) / previous.k) * k,
          y: py - ((py - previous.y) / previous.k) * k,
        };
      });
    };

    element.addEventListener("wheel", zoom, { passive: false });

    return () => element.removeEventListener("wheel", zoom);
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (
      (event.target as HTMLElement).closest("[data-card]")
    ) {
      return;
    }

    drag.current = {
      x: event.clientX - view.x,
      y: event.clientY - view.y,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const currentDrag = drag.current;

    if (!currentDrag) return;

    setView((previous) => ({
      ...previous,
      x: event.clientX - currentDrag.x,
      y: event.clientY - currentDrag.y,
    }));
  }

  function toggleFolder(key: string) {
    const next = new Set(open);

    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }

    setOpen(next);
    setFocus(key);
  }

  function showMore(node: TreeNode) {
    const key = String(node.id);

    setLimits((previous) => ({
      ...previous,
      [key]: (previous[key] ?? PAGE) + PAGE,
    }));
  }

  const trail = new Set<string>();
  const names: string[] = [];

  for (let item = hover; item; item = item.parent) {
    trail.add(item.key);

    if (item.node) {
      names.unshift(item.node.name);
    }
  }

  if (tree.length === 0) {
    return <p>No files to display.</p>;
  }

  return (
    <div
      ref={box}
      className={`${styles.viewport} ${isFullScreen ? styles.full : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      style={{
        backgroundPosition: `${view.x}px ${view.y}px`,
        backgroundSize: `${24 * view.k}px ${24 * view.k}px`,
      }}
    >
      <div
        className={styles.world}
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
        }}
      >
        <svg className={styles.wires} aria-hidden="true">
          {items.map((item) => {
            const parent = item.parent;

            if (!parent) return null;

            const x1 = parent.x + W;
            const y1 = parent.y + H / 2;
            const y2 = item.y + H / 2;
            const mid = (x1 + item.x) / 2;

            const selected =
              item.node &&
              getNodeSelectionState(item.node) !== "unchecked";

            return (
              <path
                key={item.key}
                d={`M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${item.x} ${y2}`}
                className={[
                  selected ? styles.live : "",
                  trail.has(item.key) ? styles.trail : "",
                ].join(" ")}
              />
            );
          })}
        </svg>

        {items.map((item) => {
          const position = {
            transform: `translate(${item.x}px, ${item.y}px)`,
          };

          if (!item.node) {
            const owner = item.moreOf!;

            return (
              <button
                key={item.key}
                data-card
                type="button"
                className={`${styles.card} ${styles.more}`}
                style={position}
                onClick={() => showMore(owner)}
              >
                Show {Math.min(PAGE, item.hidden!)} more of{" "}
                {item.hidden}
              </button>
            );
          }

          const node = item.node;
          const state = getNodeSelectionState(node);
          const isFolder = node.type === "directory";
          const isOpen = open.has(item.key);

          return (
            <div
              key={item.key}
              data-card
              style={position}
              onMouseEnter={() => setHover(item)}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(item)}
              className={[
                styles.card,
                isFolder ? styles.folder : styles.file,
                styles[state],
              ].join(" ")}
            >
              <input
                type="checkbox"
                checked={state === "checked"}
                aria-label={`Select ${node.name}`}
                ref={(element) => {
                  if (element) {
                    element.indeterminate =
                      state === "indeterminate";
                  }
                }}
                onChange={() => toggleNode(node)}
              />

              <button
                type="button"
                className={styles.label}
                title={node.name}
                disabled={!isFolder}
                aria-expanded={isFolder ? isOpen : undefined}
                onClick={() => {
                  if (isFolder) {
                    toggleFolder(item.key);
                  }
                }}
              >
                <strong>{node.name}</strong>

                <small>
                  {isFolder
                    ? `${node.children?.length ?? 0} items`
                    : `${node.name.split(".").pop()} file`}
                </small>
              </button>

              {isFolder && (
                <span className={styles.socket} aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        data-card
        type="button"
        className={styles.fullButton}
        onClick={() => setFullScreen((value) => !value)}
      >
        {isFullScreen ? "Exit full screen" : "Full screen"}
      </button>

      {isFullScreen && (
        <aside data-card className={styles.stats} aria-label="Project statistics">
          <strong>Project statistics</strong>
          <p>
            Selected {stats.totalFiles.toLocaleString()} of{" "}
            {projectFileCount.toLocaleString()} files
          </p>
          <dl>
            <dt>Total files</dt>
            <dd>{stats.totalFiles.toLocaleString()}</dd>
            <dt>Total lines</dt>
            <dd>{stats.totalLines.toLocaleString()}</dd>
            <dt>Estimated tokens</dt>
            <dd>{stats.totalTokens.toLocaleString()}</dd>
          </dl>
        </aside>
      )}

      <div className={styles.path}>
        {names.join(" / ") || "Explore your project"}
      </div>

      <button
        data-card
        type="button"
        className={styles.home}
        onClick={() => {
          setView((previous) => ({
            ...previous,
            k: 1,
          }));

          if (tree.length > 0) {
            setFocus(String(tree[0].id));
          }
        }}
      >
        Back to root
      </button>
    </div>
  );
}

export default TreeGraph;