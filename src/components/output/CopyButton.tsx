
import { useState } from "react";
import styles from "./CopyButton.module.css";

interface CopyButtonProps {
  output: string;
}

function CopyButton({ output }: CopyButtonProps) {
  const [status, setStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setStatus("success");

      window.setTimeout(() => {
        setStatus("idle");
      }, 2000);
    } catch {
      setStatus("error");

      window.setTimeout(() => {
        setStatus("idle");
      }, 3000);
    }
  }

  return (
    <div className={styles.copyContainer}>
      <button
        className={styles.copyButton}
        type="button"
        onClick={handleCopy}
        disabled={!output}
      >
        <span className={styles.copyIcon}>
          {status === "success"
            ? "✓"
            : status === "error"
              ? "!"
              : "↗"}
        </span>

        {status === "success"
          ? "Copied"
          : status === "error"
            ? "Copy failed"
            : "Copy context"}
      </button>

      <span
        className={`${styles.feedback} ${
          status === "error" ? styles.error : ""
        }`}
        role="status"
        aria-live="polite"
      >
        {status === "success"
          ? "Content copied to clipboard."
          : status === "error"
            ? "Clipboard access unavailable."
            : ""}
      </span>
    </div>
  );
}

export default CopyButton;
