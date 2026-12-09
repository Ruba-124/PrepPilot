// @ts-expect-error pdf-parse has no bundled types
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

export type SupportedResumeFormat = "pdf" | "docx";

export class ResumeParseError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ResumeParseError";
    this.statusCode = statusCode;
  }
}

export interface ParsedResumeFile {
  text: string;
  fileName: string;
  format: SupportedResumeFormat;
  charCount: number;
  wordCount: number;
}

const PDF_MIME_TYPES = new Set(["application/pdf", "application/x-pdf"]);
const DOCX_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
]);

function detectFormat(file: File): SupportedResumeFormat | null {
  const name = (file.name || "").toLowerCase().trim();
  const mime = (file.type || "").toLowerCase().trim();

  if (PDF_MIME_TYPES.has(mime) || name.endsWith(".pdf")) {
    return "pdf";
  }
  if (
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    name.endsWith(".docx")
  ) {
    return "docx";
  }
  if (DOCX_MIME_TYPES.has(mime) || name.endsWith(".doc")) {
    throw new ResumeParseError(
      "Legacy .doc format is not supported. Please convert your resume to PDF or .docx.",
      400
    );
  }
  return null;
}

/**
 * Clean and normalize extracted resume text while preserving line breaks for section/bullet checks.
 */
export function cleanResumeText(raw: string): string {
  return raw
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extracts readable text from an uploaded PDF or DOCX File with size, type, and content validation.
 */
export async function extractResumeTextFromFile(
  file: File | null,
  options?: {
    maxSizeBytes?: number;
    minChars?: number;
    allowedTypes?: SupportedResumeFormat[];
  }
): Promise<ParsedResumeFile> {
  const maxSizeBytes = options?.maxSizeBytes ?? 5 * 1024 * 1024; // 5MB default
  const minChars = options?.minChars ?? 80;
  const allowedTypes = options?.allowedTypes ?? ["pdf", "docx"];

  if (!file) {
    throw new ResumeParseError("Resume file is required.", 400);
  }

  if (file.size <= 0) {
    throw new ResumeParseError("Uploaded file is empty.", 400);
  }

  if (file.size > maxSizeBytes) {
    const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
    throw new ResumeParseError(
      `File size exceeds the ${maxMb}MB limit. Please upload a smaller resume file.`,
      400
    );
  }

  const format = detectFormat(file);
  if (!format || !allowedTypes.includes(format)) {
    const allowedLabel = allowedTypes.map((t) => `.${t}`).join(" or ");
    throw new ResumeParseError(
      `Unsupported file format. Please upload a valid ${allowedLabel} resume.`,
      400
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let rawText = "";
  if (format === "pdf") {
    try {
      const parsed = await pdfParse(buffer);
      rawText = parsed?.text || "";
    } catch (err) {
      console.error("PDF parse error:", err);
      throw new ResumeParseError(
        "Failed to read text from PDF. The file may be corrupted or password-protected.",
        400
      );
    }
  } else {
    try {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result?.value || "";
    } catch (err) {
      console.error("DOCX parse error:", err);
      throw new ResumeParseError(
        "Failed to read text from DOCX file. Please ensure it is a valid Word document.",
        400
      );
    }
  }

  const cleaned = cleanResumeText(rawText);
  if (!cleaned || cleaned.length < minChars) {
    throw new ResumeParseError(
      format === "pdf"
        ? "No readable text found in this PDF. Scanned image PDFs cannot be parsed—please export a text-based PDF or DOCX."
        : "Extracted resume text is too short or empty. Please ensure your resume has readable content.",
      400
    );
  }

  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

  return {
    text: cleaned,
    fileName: file.name || `resume.${format}`,
    format,
    charCount: cleaned.length,
    wordCount,
  };
}
