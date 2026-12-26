const { openPdfExtension } = require('./pdf-fixture');
const { test, expect } = require('@playwright/test');

test('impression A4 : ne créer une dernière tranche que pour un dépassement réel', async () => {
  const { context, url, close } = await openPdfExtension();
  try {
    const page = await context.newPage();
    await page.goto(url);
    const impressions = await page.evaluate(async () => {
      const area = document.getElementById('print-area');
      const results = [];
      globalThis.print = () => {
        const slices = area.querySelectorAll('.composition-print-slice');
        const { width, height } = slices[slices.length - 1].style;
        results.push({ count: slices.length, width: parseFloat(width), height: parseFloat(height) });
        globalThis.dispatchEvent(new globalThis.Event('afterprint'));
      };
      for (const horizontal of [false, true]) {
        for (const extra of [0, 1]) {
          const canvas = document.createElement('canvas');
          const width = canvas.width = horizontal ? 7967 + extra : 961;
          const height = canvas.height = horizontal ? 80 : 7967 + extra;
          canvas.getContext('2d').fillRect(0, 0, width, height);
          const blob = await new Promise(resolve => canvas.toBlob(resolve));
          canvas.width = canvas.height = 1;
          // Même capacité de 257 / (186 / 961) px, avec un bloc de texte sur l’axe horizontal.
          const options = horizontal
            ? { orientation: 'landscape', marginsMm: 20, scale: (186 / 961) * 100 * 96 / 25.4 }
            : { marginsMm: 12, scale: 'fit', header: true, footer: true, imageOnly: true };
          const item = { id: 'a', width, height, blob, title: horizontal ? 'Document' : '' };
          await globalThis.ScionosCompositionExport.print({ items: [item], settings: { padding: 0 } }, options, area);
        }
      }
      return results;
    });
    expect(impressions.map(result => result.count)).toEqual([6, 7, 6, 7]);
    expect(impressions[0].height).toBeCloseTo(257, 3);
    expect(impressions[1].height).toBeCloseTo(186 / 961, 5);
    expect(impressions[2].width).toBeCloseTo(257, 3);
    expect(impressions[3].width).toBeCloseTo(186 / 961, 5);
  } finally { await close(); }
});

test('local PDF worker rejects excess budgets and missing glyphs, cancels and recovers without inherited text', async () => {
  const { context, url, close } = await openPdfExtension();
  try {
    const page = await context.newPage();
    const errors = [], workers = [], closed = new Set();
    page.on('worker', w => { workers.push(w); w.on('close', () => closed.add(w)); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url);
    const result = await page.evaluate(async () => {
      const api = globalThis.ScionosCompositionExport;
      const item = async (width, height) => {
        const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
        const blob = await new Promise(resolve => canvas.toBlob(resolve)); canvas.width = canvas.height = 1;
        return { id: 'a', width, height, blob, url: 'https://user:pass@example.org/path?x=1#part',
          textBlocks: [{ text: 'LEGACY', x: 1, y: 1, width: 100, height: 12 }] };
      };
      const small = await item(640, 180);
      const snapshot = { items: [small], settings: { title: 'Résumé Αθήνα Мир' }, exportSettings: { sourcePolicy: 'full' } };
      const rejected = async (input, options) => {
        try { await api.pdf(input, options); return 'unexpected success'; }
        catch (e) { return e.name === 'AbortError' ? e.name : e.code || e.message; }
      };
      const cancel = new globalThis.AbortController(); cancel.abort();
      const before = await rejected(snapshot, { signal: cancel.signal });
      const pages = await rejected({ items: [await item(5, 16000)], settings: { padding: 0 } });
      const large = await item(1200, 1000);
      const pixels = await rejected({ items: Array.from({ length: 28 }, (_, i) => ({ ...large, id: String(i) })) });
      const badGlyph = await rejected({ ...snapshot, settings: { title: '你好' } });
      const longBand = await rejected({ ...snapshot, settings: { title: 'W'.repeat(300) } }, { header: { title: true } });
      const RealWorker = globalThis.Worker, control = new globalThis.AbortController();
      let phase = 'cancel';
      const openBitmap = globalThis.createImageBitmap;
      const bitmaps = [];
      try {
        globalThis.createImageBitmap = async (...args) => {
          const bitmap = await openBitmap(...args);
          bitmaps.push(bitmap);
          return bitmap;
        };
        globalThis.Worker = class extends RealWorker {
          postMessage(data) {
            if (phase === 'limit' && data.type === 'start') data.byteLimit = 100;
            super.postMessage(data);
            if (phase === 'cancel' && data.type === 'page') control.abort();
          }
        };
        const during = await rejected({ items: [large] }, { scale: 100, signal: control.signal });
        const cancelledWidths = bitmaps.splice(0).map(bitmap => bitmap.width);
        phase = 'limit';
        const output = await rejected({ items: [large] }, { scale: 100 });
        const failedWidths = bitmaps.splice(0).map(bitmap => bitmap.width);
        const files = [];
        phase = 'normal';
        for (const sourcePolicy of ['none', 'sanitized', 'full']) {
          const pdf = await api.pdf({ ...snapshot, exportSettings: { sourcePolicy } }, { header: { enabled: true, source: true, pagination: false } });
          files.push([...new Uint8Array(await pdf.arrayBuffer())]);
        }
        return { cancelledWidths, failedWidths, before, pages, pixels, badGlyph, longBand, during, output, files };
      } finally { globalThis.Worker = RealWorker; globalThis.createImageBitmap = openBitmap; }
    });
    expect(result.before).toBe('AbortError'); expect(result.during).toBe('AbortError');
    expect(result.cancelledWidths).toEqual([0]);
    expect(result.failedWidths).toEqual([0]);
    expect(result.pages).toMatch(/page limit/i); expect(result.pixels).toMatch(/pixel budget/i);
    expect(result.output).toMatch(/output byte budget/);
    expect(result.badGlyph).toBe('PDF_GLYPH'); expect(result.longBand).toBe('PDF_BAND');
    expect(workers.filter(w => w.url().endsWith('/pdf-worker.js'))).toHaveLength(7);
    await expect.poll(() => workers.filter(w => !closed.has(w)).length).toBe(0);
    expect(errors).toEqual([]);
    await page.close();
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const expected = [[], ['https://example.org/path'], ['https://example.org/path?x=1#part']];
    for (const [index, bytes] of result.files.entries()) {
      const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false });
      try {
        const pdf = await task.promise, first = await pdf.getPage(1);
        const text = (await first.getTextContent()).items.map(i => i.str).join(' ');
        expect(text).toContain('Résumé Αθήνα Мир'); expect(text).not.toMatch(/LEGACY|user:pass/);
        expect((await first.getAnnotations()).map(link => link.url)).toEqual(expected[index]);
      } finally { await task.destroy(); }
    }
  } finally { await close(); }
});
