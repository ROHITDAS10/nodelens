
import styles from "./OutputPanel.module.css";

interface OutputPanelProps {
  output: string;
}

function OutputPanel({ output }: OutputPanelProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>GENERATED CONTENT</span>
          <h3>Context output</h3>
        </div>

        <span className={styles.characterCount}>
          {output.length.toLocaleString()} characters
        </span>
      </div>

      <textarea
        className={styles.output}
        value={output}
        readOnly
        rows={20}
        spellCheck={false}
        aria-label="Generated project context"
      />
    </section>
  );
}

export default OutputPanel;
