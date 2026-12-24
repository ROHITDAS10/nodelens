
import type { ProcessedFile } from "../../types";
import styles from "./FileStats.module.css";

interface FileStatsProps {
  file: ProcessedFile;
}

export default function FileStats({ file }: FileStatsProps) {
  const metrics = [
    {
      label: "Lines",
      value: file.lineCount.toLocaleString(),
    },
    {
      label: "Estimated tokens",
      value: file.estimatedTokens.toLocaleString(),
    },
    {
      label: "Size",
      value: `${file.size.toLocaleString()} bytes`,
    },
  ];

  return (
    <section className={styles.fileStats}>
      <div className={styles.heading}>
        <span className={styles.eyebrow}>FILE INSPECTION</span>
        <strong className={styles.path} title={file.path}>
          {file.path}
        </strong>
      </div>

      <div className={styles.metrics}>
        {metrics.map((metric) => (
          <div className={styles.metric} key={metric.label}>
            <span className={styles.label}>{metric.label}</span>
            <span className={styles.value}>{metric.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
