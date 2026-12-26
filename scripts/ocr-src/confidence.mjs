// Confidence policy for recognized tokens; bundled into the static OCR worker.
export const CONFIDENCE_FLOOR = 45;

// A low-confidence token is kept only when another token on the same Tesseract
// line is confident. A short genuine word beside clear text is therefore kept,
// as is a single reliable word; isolated low-confidence noise is dropped.
export function lineIsConfident(words) {
  return words.some(({ confidence }) => Number.isFinite(confidence) && confidence >= CONFIDENCE_FLOOR);
}

export function* confidentTokens(words) {
  if (!lineIsConfident(words)) return;
  for (const word of words) {
    if (Number.isFinite(word.confidence)) yield word;
  }
}
