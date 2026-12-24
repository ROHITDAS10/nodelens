import { useMemo, useState } from "react";
import type { ProcessedFile } from "../../types";
import { analyzeFiles, sortFileAnalytics, getAnalyticsSummary,
  type FileSortMetric, type SortDirection } from "../../utils/fileAnalytics";
import styles from "./FileAnalyticsView.module.css";

export default function FileAnalyticsView({ files }: { files: ProcessedFile[] }) {
  const [sortMetric, setSortMetric] = useState<FileSortMetric>("tokens");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [displayLimit, setDisplayLimit] = useState(10);
  const [active, setActive] = useState<number | null>(null);

  const analytics = useMemo(() => analyzeFiles(files), [files]);
  const sorted = useMemo(() => sortFileAnalytics(analytics, sortMetric, sortDirection),
    [analytics, sortMetric, sortDirection]);
  const summary = useMemo(() => getAnalyticsSummary(analytics), [analytics]);

  const visible = sorted.slice(0, displayLimit);
  const rest = sorted.slice(displayLimit);
  const othersTokens = rest.reduce((sum, i) => sum + i.file.estimatedTokens, 0);
  const share = summary.totalTokens > 0 ? (othersTokens / summary.totalTokens) * 100 : 0;

  // Bar height follows the sort metric. Sorting by name shows tokens.
  const metric = sortMetric === "name" ? "tokens" : sortMetric;
  const valueOf = (f: ProcessedFile) =>
    metric === "lines" ? f.lineCount : metric === "size" ? f.size : f.estimatedTokens;
  const max = Math.max(1, ...visible.map((i) => valueOf(i.file)));
  const short = (n: number) => n.toLocaleString(undefined, { notation: "compact" });
  const item = active === null ? undefined : visible[active];

  if (files.length === 0) {
    return <p className={styles.empty}>Select files to see their token distribution.</p>;
  }

  return (
    <section className={styles.analytics}>
      <header className={styles.header}>
        <div>
          <h3>{summary.totalTokens.toLocaleString()} tokens</h3>
          <p>
            {summary.totalFiles.toLocaleString()} files, {summary.totalLines.toLocaleString()} lines,{" "}
            {(summary.totalSize / 1024).toFixed(2)} KB
            {summary.anomalousFiles > 0 && <b>, {summary.anomalousFiles} with anomalies</b>}
          </p>
        </div>
        <div className={styles.controls}>
          <select aria-label="Sort by" value={sortMetric}
            onChange={(e) => { setSortMetric(e.target.value as FileSortMetric); setActive(null); }}>
            <option value="tokens">Tokens</option>
            <option value="lines">Lines</option>
            <option value="size">Size</option>
            <option value="name">Name</option>
          </select>
          <button type="button"
            onClick={() => { setSortDirection((d) => (d === "asc" ? "desc" : "asc")); setActive(null); }}>
            {sortDirection === "desc" ? "Descending" : "Ascending"}
          </button>
          <select aria-label="Number of files" value={displayLimit}
            onChange={(e) => { setDisplayLimit(Number(e.target.value)); setActive(null); }}>
            <option value={10}>Top 10</option>
            <option value={25}>Top 25</option>
          </select>
        </div>
      </header>

      <div className={styles.chart} onMouseLeave={() => setActive(null)}>
        <span className={styles.scale}>{short(max)} {metric === "size" ? "bytes" : metric}</span>
        <div className={styles.plot}>
          {visible.map(({ file, anomalies }, i) => {
            const critical = anomalies.some((a) => a.severity === "critical");
            const tone = critical ? styles.critical : anomalies.length ? styles.warning : "";
            return (
              <button key={file.id} type="button" className={`${styles.column} ${active === i ? styles.active : ""}`}
                onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${file.path}, ${file.estimatedTokens} tokens${anomalies.length ? ", has anomalies" : ""}`}>
                <span className={`${styles.bar} ${tone}`} style={{ height: `${(valueOf(file) / max) * 100}%` }}>
                  {anomalies.length > 0 && <i>!</i>}
                </span>
                <span className={styles.tick}>{i + 1}</span>
              </button>
            );
          })}
        </div>

        {item && active !== null && (
          <div className={styles.tooltip} role="status"
            style={{ left: `${((active + 0.5) / visible.length) * 100}%`,
              transform: `translateX(-${((active + 0.5) / visible.length) * 100}%)` }}>
            <strong>{item.file.path}</strong>
            <span>{item.file.estimatedTokens.toLocaleString()} tokens ({item.tokenPercentage.toFixed(2)}%)</span>
            <span>{item.file.lineCount.toLocaleString()} lines, {item.file.size.toLocaleString()} bytes</span>
            {item.anomalies.map((a, i) => (
              <em key={i} className={a.severity === "critical" ? styles.critical : styles.warning}>
                {a.severity === "critical" ? "Critical" : "Warning"}: {a.message}
              </em>
            ))}
          </div>
        )}
      </div>

      {rest.length > 0 && (
        <p className={styles.others}>
          {rest.length} other files hold {othersTokens.toLocaleString()} tokens ({share.toFixed(2)}%).
        </p>
      )}
    </section>
  );
}