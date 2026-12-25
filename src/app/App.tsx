import { useEffect, useState } from "react";

import { useProject } from "../hooks/useProject";
import { useTokenEstimate } from "../hooks/useTokenEstimate";
import { useFileSelection } from "../hooks/useFileSelection";
import { usePromptOutput } from "../hooks/usePromptOutput";
import { useWorkspaceHistory } from "../hooks/useWorkspaceHistory";

import Header from "../components/layout/Header";
import Home from "../components/layout/Home";
import DocsPage from "../components/layout/DocsPage";
import TerminalCliIntegration from "../components/layout/Terminal_cli_integration";

import StatsBar from "../components/stats/StatsBar";
import FileAnalyticsView from "../components/stats/FileAnalyticsView";

import FileTree from "../components/explorer/FileTree";
import TreeControls from "../components/explorer/TreeControls";
import IgnoredFiles from "../components/explorer/IgnoredFiles";

import OutputModeSelector from "../components/output/OutputModeSelector";
import OutputPanel from "../components/output/OutputPanel";
import CopyButton from "../components/output/CopyButton";
import DownloadXmlButton from "../components/output/DownloadXmlButton";

import styles from "./App.module.css";

const REPO_URL = "https://github.com/ROHITDAS10/nodelens";
const AUTHOR_URL = "https://github.com/ROHITDAS10";
const DOCS_HASH = "#docs";

type DocsSection =
  | "overview"
  | "cli"
  | "scoping"
  | "privacy"
  | "terms"
  | "feedback";

function isDocsHash(): boolean {
  return (
    window.location.hash === DOCS_HASH ||
    window.location.hash.startsWith(`${DOCS_HASH}-`)
  );
}

function getDocsSectionFromHash(): DocsSection {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "docs-cli") return "cli";
  if (hash === "docs-scoping") return "scoping";
  if (hash === "docs-privacy") return "privacy";
  if (hash === "docs-terms") return "terms";
  if (hash === "docs-feedback") return "feedback";
  return "overview";
}

function App() {
  const [isDocsRoute, setIsDocsRoute] = useState<boolean>(() => isDocsHash());
  const [docsSection, setDocsSection] = useState<DocsSection>(() =>
    getDocsSectionFromHash()
  );

  const {
    project,
    importProject,
    importEntries,
    includeIgnoredFile,
    excludeIgnoredFile,
    clearProject,
    isProcessing,
    error,
  } = useProject();

  const { clearWorkspace } = useWorkspaceHistory(project?.name, clearProject);

  useEffect(() => {
    const onHashChange = () => {
      setIsDocsRoute(isDocsHash());
      setDocsSection(getDocsSectionFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openDocs = () => {
    if (window.location.hash !== DOCS_HASH) {
      window.location.hash = DOCS_HASH;
    }
    setIsDocsRoute(true);
    setDocsSection("overview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeDocs = () => {
    if (window.history.length > 1 && isDocsHash()) {
      window.history.back();
      return;
    }
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
    setIsDocsRoute(false);
  };

  const handleLogoClick = () => {
    if (isDocsRoute) {
      closeDocs();
      return;
    }
    if (project) {
      clearWorkspace();
    }
  };

  const {
    selectedIds,
    toggleNode,
    selectAll,
    deselectAll,
    getNodeSelectionState,
  } = useFileSelection(project?.tree ?? []);

  const selectedFiles = (project?.files ?? []).filter((file) =>
    selectedIds.has(file.id)
  );

  const stats = useTokenEstimate(selectedFiles);

  const { mode, setMode, output } = usePromptOutput(
    project?.name ?? "",
    selectedFiles
  );

  const includedIgnoredIds = new Set(
    (project?.ignoredFiles ?? [])
      .filter((file) =>
        project?.files.some((included) => included.id === file.id)
      )
      .map((file) => file.id)
  );

  function handleIgnoredFileToggle(fileId: string, include: boolean): void {
    if (include) {
      void includeIgnoredFile(fileId);
    } else {
      excludeIgnoredFile(fileId);
    }
  }

  return (
    <main className={styles.app}>
      <Header
        repoUrl={REPO_URL}
        onDocsClick={openDocs}
        onLogoClick={project || isDocsRoute ? handleLogoClick : undefined}
      />

      {isDocsRoute ? (
        <DocsPage
          onBack={closeDocs}
          repoUrl={REPO_URL}
          authorUrl={AUTHOR_URL}
          initialSection={docsSection}
        />
      ) : !project ? (
        <>
          <Home
            onImportFiles={importProject}
            onImportEntries={importEntries}
            isProcessing={isProcessing}
            error={error}
          />
          <TerminalCliIntegration />
        </>
      ) : (
        <section className={styles.workspace}>
          {error && (
            <p className={styles.errorMessage} role="alert">
              {error}
            </p>
          )}

          <div className={styles.workspaceGrid}>
            <section className={styles.explorerSection} id="explorer">
              <div className={styles.sectionHeading}>
                <div>
                  <span className={styles.eyebrow}>01 / STRUCTURE</span>
                  <h2>Project Explorer</h2>
                </div>
                <span className={styles.sectionMeta}>
                  {project.files.length} FILES
                </span>
              </div>

              <TreeControls selectAll={selectAll} deselectAll={deselectAll} />

              <FileTree
                tree={project.tree}
                getNodeSelectionState={getNodeSelectionState}
                toggleNode={toggleNode}
                stats={stats}
                projectFileCount={project.files.length}
              />

              <div className={styles.ignoredSection}>
                <IgnoredFiles
                  files={project.ignoredFiles}
                  includedIds={includedIgnoredIds}
                  onToggle={handleIgnoredFileToggle}
                />
              </div>
            </section>

            <section className={styles.overviewSection} id="overview">
              <div className={styles.sectionHeading}>
                <div>
                  <span className={styles.eyebrow}>02 / OVERVIEW</span>
                  <h2>Project Statistics</h2>
                </div>
                <span className={styles.sectionMeta}>LIVE ANALYSIS</span>
              </div>

              <p className={styles.selectionSummary}>
                Selected <strong>{selectedFiles.length}</strong> of{" "}
                {project.files.length} files
              </p>

              <StatsBar stats={stats} />

              <div className={styles.analyticsSection}>
                <FileAnalyticsView files={selectedFiles} />
              </div>
            </section>
          </div>

          <section className={styles.outputSection} id="context-output">
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.eyebrow}>GENERATION</span>
                <h2>Context Generator</h2>
              </div>
            </div>

            <OutputModeSelector mode={mode} onModeChange={setMode} />

            <OutputPanel output={output} />

            <div className={styles.copyArea}>
              <div className={styles.copyArea}>
              <CopyButton output={output} />
              <DownloadXmlButton
                output={output}
                projectName={project.name}
                mode={mode}
              />
            </div>
            </div>
          </section>

          <footer className={styles.workspaceFooter}>
            <span>NODELENS</span>
            <span>EMPIRICAL · YOUR CODE STAYS YOURS</span>
          </footer>
        </section>
      )}
    </main>
  );
}

export default App;