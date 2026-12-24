import { useEffect, useRef } from "react";
import styles from "./FilePicker.module.css";

interface FilePickerProps {
  onFilesSelected: (files: FileList) => void;
}

export default function FilePicker({
  onFilesSelected,
}: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Ask the browser to select a directory instead of individual files.
    inputRef.current?.setAttribute("webkitdirectory", "");
    inputRef.current?.setAttribute("directory", "");
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = event.currentTarget.files;

    if (files && files.length > 0) {
      onFilesSelected(files);
    }

    // Allow selecting the same folder again.
    event.currentTarget.value = "";
  }

  return (
    <label className={styles.picker}>
      <span className={styles.icon}>＋</span>
      <span className={styles.label}>Select project folder</span>
      <span className={styles.shortcut}>Browse locally</span>

      <input
        ref={inputRef}
        className={styles.input}
        type="file"
        multiple
        onChange={handleChange}
      />
    </label>
  );
}