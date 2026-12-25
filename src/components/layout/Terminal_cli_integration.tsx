import { useState } from "react";
import styles from "./terminal_cli_integration.module.css";

interface CommandItem {
  id: string;
  label: string;
  command: string;
  outputFile: string;
  notePrefix: string;
}

const COMMANDS: CommandItem[] = [
  {
    id: "default",
    label: "QUICK PACK",
    command: "npx nodelens",
    outputFile: "nodelens-output.xml",
    notePrefix: "Packs the current repo into",
  },
  {
    id: "target",
    label: "SPECIFIC DIR",
    command: "npx nodelens ./my-project",
    outputFile: "nodelens-output.xml",
    notePrefix: "Scopes output to a single folder or package ->",
  },
  {
    id: "install",
    label: "GLOBAL / DEV",
    command: "npm i -g nodelens",
    outputFile: "v0.1.3 · MIT",
    notePrefix: "Install zero-dependency CLI globally ->",
  },
];

const HIGHLIGHTS = [
  {
    title: "Zero-config XML",
    detail: "Structured file tree + contents ready for long-context prompts.",
  },
  {
    title: "Local-first",
    detail: "Runs directly on your machine with no upload step or server queue.",
  },
  {
    title: "Handoff-ready",
    detail: "Drop straight from terminal into browser review when you want UI scoping.",
  },
];

export default function TerminalCliIntegration() {
  const [activeId, setActiveId] = useState<string>("default");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCommand = COMMANDS.find((c) => c.id === activeId) ?? COMMANDS[0];

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className={styles.docSection} aria-labelledby="cli-docs-heading">
      <div className={styles.docHeader}>
        <div>
          <span className={styles.eyebrow}>CLI REFERENCE</span>
          <h2 id="cli-docs-heading">Pack from the terminal in one shot.</h2>
        </div>
        <p className={styles.lead}>
          Use the browser workspace when you want visual inspection, or run{" "}
          <code className={styles.inlineCode}>npx nodelens</code> directly inside a
          repo to generate{" "}
          <code className={styles.inlineCode}>nodelens-output.xml</code> on the
          spot.
        </p>
      </div>

      <div className={styles.docGrid}>
        <div className={styles.terminalPanel}>
          <div className={styles.tabBar} role="tablist" aria-label="CLI usage modes">
            {COMMANDS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.tab} ${isActive ? styles.tabActive : ""}`}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className={styles.terminalBody}>
            <div className={styles.cmdLine}>
              <span className={styles.prompt}>$</span>
              <code className={styles.cmdText}>{activeCommand.command}</code>
              <button
                type="button"
                className={`${styles.copyButton} ${
                  copiedId === activeCommand.id ? styles.copyButtonCopied : ""
                }`}
                onClick={() => copyCommand(activeCommand.id, activeCommand.command)}
              >
                {copiedId === activeCommand.id ? "Copied" : "Copy"}
              </button>
            </div>

            <div className={styles.cmdMetaRow}>
              <p className={styles.cmdNote}>{activeCommand.notePrefix}</p>
              <span className={styles.outputBadge}>{activeCommand.outputFile}</span>
            </div>
          </div>

          <div className={styles.previewBlock}>
            <div className={styles.previewMeta}>
              <span>SAMPLE OUTPUT</span>
              <span>nodelens-output.xml</span>
            </div>
            <pre className={styles.pre}>
{`<nodelens_pack version="0.1.3">
  <summary files="80" format="xml" />
  <file path="src/App.tsx">...</file>
</nodelens_pack>`}
            </pre>
          </div>
        </div>

        <aside className={styles.notesColumn} aria-label="CLI notes">
          <div className={styles.notesList}>
            {HIGHLIGHTS.map((item, index) => (
              <div key={item.title} className={styles.noteRow}>
                <span className={styles.index}>0{index + 1}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.gotchaBox}>
            <span className={styles.gotchaLabel}>LOCAL MONOREPO TIP</span>
            <p>
              If a workspace&apos;s root{" "}
              <code className={styles.inlineCode}>package.json</code> shares the{" "}
              <code className={styles.inlineCode}>nodelens</code> name without a{" "}
              <code className={styles.inlineCode}>bin</code> field, run from a
              subfolder or rename the root app package so{" "}
              <code className={styles.inlineCode}>npx</code> doesn&apos;t shadow
              the CLI.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}