import { useEffect, useRef, useState, type ReactNode, type PointerEvent, type MouseEvent } from "react";
import styles from "./WorkspaceShell.module.css";

interface Props {
  header: ReactNode;
  explorer: ReactNode;
  tabs: { label: string; content: ReactNode }[];
}
type Mode = "split" | "explorer" | "details" | "minimized";
const clamp = (n: number) => Math.min(75, Math.max(25, n));

export default function WorkspaceShell({ header, explorer, tabs }: Props) {
  const [mode, setMode] = useState<Mode>("split");
  const [width, setWidth] = useState(55);
  const [tab, setTab] = useState(0);
  const custom = useRef(false);
  const main = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMode("split"); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  function resize(value: number) { custom.current = true; setWidth(clamp(value)); }
  function drag(e: PointerEvent) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = main.current!.getBoundingClientRect();
    resize(((e.clientX - r.left) / r.width) * 100);
  }
  // Opening a folder gives the graph more room, unless you set the width yourself.
  function grow(e: MouseEvent) {
    const opening = (e.target as HTMLElement).closest('[aria-expanded="false"]');
    if (opening && !custom.current) setWidth(65);
  }
  const toggle = (next: Mode) => setMode(mode === next ? "split" : next);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>{header}</header>
      <div ref={main} className={styles.main} data-mode={mode}
        style={{ "--left": `${width}%` } as React.CSSProperties}>
        <section className={styles.explorer}>
          <div className={styles.bar}>
            <h2>Project</h2>
            <button type="button" onClick={() => toggle("minimized")}>
              {mode === "minimized" ? "Show" : "Minimize"}
            </button>
            {mode !== "minimized" && (
              <button type="button" onClick={() => toggle("explorer")}>
                {mode === "explorer" ? "Restore" : "Maximize"}
              </button>
            )}
          </div>
          <div className={styles.graph} onClickCapture={grow}>{explorer}</div>
        </section>
        <div className={styles.divider} role="separator" aria-orientation="vertical" tabIndex={0}
          aria-label="Resize panels" aria-valuenow={Math.round(width)} aria-valuemin={25} aria-valuemax={75}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") resize(width - 5);
            if (e.key === "ArrowRight") resize(width + 5);
          }} />
        <section className={styles.details}>
          <div className={styles.bar}>
            <nav>
              {tabs.map((t, i) => (
                <button type="button" key={t.label} aria-pressed={tab === i} onClick={() => setTab(i)}>
                  {t.label}
                </button>
              ))}
            </nav>
            <button type="button" onClick={() => toggle("details")}>
              {mode === "details" ? "Restore" : "Maximize"}
            </button>
          </div>
          {tabs.map((t, i) => (
            <div key={t.label} className={styles.body} hidden={tab !== i}>{t.content}</div>
          ))}
        </section>
      </div>
    </div>
  );
}