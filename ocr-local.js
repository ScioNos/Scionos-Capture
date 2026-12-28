// One OCR session per explicit direct export. Only final, encoded slices cross this boundary.
(function registerLocalOcr(root) {
  'use strict';
  const MAX_SIDE = 12000, MAX_PIXELS = 6000000, MAX_WORDS = 50000;
  // Must match the worker token guard (scripts/ocr-src/worker.mjs).
  const MAX_WORD_LENGTH = 512;
  const MAX_WORD_BYTES = 4 * 1024 * 1024;
  function failure(limit = false) {
    return Object.assign(new Error('Local OCR failed.'), { code: limit ? 'PDF_OCR_LIMIT' : 'PDF_OCR' });
  }

  function project(words, width, height, page, images) {
    const sx = page.widthMm / width, sy = page.heightMm / height;
    const px = page.sourceWidth / width, py = page.sourceHeight / height;
    // Une boîte hors image ne doit influencer ni les lignes ni les colonnes.
    const contained = [];
    for (const word of Array.isArray(words) ? words : []) {
      if (!word) continue;
      const { x, y, w, h, text } = word;
      if (![x, y, w, h].every(Number.isFinite) || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) continue;
      if (typeof text !== 'string' || !text.trim() || text.length > MAX_WORD_LENGTH || /[\p{Cc}\p{Cf}]/u.test(text)) continue;
      // Map the rounded PNG back to the composition. Require containment in ONE
      // image: headings, captions, page furniture and inter-image gaps are not OCR.
      const left = page.sourceX + x * px, top = page.sourceY + y * py;
      if (!images.some(i => left >= i.imageX && top >= i.imageY &&
          left + w * px <= i.imageX + i.imageWidth + 1e-6 && top + h * py <= i.imageY + i.imageHeight + 1e-6)) continue;
      contained.push(word);
    }
    return root.ScionosOcrLayout.order(contained, width, height).map(({ text, x, y, w, h }) => ({
      text: text.trim(), x: page.xMm + x * sx, y: page.yMm + y * sy, width: w * sx, height: h * sy
    }));
  }

  async function recognize({ lang, pages, images, slice, open, check, progress, trace = () => {} }) {
    if (!['fra', 'eng', 'deu', 'spa'].includes(lang)) throw failure();
    for (const page of pages) {
      const width = Math.ceil(page.sourceWidth), height = Math.ceil(page.sourceHeight);
      if (width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) throw failure(true);
    }
    const results = [];
    let session, count = 0, bytes = 0;
    try {
      check();
      session = open();
      const init = await session.send({ cmd: 'init', lang });
      trace('ocr-ready', { wasm: init.wasm });
      for (const page of pages) {
        check();
        progress?.(page.page, pages.length);
        const { blob, width, height } = await slice(page);
        const result = await session.send({ cmd: 'run', blob, width, height });
        check();
        const words = project(result.words, width, height, page, images);
        count += words.length;
        for (const word of words) bytes += 64 + word.text.length * 2;
        if (count > MAX_WORDS || bytes > MAX_WORD_BYTES) throw failure(true);
        results.push({ blob, words });
        trace('ocr-page', { page: page.page, wasm: result.wasm, words: words.length });
      }
      return results;
    } catch (error) {
      check();
      throw failure(error.code === 'PDF_OCR_LIMIT' || /BUDGET|LIMIT/.test(error.message));
    } finally {
      session?.close();
      trace('ocr-closed');
    }
  }
  root.ScionosLocalOcr = Object.freeze({ recognize });
})(globalThis);
