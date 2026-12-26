// Offline, synthetic direct PDF benchmark. No user profile or private corpus.
import assert from 'node:assert/strict';
import fixture from '../tests/e2e/pdf-fixture.js';

const { context, url, close } = await fixture.openPdfExtension();
try {
  const page = await context.newPage();
  await page.goto(url);
  for (const [name, sizes] of [['wide', [[16000, 1000]]], ['tall', [[1000, 10000]]], ['mixed', [[800, 2000], [800, 1000]]]]) {
    const result = await page.evaluate(async sizes => {
      const items = [];
      for (const [width, height] of sizes) {
        const canvas = globalThis.document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        for (let y = 0; y < height; y += 37) {
          ctx.fillStyle = `rgb(${y % 255},90,170)`;
          ctx.fillRect(0, y, width, 37);
        }
        const blob = await new Promise(resolve => canvas.toBlob(resolve));
        canvas.width = canvas.height = 1;
        items.push({ id: String(items.length), width, height, blob });
      }
      const original = globalThis.createImageBitmap, WorkerClass = globalThis.Worker;
      let opened = 0, closed = 0, live = 0, peak = 0;
      const checks = [];
      globalThis.createImageBitmap = async (...args) => {
        const bitmap = await original(...args);
        opened++;
        const bytes = bitmap.width * bitmap.height * 4;
        live += bytes; peak = Math.max(peak, live);
        const release = bitmap.close.bind(bitmap);
        bitmap.close = () => { closed++; live -= bytes; release(); };
        return bitmap;
      };
      globalThis.Worker = class extends WorkerClass {
        postMessage(message, ...rest) {
          if (message.type === 'page') checks.push(message.blob.arrayBuffer().then(bytes => globalThis.crypto.subtle.digest('SHA-256', bytes)));
          super.postMessage(message, ...rest);
        }
      };
      try {
        const start = globalThis.performance.now();
        const pdf = await globalThis.ScionosCompositionExport.pdf({ items, settings: { padding: 0, gap: 0 } }, {
          marginsMm: 30, scale: 100, header: true, footer: true
        });
        const ms = Math.round(globalThis.performance.now() - start);
        const hashes = (await Promise.all(checks)).map(buffer => new Uint8Array(buffer));
        const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', await new globalThis.Blob(hashes).arrayBuffer()));
        return { opened, closed, peakBitmapBytes: peak, live, ms, pages: hashes.length, pdfBytes: pdf.size,
          raster: Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') };
      } finally { globalThis.createImageBitmap = original; globalThis.Worker = WorkerClass; }
    }, sizes);
    console.log(name, JSON.stringify(result));
    assert.equal(result.opened, result.closed);
    assert.equal(result.live, 0);
    assert.ok(result.pdfBytes > 0);
    if (name === 'wide') assert.equal(result.pages, 58);
    if (sizes.length === 1) assert.equal(result.opened, 1);
    assert.ok(result.peakBitmapBytes <= Math.max(...sizes.map(([w, h]) => w * h * 4)));
  }
} finally { await close(); }
