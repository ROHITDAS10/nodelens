import type { ProjectFile } from "../types";

import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Configure PDF.js to use its locally bundled worker.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

async function isBinaryFile(file: ProjectFile): Promise<boolean> {
  try {
    const sample = await file.file.slice(0, 8192).arrayBuffer();
    const bytes = new Uint8Array(sample);

    if (bytes.length === 0) {
      return false;
    }

    let controlCharacters = 0;

    for (const byte of bytes) {
      if (byte === 0) {
        return true;
      }

      const isAllowedControl =
        byte === 9 ||
        byte === 10 ||
        byte === 12 ||
        byte === 13;

      if (byte < 32 && !isAllowedControl) {
        controlCharacters++;
      }
    }

    return controlCharacters / bytes.length > 0.1;
  } catch {
    throw new Error(`Unable to inspect file: ${file.path}`);
  }
}

function isPdfFile(file: ProjectFile): boolean {
  return (
    file.path.toLowerCase().endsWith(".pdf") ||
    file.file.type === "application/pdf"
  );
}

async function readPdfContent(file: ProjectFile): Promise<string> {
  const data = new Uint8Array(await file.file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });

  try {
    const pdf = await loadingTask.promise;

    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();

      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      if (pageText) {
        pages.push(
          `--- Page ${pageNumber} ---\n${pageText}`
        );
      }
    }

    await pdf.cleanup();

    if (pages.length === 0) {
      throw new Error(
        "No selectable text found. This PDF may contain scanned images; OCR is not supported yet."
      );
    }

    return pages.join("\n\n");
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("No selectable text found")
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      error.name === "PasswordException"
    ) {
      throw new Error(
        `Password-protected PDF cannot be read: ${file.path}`
      );
    }

    throw new Error(
      `Unable to extract PDF content: ${file.path}. ${
        error instanceof Error ? error.message : ""
      }`
    );
  } finally {
    await loadingTask.destroy();
  }
}

export async function readFileContent(
  file: ProjectFile
): Promise<string | null> {
  try {
    // PDFs must be handled before generic binary detection.
    if (isPdfFile(file)) {
      return await readPdfContent(file);
    }

    if (await isBinaryFile(file)) {
      return null;
    }

    return await file.file.text();
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error(`Unable to read file: ${file.path}`);
  }
}

export function countLines(content: string): number {
  if (content.length === 0) {
    return 0;
  }

  const lines = content.split(/\r\n|\r|\n/);

  if (/\r\n|\r|\n$/.test(content)) {
    return lines.length - 1;
  }

  return lines.length;
}