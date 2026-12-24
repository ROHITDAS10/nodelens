import { useEffect, useState } from "react";

import { fetchPublicRepoFiles } from "../../lib/githubZip";
import type { FileEntry } from "../../utils/ingestion";
import styles from "./FolderDropzone.module.css";

interface GitHubRepoImportProps {
  onFilesSelected: (entries: FileEntry[]) => void;
  disabled?: boolean;
}

const DIALOG_DURATION_MS = 9000;

function parseRepoInput(raw: string): { owner: string; repo: string; ref: string } {
  const cleaned = raw.trim().replace(/\.git$/i, "");

  const urlMatch = cleaned.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)(?:\/(?:tree|blob)\/([^#?]+))?/i
  );
  if (urlMatch) {
    return {
      owner: urlMatch[1],
      repo: urlMatch[2],
      ref: urlMatch[3] || "HEAD",
    };
  }

  const [repoPart, hashRef] = cleaned.split("#");
  const segments = repoPart.split("/").filter(Boolean);
  if (segments.length !== 2) {
    throw new Error("Enter a public repo as owner/repo (or owner/repo#ref).");
  }

  return {
    owner: segments[0],
    repo: segments[1],
    ref: hashRef?.trim() || "HEAD",
  };
}

export default function GitHubRepoImport({
  onFilesSelected,
  disabled = false,
}: GitHubRepoImportProps) {
  const [repoInput, setRepoInput] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [errorDialog, setErrorDialog] = useState<{
    message: string;
    id: number;
  } | null>(null);

  useEffect(() => {
    if (!errorDialog) return;

    const timer = window.setTimeout(() => {
      setErrorDialog(null);
    }, DIALOG_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [errorDialog]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorDialog(null);
    setIsImporting(true);

    try {
      const { owner, repo, ref } = parseRepoInput(repoInput);
      const imported = await fetchPublicRepoFiles(owner, repo, ref);

      const entries: FileEntry[] = imported.map(({ file, relativePath }) => ({
        file,
        path: `${repo}/${relativePath}`,
      }));

      if (entries.length === 0) {
        throw new Error("No readable source files found in that repository.");
      }

      onFilesSelected(entries);
    } catch (err) {
      setErrorDialog({
        id: Date.now(),
        message:
          err instanceof Error
            ? err.message
            : "Unable to import the GitHub repository.",
      });
    } finally {
      setIsImporting(false);
    }
  }

  const isBusy = disabled || isImporting;

  return (
    <div className={styles.wrapper}>
      <form
        className={styles.repoForm}
        onSubmit={handleSubmit}
        aria-label="Import public GitHub repository"
      >
        <input
          type="text"
          className={styles.repoInput}
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          placeholder="Import public GitHub repo (owner/repo or URL)"
          disabled={isBusy}
        />
        <button
          type="submit"
          className={styles.repoButton}
          disabled={isBusy || !repoInput.trim()}
        >
          {isImporting ? "Importing..." : "Import Repo"}
        </button>
      </form>

      {errorDialog && (
        <div
          key={errorDialog.id}
          className={styles.errorDialog}
          role="dialog"
          aria-live="assertive"
          aria-label="Repository import error"
        >
          <div>
            <strong>Import failed:</strong> {errorDialog.message}
            <p className={styles.errorDialogHint}>
              If importing from a link keeps failing, download the repository
              ZIP from GitHub, extract it locally, and proceed using the folder
              dropzone or local picker below.
            </p>
          </div>
          <button
            type="button"
            className={styles.errorDialogClose}
            onClick={() => setErrorDialog(null)}
            aria-label="Dismiss error dialog"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}