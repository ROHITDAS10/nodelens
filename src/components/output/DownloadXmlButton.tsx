import { useEffect, useRef } from "react";
import styles from "./DownloadXmlButton.module.css";

interface Props {
  output: string;
  projectName: string;
  mode: string;
  className?: string;
}

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "nodelens";
}

function toXmlDocument(output: string, projectName: string, mode: string): string {
  const trimmed = output.trim();
  const hasRootTag = /^<project[\s>]/i.test(trimmed);

  if (hasRootTag) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n${trimmed}\n`;
  }

  // Escape CDATA terminators so Claude/XML parsers do not split early.
  const safeCdata = output.replaceAll("]]>", "]]]]><![CDATA[>");
  const safeProject = projectName.replaceAll('"', "&quot;");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<nodelens_context project="${safeProject}" mode="${mode}">`,
    `  <![CDATA[${safeCdata}]]>`,
    `</nodelens_context>`,
    "",
  ].join("\n");
}

export default function DownloadXmlButton({
  output,
  projectName,
  mode,
  className,
}: Props) {
  const revokeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (revokeTimerRef.current !== null) {
        window.clearTimeout(revokeTimerRef.current);
      }
    };
  }, []);

  function handleDownload() {
    if (!output.trim()) return;

    const xml = toXmlDocument(output, projectName, mode);
    const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const filename = `${slugify(projectName)}-context-${slugify(mode)}.xml`;
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (revokeTimerRef.current !== null) {
      window.clearTimeout(revokeTimerRef.current);
    }
    revokeTimerRef.current = window.setTimeout(() => {
      URL.revokeObjectURL(url);
      revokeTimerRef.current = null;
    }, 1000);
  }

  return (
    <button
        type="button"
        className={className ? `${styles.button} ${className}` : styles.button}
        onClick={handleDownload}
        disabled={!output.trim()}
        >
        Download .xml
    </button>
  );
}