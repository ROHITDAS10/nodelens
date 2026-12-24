import { useEffect } from "react";
import styles from "./DocsModal.module.css";

interface DocsModalProps {
  open: boolean;
  onClose: () => void;
  repoUrl?: string;
}

export default function DocsModal({
  open,
  onClose,
  repoUrl = "https://github.com/ROHITDAS10",
}: DocsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="nodelens-docs-title"
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.top}>
          <div>
            <span className={styles.eyebrow}>NODELENS GUIDE</span>
            <h2 id="nodelens-docs-title">Docs &amp; Terms</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close docs"
          >
            Close
          </button>
        </div>

        <div className={styles.content}>
          <section>
            <h3>Quick workflow</h3>
            <ol>
              <li>
                <strong>Import:</strong> Pick a folder or drop files on{" "}
                <code>Home</code>.
              </li>
              <li>
                <strong>Filter:</strong> Toggle files in <code>FileTree</code>,
                use <code>TreeControls</code>, or restore from{" "}
                <code>IgnoredFiles</code>.
              </li>
              <li>
                <strong>Check budget:</strong> Watch <code>StatsBar</code> and{" "}
                <code>FileAnalyticsView</code> before copying.
              </li>
              <li>
                <strong>Export:</strong> Pick a mode in{" "}
                <code>OutputModeSelector</code> and copy from{" "}
                <code>OutputPanel</code>.
              </li>
            </ol>
          </section>

          <section>
            <h3>Components at a glance</h3>
            <ul>
              <li>
                <code>App.tsx</code> — wires hooks, history, and view switching.
              </li>
              <li>
                <code>Header.tsx</code> — top bar, repo/star links, docs trigger.
              </li>
              <li>
                <code>WorkspaceShell.tsx</code> — resizable panes, tabs,{" "}
                <code>Esc</code> reset, minimize/maximize.
              </li>
              <li>
                <code>useWorkspaceHistory.ts</code> — hash routing (
                <code>#workspace</code>) + back/forward sync.
              </li>
            </ul>
          </section>

          <section>
            <h3>Terms (plain English)</h3>
            <p>
              Files are parsed in your browser session—no backend upload by
              NodeLens. Still, scrub secrets (<code>.env</code>, keys, tokens)
              before pasting output into any AI tool. Provided as-is with no
              warranty.
            </p>
          </section>

          <section>
            <h3>Maintainer</h3>
            <p>
              Built by <strong>Rohit Das</strong> (
              <a href={repoUrl} target="_blank" rel="noreferrer">
                ROHITDAS10
              </a>
              ).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}