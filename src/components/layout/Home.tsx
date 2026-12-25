import type { ComponentProps } from "react";
import FilePicker from "../ingestion/FilePicker";
import FolderDropzone from "../ingestion/FolderDropzone";
import GitHubRepoImport from "../ingestion/GitHubRepoImport";
import styles from "./Home.module.css";

interface HomeProps {
  onImportFiles: ComponentProps<typeof FilePicker>["onFilesSelected"];
  onImportEntries: ComponentProps<typeof FolderDropzone>["onFilesSelected"];
  isProcessing: boolean;
  error?: string | null;
}

export default function Home({
  onImportFiles,
  onImportEntries,
  isProcessing,
  error,
}: HomeProps) {
  return (
    <section className={styles.importScreen}>
      <div className={styles.intro}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>NodeLens</span>
        </div>

        <div className={styles.introContent}>
          <span className={styles.eyebrow}>PROJECT CONTEXT BUILDER</span>

          <h1>
            Your Codebase
            <br />
            In Context.
            <br />
          </h1>

          <p>
            Turn your codebase into structured, AI-ready context. Select
            what matters. Leave the noise behind.
          </p>
        </div>

        <div className={styles.introFooter}>
          <span>IMPORT</span>
          <span>EPHEMERAL · PRIVATE · INSTANT</span>
        </div>
      </div>

      <div className={styles.importArea}>
        <div className={styles.importHeader}>
          <div>
            <span className={styles.eyebrow}>GET STARTED</span>
            <h2>Bring in your project.</h2>
            <p>Choose a folder or drop it below to begin.</p>
          </div>
        </div>

        <div className={styles.importControls}>
          <GitHubRepoImport
            onFilesSelected={onImportEntries}
            disabled={isProcessing}
          />

          <div className={styles.orDivider}>
            <span />
            <small>OR</small>
            <span />
          </div>

          <FolderDropzone onFilesSelected={onImportEntries} />

          <div className={styles.orDivider}>
            <span />
            <small>OR</small>
            <span />
          </div>

          <FilePicker onFilesSelected={onImportFiles} />
          
        </div>

        <div className={styles.importFooter}>
          <span>YOUR FILES STAY ON THIS DEVICE</span>
          <span>SCOPED · READY</span>
        </div>

        {isProcessing && (
          <p className={styles.processingMessage}>
            Reading and processing project files...
          </p>
        )}

        {error && (
          <p className={styles.errorMessage} role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}