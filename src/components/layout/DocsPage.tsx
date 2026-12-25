import { useEffect, useState } from "react";
import styles from "./DocsPage.module.css";

type DocsSection =
  | "overview"
  | "cli"
  | "scoping"
  | "privacy"
  | "terms"
  | "feedback";

interface DocsPageProps {
  onBack?: () => void;
  repoUrl?: string;
  authorUrl?: string;
  initialSection?: DocsSection;
}

const DEFAULT_REPO_URL = "https://github.com/ROHITDAS10/nodelens";
const DEFAULT_AUTHOR_URL = "https://github.com/ROHITDAS10";

const CLI_SNIPPETS = [
  {
    id: "repo",
    label: "Current folder",
    command: "npx nodelens",
    detail: "Packs your project into nodelens-output.xml in the working directory.",
  },
  {
    id: "subpath",
    label: "Specific directory",
    command: "npx nodelens ./packages/api",
    detail: "Targets a single service, app, or package inside a larger workspace.",
  },
  {
    id: "global",
    label: "Global install",
    command: "npm i -g nodelens",
    detail: "Installs the CLI globally so you can run nodelens from anywhere.",
  },
] as const;

export default function DocsPage({
  onBack,
  repoUrl = DEFAULT_REPO_URL,
  authorUrl = DEFAULT_AUTHOR_URL,
  initialSection = "overview",
}: DocsPageProps) {
  const [activeTab, setActiveTab] =
    useState<(typeof CLI_SNIPPETS)[number]["id"]>("repo");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const baseRepoUrl = repoUrl.replace(/\/+$/, "");

  useEffect(() => {
    const target = document.getElementById(`docs-${initialSection}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [initialSection]);

  useEffect(() => {
    if (!onBack) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onBack();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onBack]);

  const handleCopy = async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const currentSnippet =
    CLI_SNIPPETS.find((item) => item.id === activeTab) ?? CLI_SNIPPETS[0];

  return (
    <article className={styles.panel} aria-labelledby="nodelens-docs-title">
      <header className={styles.top}>
        <div>
          <span className={styles.eyebrow}>DOCUMENTATION</span>
          <h1 id="nodelens-docs-title">Using NodeLens</h1>
          <p className={styles.subtitle}>
            Turn a repository into clean, structured context for AI assistants—in
            your browser or straight from your terminal.
          </p>
        </div>

        {onBack && (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onBack}
            aria-label="Back to workspace"
          >
            Back to app
          </button>
        )}
      </header>

      <nav className={styles.toc} aria-label="Documentation sections">
        <a href="#docs-overview">Overview</a>
        <a href="#docs-cli">CLI workflow</a>
        <a href="#docs-scoping">Scoping &amp; tokens</a>
        <a href="#docs-privacy">Privacy &amp; security</a>
        <a href="#docs-terms">Terms</a>
        <a href="#docs-feedback">Feedback</a>
      </nav>

      <div className={styles.content}>
        <section id="docs-overview">
          <h2>What NodeLens does</h2>
          <p>
            Long prompts fail when you paste half a repo by hand or miss the
            files that actually explain how a feature works. NodeLens collects
            your project structure and file contents into a single, predictable
            pack so you can ask sharper questions, plan refactors, or onboard
            an AI tool onto an unfamiliar codebase.
          </p>
          <ol>
            <li>
              <strong>Bring in a project:</strong> Load a local folder, pick
              individual files, import a repository, or pack directly from the
              command line.
            </li>
            <li>
              <strong>Trim the noise:</strong> Keep entry points, schemas, and
              relevant modules; leave build artifacts, lockfiles, and unrelated
              packages out.
            </li>
            <li>
              <strong>Check context size:</strong> Review file counts and token
              estimates before you copy so you do not blow past model limits.
            </li>
            <li>
              <strong>Export &amp; iterate:</strong> Copy the generated context
              into your chat or coding agent, or download a{" "}
              <code>.xml</code> file for models like Claude that handle attached
              files more reliably than huge pasted prompts—then re-pack only
              after making changes.
            </li>
          </ol>
        </section>

        <section id="docs-cli">
          <h2>Terminal CLI (npx nodelens)</h2>
          <p>
            When you already know which folder matters, the CLI is the fastest
            path. It runs locally and writes a portable XML bundle you can
            attach directly—matching the <code>Download .xml</code> action in the
            workspace for assistants that prefer file uploads over giant chat
            pastes.
          </p>

          <div className={styles.tabRow} role="tablist" aria-label="CLI commands">
            {CLI_SNIPPETS.map((snippet) => (
              <button
                key={snippet.id}
                type="button"
                role="tab"
                aria-selected={snippet.id === activeTab}
                className={
                  snippet.id === activeTab ? styles.tabActive : styles.tab
                }
                onClick={() => setActiveTab(snippet.id)}
              >
                {snippet.label}
              </button>
            ))}
          </div>

          <div className={styles.cmdBox}>
            <code>{currentSnippet.command}</code>
            <button
              type="button"
              onClick={() =>
                handleCopy(currentSnippet.id, currentSnippet.command)
              }
            >
              {copiedId === currentSnippet.id ? "Copied" : "Copy"}
            </button>
          </div>
          <p className={styles.hint}>{currentSnippet.detail}</p>
        </section>

        <section id="docs-scoping">
          <h2>Scoping for better answers</h2>
          <p>
            More code rarely produces better answers. Focused packs keep
            attention on contracts, data flow, and edge cases.
          </p>
          <ul>
            <li>
              <strong>Start with the slice you are editing:</strong> Pair the
              target module with its types, tests, and immediate callers.
            </li>
            <li>
              <strong>Exclude generated output:</strong> Skip compiled bundles,
              caches, vendored assets, and snapshots unless you are debugging
              the build itself.
            </li>
            <li>
              <strong>Split big tasks:</strong> Use one pack for architecture
              discovery and a tighter second pack for implementation.
            </li>
          </ul>
        </section>

        <section id="docs-privacy">
          <h2>Privacy &amp; handling secrets</h2>
          <p>
            Browser imports are processed locally in your session, and the CLI
            operates on your machine without requiring a NodeLens cloud account.
            Even so, treat every context export like a shareable snapshot.
          </p>
          <ul>
            <li>
              Never pack <code>.env</code> files, API keys, private certificates,
              session cookies, or customer fixtures.
            </li>
            <li>
              Sanitize internal URLs, tokens, and proprietary prompts before
              sending output to any third-party AI service.
            </li>
          </ul>
        </section>

        <section id="docs-terms">
          <h2>Terms of use</h2>
          <p>
            NodeLens is provided &ldquo;as is,&rdquo; without warranties of
            accuracy, completeness, or fitness for a particular purpose. You are
            responsible for reviewing generated context, verifying code changes,
            and complying with your organization&apos;s security and licensing
            rules.
          </p>
          <p>
            Maintained by{" "}
            <a href={authorUrl} target="_blank" rel="noreferrer">
              Rohit Das
            </a>
            .
          </p>
        </section>

        <section id="docs-feedback" className={styles.feedbackSection}>
          <h2>Feedback &amp; issues</h2>
          <p>
            Hit a bug with packing, ignore rules, or XML output—or have a
            feature idea? Open a GitHub issue so it is tracked publicly. Do not
            paste proprietary code, tokens, or <code>.env</code> values into
            public tickets.
          </p>
          <div className={styles.feedbackLinks}>
            <a
              href={`${baseRepoUrl}/issues/new?labels=bug`}
              target="_blank"
              rel="noreferrer"
            >
              Report a bug
            </a>
            <a
              href={`${baseRepoUrl}/discussions`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Share feedback
            </a>
          </div>
        </section>
      </div>
    </article>
  );
}