import styles from "./Header.module.css";

interface HeaderProps {
  repoUrl?: string;
  docsHref?: string;
  onDocsClick?: () => void;
  onLogoClick?: () => void;
}

export default function Header({
  docsHref = "#docs",
  onDocsClick,
  onLogoClick,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <a
        href="#/"
        className={styles.brand}
        onClick={(e) => {
          if (!onLogoClick) return;
          e.preventDefault();
          onLogoClick();
        }}
      >
        <img
          src="/nodelens.svg"
          alt="NodeLens"
          className={styles.brandMark}
        />
        <span>NODELENS</span>
      </a>

      <nav className={styles.actions} aria-label="Header navigation">
        {onDocsClick ? (
          <button
            type="button"
            className={styles.link}
            onClick={onDocsClick}
          >
            Docs
          </button>
        ) : (
          <a className={styles.link} href={docsHref}>
            Docs
          </a>
        )}
      </nav>
    </header>
  );
}