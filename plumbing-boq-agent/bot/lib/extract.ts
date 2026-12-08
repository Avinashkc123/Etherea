import { readFile } from "node:fs/promises";
import { extname, basename } from "node:path";
import { accessSync, constants as fsConstants } from "node:fs";
import { spawnSync } from "node:child_process";
import { PDFParse } from "pdf-parse";
import {
  meaningfulTextLength,
  parseLineItemsFromText,
  type LineItem,
} from "./line-items.js";

export type ExtractionMode = "text" | "ocr" | "needs_vision";

export type ExtractResult = {
  filePath: string;
  fileName: string;
  kind: "pdf" | "image" | "text" | "unknown";
  extractionMode: ExtractionMode;
  pageCount: number | null;
  text: string;
  meaningfulChars: number;
  lineItems: LineItem[];
  notes: string[];
};

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".tif", ".tiff"]);
const TEXT_EXTS = new Set([".txt", ".md", ".csv"]);

function classifyKind(filePath: string): ExtractResult["kind"] {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".pdf") return "pdf";
  if (IMAGE_EXTS.has(ext)) return "image";
  if (TEXT_EXTS.has(ext)) return "text";
  return "unknown";
}

function tesseractAvailable(): boolean {
  try {
    const result = spawnSync("tesseract", ["--version"], {
      encoding: "utf8",
      timeout: 5_000,
    });
    return result.status === 0;
  } catch {
    return false;
  }
}

function runTesseract(filePath: string): string | null {
  if (!tesseractAvailable()) return null;
  const result = spawnSync("tesseract", [filePath, "stdout", "-l", "eng"], {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    timeout: 60_000,
  });
  if (result.status !== 0) return null;
  return (result.stdout || "").trim();
}

async function extractPdfText(filePath: string): Promise<{ text: string; pageCount: number | null }> {
  const data = await readFile(filePath);
  const parser = new PDFParse({ data });
  try {
    const textResult = await parser.getText();
    const text = textResult.text ?? "";
    const pageCount =
      typeof textResult.total === "number"
        ? textResult.total
        : Array.isArray(textResult.pages)
          ? textResult.pages.length
          : null;
    return { text, pageCount };
  } finally {
    await parser.destroy?.();
  }
}

/**
 * Extract text and structured line items from a local PDF, image, or text file.
 * Scanned PDFs / images without OCR fall through to needs_vision so the host
 * model can read the file path with vision when available.
 */
export async function extractDocument(filePath: string): Promise<ExtractResult> {
  accessSync(filePath, fsConstants.R_OK);

  const kind = classifyKind(filePath);
  const notes: string[] = [];
  let text = "";
  let pageCount: number | null = null;
  let extractionMode: ExtractionMode = "text";

  if (kind === "pdf") {
    const extracted = await extractPdfText(filePath);
    text = extracted.text;
    pageCount = extracted.pageCount;
    if (meaningfulTextLength(text) < 80) {
      notes.push(
        "PDF text layer is sparse or empty (likely scanned). OCR is unavailable in this runtime; hand the file path to model vision.",
      );
      extractionMode = "needs_vision";
    }
  } else if (kind === "image") {
    const ocr = runTesseract(filePath);
    if (ocr && meaningfulTextLength(ocr) >= 20) {
      text = ocr;
      extractionMode = "ocr";
      notes.push("Extracted via local tesseract OCR.");
    } else {
      extractionMode = "needs_vision";
      notes.push(
        tesseractAvailable()
          ? "OCR returned little text; use model vision on this image path."
          : "tesseract is not installed; use model vision on this image path when the host supports it.",
      );
    }
  } else if (kind === "text") {
    text = await readFile(filePath, "utf8");
    extractionMode = "text";
  } else {
    notes.push("Unknown file type; attempted UTF-8 read.");
    try {
      text = await readFile(filePath, "utf8");
    } catch {
      text = "";
      extractionMode = "needs_vision";
    }
  }

  const meaningfulChars = meaningfulTextLength(text);
  const lineItems =
    extractionMode === "needs_vision" && meaningfulChars < 80
      ? []
      : parseLineItemsFromText(text);

  if (lineItems.length === 0 && meaningfulChars >= 80) {
    notes.push(
      "Text extracted but no tabular line items matched the parsers; use raw text for model-assisted itemization.",
    );
  }

  return {
    filePath,
    fileName: basename(filePath),
    kind,
    extractionMode,
    pageCount,
    text,
    meaningfulChars,
    lineItems,
    notes,
  };
}
