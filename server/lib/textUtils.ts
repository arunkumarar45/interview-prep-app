// server/lib/textUtils.ts
// Shared deterministic helpers for filler word analysis and PDF WinAnsi safety.
import pdfParse from "pdf-parse";

const FILLER_PATTERNS = [
  "um",
  "uh",
  "like",
  "basically",
  "you know",
  "sort of",
  "kind of",
  "right",
  "literally",
  "honestly",
  "actually",
  "just",
  "so",
  "well",
];

/**
 * Counts common conversational filler words deterministically without AI calls.
 */
export function countFillerWords(text: string): Array<{ word: string; count: number }> {
  const lower = text.toLowerCase();
  return FILLER_PATTERNS
    .map((word) => {
      const regex = new RegExp(`\\b${word}\\b`, "g");
      const matches = lower.match(regex);
      return { word, count: matches?.length ?? 0 };
    })
    .filter((r) => r.count > 0);
}

/**
 * Sanitizes strings so standard Type 1 WinAnsi PDF fonts (Helvetica, TimesRoman)
 * never throw "WinAnsi cannot encode" errors on curly quotes, dashes, arrows, or emojis.
 */
export function sanitizePdfText(input: string): string {
  if (!input || typeof input !== "string") return "";
  return input
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u2713|\u2714/g, "OK")
    .replace(/\u2022/g, "*")
    // Strip any remaining non-WinAnsi characters outside ASCII printable range + Latin-1 subset
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Copies any Uint8Array / Buffer into an unpooled plain Uint8Array (not a Node Buffer)
 * before calling pdf-parse, avoiding pdf.js v1.10 Buffer/slab corruption bugs on Node 24.
 */
export async function parsePdfSafely(input: Uint8Array) {
  const plainUint8 = new Uint8Array(input);
  return pdfParse(plainUint8 as unknown as Buffer);
}
