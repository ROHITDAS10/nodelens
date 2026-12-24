import type { ProcessedFile } from "../types";

export type FileSortMetric =
  | "tokens"
  | "lines"
  | "size"
  | "name";

export type SortDirection = "asc" | "desc";

export type FileAnomalyType =
  | "large-file"
  | "token-outlier"
  | "high-contribution";

export interface FileAnomaly {
  type: FileAnomalyType;
  message: string;
  severity: "warning" | "critical";
}

export interface FileAnalytics {
  file: ProcessedFile;
  tokenPercentage: number;
  linePercentage: number;
  sizePercentage: number;
  anomalies: FileAnomaly[];
}

export interface AnalyticsSummary {
  totalFiles: number;
  totalTokens: number;
  totalLines: number;
  totalSize: number;
  anomalousFiles: number;
}

const MIN_TOKEN_WARNING_THRESHOLD = 20_000;
const LARGE_FILE_TOKEN_THRESHOLD = 20_000;
const CRITICAL_FILE_TOKEN_THRESHOLD = 50_000;
const LARGE_FILE_SIZE_THRESHOLD = 1_000_000;
const HIGH_CONTRIBUTION_THRESHOLD = 20;

function getQuartiles(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);

  function percentile(position: number): number {
    const index = (sorted.length - 1) * position;
    const lower = Math.floor(index);
    const upper = Math.ceil(index);

    if (lower === upper) return sorted[lower];

    return (
      sorted[lower] * (upper - index) +
      sorted[upper] * (index - lower)
    );
  }

  return {
    q1: percentile(0.25),
    q3: percentile(0.75),
  };
}

function detectTokenOutliers(files: ProcessedFile[]): Set<string> {
  if (files.length < 4) return new Set();

  const values = files.map((file) => file.estimatedTokens);
  const { q1, q3 } = getQuartiles(values);

  const iqr = q3 - q1;
  const upperLimit = q3 + 1.5 * iqr;

  return new Set(
    files
      .filter(
        (file) =>
          file.estimatedTokens > upperLimit &&
          file.estimatedTokens >= MIN_TOKEN_WARNING_THRESHOLD
      )
      .map((file) => file.id)
  );
}

export function analyzeFiles(
  files: ProcessedFile[]
): FileAnalytics[] {
  const totalTokens = files.reduce(
    (sum, file) => sum + file.estimatedTokens,
    0
  );

  const totalLines = files.reduce(
    (sum, file) => sum + file.lineCount,
    0
  );

  const totalSize = files.reduce(
    (sum, file) => sum + file.size,
    0
  );

  const outliers = detectTokenOutliers(files);

  return files.map((file) => {
    const tokenPercentage =
      totalTokens > 0
        ? (file.estimatedTokens / totalTokens) * 100
        : 0;

    const linePercentage =
      totalLines > 0
        ? (file.lineCount / totalLines) * 100
        : 0;

    const sizePercentage =
      totalSize > 0
        ? (file.size / totalSize) * 100
        : 0;

    const anomalies: FileAnomaly[] = [];

    if (file.estimatedTokens >= LARGE_FILE_TOKEN_THRESHOLD) {
      anomalies.push({
        type: "large-file",
        message: `Very large file: ${file.estimatedTokens.toLocaleString()} tokens.`,
        severity:
          file.estimatedTokens >= CRITICAL_FILE_TOKEN_THRESHOLD
            ? "critical"
            : "warning",
      });
    }

    if (file.size >= LARGE_FILE_SIZE_THRESHOLD) {
      anomalies.push({
        type: "large-file",
        message: `Large file size: ${(file.size / 1_000_000).toFixed(2)} MB.`,
        severity: "warning",
      });
    }

    if (outliers.has(file.id)) {
      anomalies.push({
        type: "token-outlier",
        message:
          "This file has unusually high token usage compared with other files.",
        severity: "warning",
      });
    }

    if (
      file.estimatedTokens >= MIN_TOKEN_WARNING_THRESHOLD &&
      tokenPercentage >= HIGH_CONTRIBUTION_THRESHOLD
    ) {
      anomalies.push({
        type: "high-contribution",
        message: `This file contributes ${tokenPercentage.toFixed(1)}% of total tokens.`,
        severity: tokenPercentage >= 40 ? "critical" : "warning",
      });
    }

    return {
      file,
      tokenPercentage,
      linePercentage,
      sizePercentage,
      anomalies,
    };
  });
}

export function sortFileAnalytics(
  analytics: FileAnalytics[],
  metric: FileSortMetric,
  direction: SortDirection
): FileAnalytics[] {
  return [...analytics].sort((a, b) => {
    let comparison = 0;

    switch (metric) {
      case "tokens":
        comparison =
          a.file.estimatedTokens - b.file.estimatedTokens;
        break;

      case "lines":
        comparison = a.file.lineCount - b.file.lineCount;
        break;

      case "size":
        comparison = a.file.size - b.file.size;
        break;

      case "name":
        comparison = a.file.path.localeCompare(b.file.path);
        break;
    }

    return direction === "asc" ? comparison : -comparison;
  });
}

export function getAnalyticsSummary(
  analytics: FileAnalytics[]
): AnalyticsSummary {
  return {
    totalFiles: analytics.length,

    totalTokens: analytics.reduce(
      (sum, item) => sum + item.file.estimatedTokens,
      0
    ),

    totalLines: analytics.reduce(
      (sum, item) => sum + item.file.lineCount,
      0
    ),

    totalSize: analytics.reduce(
      (sum, item) => sum + item.file.size,
      0
    ),

    anomalousFiles: analytics.filter(
      (item) => item.anomalies.length > 0
    ).length,
  };
}