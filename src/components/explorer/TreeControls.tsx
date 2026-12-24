
import styles from "./TreeControls.module.css";

interface TreeControlsProps {
  selectAll: () => void;
  deselectAll: () => void;
}

function TreeControls({
  selectAll,
  deselectAll,
}: TreeControlsProps) {
  return (
    <div className={styles.controls}>
      <button
        className={styles.controlButton}
        type="button"
        onClick={selectAll}
      >
        Select all
      </button>

      <span className={styles.separator}>/</span>

      <button
        className={styles.controlButton}
        type="button"
        onClick={deselectAll}
      >
        Deselect all
      </button>
    </div>
  );
}

export default TreeControls;
