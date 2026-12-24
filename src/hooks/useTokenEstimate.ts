
import { useMemo } from "react";

import type {
  ProcessedFile,
  TokenEstimate,
} from "../types";

export function useTokenEstimate(
  files: ProcessedFile[]
): TokenEstimate {
  return useMemo(() => {
    return files.reduce(
      (totals, file) => ({
        totalTokens: totals.totalTokens + file.estimatedTokens,
        totalLines: totals.totalLines + file.lineCount,
        totalFiles: totals.totalFiles + 1,
      }),
      {
        totalTokens: 0,
        totalLines: 0,
        totalFiles: 0,
      }
    );
  }, [files]);
}
