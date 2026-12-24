
import type { OutputMode } from "../../types";
import styles from "./OutputModeSelector.module.css";

interface OutputModeSelectorProps {
  mode: OutputMode;
  onModeChange: (mode: OutputMode) => void;
}

const modes: { value: OutputMode; label: string; index: string }[] = [
  { value: "tree", label: "Tree only", index: "01" },
  { value: "full", label: "Full context", index: "02" },
  { value: "minified", label: "Minified", index: "03" },
];

function OutputModeSelector({
  mode,
  onModeChange,
}: OutputModeSelectorProps) {
  return (
    <div className={styles.selector} aria-label="Output format">
      {modes.map((item) => (
        <button
          className={`${styles.option} ${
            mode === item.value ? styles.active : ""
          }`}
          type="button"
          key={item.value}
          onClick={() => onModeChange(item.value)}
          aria-pressed={mode === item.value}
        >
          <span className={styles.index}>{item.index}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default OutputModeSelector;
