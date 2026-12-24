import { useState } from "react";

import type { FileEntry } from "../../utils/ingestion";
import styles from "./FolderDropzone.module.css";

interface FolderDropzoneProps {
  onFilesSelected: (entries: FileEntry[]) => void;
}

function readFileEntry(
  entry: FileSystemFileEntry,
  path: string
): Promise<FileEntry> {
  return new Promise((resolve, reject) => {
    entry.file(
      (file) => resolve({ file, path }),
      reject
    );
  });
}

function readDirectoryEntry(
  entry: FileSystemDirectoryEntry,
  parentPath: string
): Promise<FileEntry[]> {
  return new Promise((resolve, reject) => {
    const reader = entry.createReader();
    const entries: FileSystemEntry[] = [];

    function readBatch() {
      reader.readEntries(
        (batch) => {
          if (batch.length === 0) {
            processEntries().then(resolve).catch(reject);
            return;
          }

          entries.push(...batch);
          readBatch();
        },
        reject
      );
    }

    async function processEntries(): Promise<FileEntry[]> {
      const results: FileEntry[] = [];

      for (const child of entries) {
        const childPath = `${parentPath}/${child.name}`;

        if (child.isFile) {
          results.push(
            await readFileEntry(
              child as FileSystemFileEntry,
              childPath
            )
          );
        } else if (child.isDirectory) {
          results.push(
            ...(await readDirectoryEntry(
              child as FileSystemDirectoryEntry,
              childPath
            ))
          );
        }
      }

      return results;
    }

    readBatch();
  });
}

export default function FolderDropzone({
  onFilesSelected,
}: FolderDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [error, setError] = useState("");

  function handleDragOver(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(
    event: React.DragEvent<HTMLDivElement>
  ) {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }

  async function handleDrop(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    setIsDragging(false);
    setError("");
    setIsReading(true);

    try {
      const entries: FileEntry[] = [];

      for (const item of Array.from(event.dataTransfer.items)) {
        const entry = (
          item as DataTransferItem & {
            webkitGetAsEntry?: () => FileSystemEntry | null;
          }
        ).webkitGetAsEntry?.();

        if (!entry) {
          continue;
        }

        if (entry.isFile) {
          const fileEntry = await readFileEntry(
            entry as FileSystemFileEntry,
            entry.name
          );

          entries.push(fileEntry);
        } else if (entry.isDirectory) {
          entries.push(
            ...(await readDirectoryEntry(
              entry as FileSystemDirectoryEntry,
              entry.name
            ))
          );
        }
      }

      if (entries.length === 0) {
        throw new Error("No readable files found in the dropped item.");
      }

      onFilesSelected(entries);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to read the dropped folder."
      );
    } finally {
      setIsReading(false);
    }
  }

  const dropzoneClass = [
    styles.dropzone,
    isDragging ? styles.dragging : "",
    isReading ? styles.reading : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <div
        className={dropzoneClass}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-label="Project folder dropzone"
      >
        <span className={styles.dropIcon}>
          {isReading ? "…" : "↓"}
        </span>

        <p className={styles.title}>
          {isReading
            ? "Reading project folder"
            : isDragging
              ? "Release to import project"
              : "Drop a project folder here"}
        </p>

        <p className={styles.description}>
          {isReading
            ? "Reading directory contents..."
            : "Drag a folder from your computer"}
        </p>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}