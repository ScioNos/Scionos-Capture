const test = require('node:test');
const assert = require('node:assert/strict');
const layout = require('../ocr-layout.js');
require('../ocr-local.js');
const ocr = globalThis.ScionosLocalOcr;

const page = { page: 1, sourceX: 0, sourceY: 0, xMm: 10, yMm: 20, sourceWidth: 800, sourceHeight: 400, widthMm: 100, heightMm: 50 };
const images = [{ imageX: 0, imageY: 0, imageWidth: 800, imageHeight: 400 }];
const noSlice = () => { throw new Error('slice must not run'); };

test('OCR input guard rejects invalid language and oversized page before opening a worker', async () => {
  let opened = 0;
  const open = () => { opened++; return {}; };
  await assert.rejects(ocr.recognize({ lang: 'ell', pages: [page], images, open, slice: noSlice }), e => e.code === 'PDF_OCR');
  for (const [w, h] of [[2500, 2500], [12001, 1], [1, 12001]]) {
    await assert.rejects(ocr.recognize({ lang: 'fra', pages: [{ ...page, sourceWidth: w, sourceHeight: h }], images, open, slice: noSlice }), e => e.code === 'PDF_OCR_LIMIT');
  }
  assert.equal(opened, 0);
});

test('OCR layer uses final page coordinates and excludes words outside image pixels or in gaps', async () => {
  const words = [
    { text: 'monde', x: 200, y: 10, w: 80, h: 30, confidence: 90 },
    { text: 'Bonjour', x: 10, y: 10, w: 80, h: 30, confidence: 90 },
    { text: 'bord', x: 770, y: 10, w: 40, h: 30, confidence: 90 },
    { text: 'vide', x: 100, y: 410, w: 20, h: 20, confidence: 90 }
  ];
  const fake = { send: async message => message.cmd === 'init' ? { wasm: 1 } : { words, wasm: 1 }, close() { this.closed = true; } };
  const result = await ocr.recognize({ lang: 'fra', pages: [page], images, open: () => fake,
    slice: async () => ({ blob: new Blob(['png'], { type: 'image/png' }), width: 800, height: 400 }), check() {} });
  assert.equal(fake.closed, true);
  assert.equal(result.length, 1); assert.deepEqual(result[0].words, [
    { text: 'Bonjour', x: 11.25, y: 21.25, width: 10, height: 3.75 },
    { text: 'monde', x: 35, y: 21.25, width: 10, height: 3.75 }
  ]);
});

test('OCR accepts words up to the worker limit and drops longer tokens consistently', async () => {
  const makeFake = text => ({ send: async () => ({ words: [{ text, x: 10, y: 10, w: 80, h: 30, confidence: 90 }], wasm: 1 }), close() {} });
  const run = async text => {
    const [result] = await ocr.recognize({ lang: 'fra', pages: [page], images, open: () => makeFake(text),
      slice: async () => ({ width: 800, height: 400 }), check() {} });
    return result.words.map(word => word.text);
  };
  assert.deepEqual(await run('a'.repeat(512)), ['a'.repeat(512)]);
  assert.deepEqual(await run('a'.repeat(513)), []);
});

test('un mot entre les images ou à cheval sur leur bord ne crée pas une colonne parasite', async () => {
  const regions = [
    { imageX: 0, imageY: 0, imageWidth: 200, imageHeight: 400 },
    { imageX: 400, imageY: 0, imageWidth: 400, imageHeight: 400 }
  ];
  const box = (text, x, y) => ({ text, x, y, w: 40, h: 10, confidence: 90 });
  const words = [
    box('A1', 10, 10), box('hors', 245, 10), box('B1', 500, 10),
    box('A2', 10, 30), box('bord', 270, 30), box('B2', 500, 30)
  ];
  const fake = { send: async () => ({ words, wasm: 1 }), close() {} };
  const [result] = await ocr.recognize({ lang: 'fra', pages: [{ ...page, sourceX: 100, sourceWidth: 700 }],
    images: regions, open: () => fake, slice: async () => ({ width: 700, height: 400 }), check() {} });
  assert.deepEqual(result.words.map(word => word.text), ['A1', 'A2', 'B1', 'B2']);
});

test('Layout rejects malformed boxes and preserves words, positions and confidence', () => {
  const words = [{ text: 'ok', x: 2, y: 3, w: 4, h: 5, confidence: 91 }, { text: 'hors', x: 99, y: 3, w: 4, h: 5, confidence: 50 }];
  const result = layout.order(words, 100, 100);
  assert.deepEqual(result, [words[0]]); assert.equal(words[0].x, 2);
});
