import type { TokenEstimate } from "../../types";
import styles from "./StatsBar.module.css";

interface StatsBarProps {
  stats: TokenEstimate;
}

export default function StatsBar({ stats }: StatsBarProps) {
  const metrics = [
    {
      index: "01",
      label: "Files",
      value: stats.totalFiles.toLocaleString(),
    },
    {
      index: "02",
      label: "Lines",
      value: stats.totalLines.toLocaleString(),
    },
    {
      index: "03",
      label: "Tokens",
      value: stats.totalTokens.toLocaleString(),
    },
  ];

  return (
    <section className={styles.stats} aria-label="Project statistics">
      <span className={styles.heading}>Overview</span>

      <dl className={styles.metrics}>
        {metrics.map((metric) => (
          <div className={styles.metric} key={metric.index}>
            <dt className={styles.meta}>
              <span className={styles.index}>{metric.index}</span>
              <span className={styles.label}>{metric.label}</span>
            </dt>
            <dd className={styles.value} title={metric.value}>
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}