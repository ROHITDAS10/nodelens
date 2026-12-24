
import { useMemo, useState } from "react";

import type {
  ProcessedFile,
  OutputMode,
} from "../types";

import { formatPrompt } from "../utils/promptFormatter";

export function usePromptOutput(
  projectName: string,
  files: ProcessedFile[]
) {
  const [mode, setMode] = useState<OutputMode>("full");

  const output = useMemo(() => {
    return formatPrompt({
      projectName,
      files,
      mode,
    });
  }, [projectName, files, mode]);

  return {
    mode,
    setMode,
    output,
  };
}
