/* global self, importScripts, fetch, Blob, WebAssembly */
import dispatcher from 'tesseract.js/src/worker-script/index.js';
import { confidentTokens } from './confidence.mjs';

let memory, ready = false, busy = false;
class OcrError extends Error {}

function guard() {
  const bytes = memory?.buffer.byteLength;
  if (!bytes || bytes > 256 * 1024 * 1024) throw new OcrError('WASM_BUDGET');
  return bytes;
}

async function read(path) {
  const response = await fetch(path, { cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw new OcrError('ASSET_ERROR');
  return new Uint8Array(await response.arrayBuffer());
}

function job(action, payload) {
  return new Promise((resolve, reject) => {
    dispatcher.dispatchHandlers({ action, payload, workerId: 'local', jobId: action }, reply => {
      if (reply.status === 'resolve') resolve(reply.data);
      if (reply.status === 'reject') reject(new OcrError('ENGINE_ERROR'));
    });
  });
}

async function init(code) {
  if (!['fra', 'eng', 'spa', 'deu'].includes(code)) throw new OcrError('BAD_LANGUAGE');
  importScripts('core.js');
  const wasmBinary = await read('core.wasm');
  dispatcher.setAdapter({ getCore: async () => options => self.TesseractCore({ ...options, wasmBinary }) });
  // The SIMD build exports its growing memory on the instance, not on Module.
  const instantiate = WebAssembly.instantiate;
  try {
    WebAssembly.instantiate = async (...args) => {
      const result = await instantiate(...args);
      memory = Object.values((result.instance ?? result).exports).find(value => value instanceof WebAssembly.Memory);
      return result;
    };
    await job('load', { options: { lstmOnly: true } });
  } finally {
    WebAssembly.instantiate = instantiate;
  }
  guard();
  const data = await read(`${code}.traineddata`);
  await job('loadLanguage', { langs: [{ code, data }], options: { gzip: false, cacheMethod: 'none', lstmOnly: true } });
  await job('initialize', { langs: code, oem: 1, config: { tessedit_pageseg_mode: 6 } });
  const wasm = guard();
  ready = true;
  return { wasm };
}

async function run({ blob, width, height }) {
  guard();
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      width > 12_000 || height > 12_000 || width * height > 6_000_000) {
    throw new OcrError('PIXEL_BUDGET');
  }
  if (!(blob instanceof Blob) || blob.type !== 'image/png' || blob.size < 33 || blob.size > 32 * 1024 * 1024) {
    throw new OcrError('BAD_PNG');
  }
  const image = new Uint8Array(await blob.arrayBuffer());
  const header = new DataView(image.buffer);
  if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(8) !== 13 || header.getUint32(12) !== 0x49484452 ||
      header.getUint32(16) !== width || header.getUint32(20) !== height) {
    throw new OcrError('BAD_PNG');
  }
  const { blocks } = await job('recognize', { image, options: { tessedit_pageseg_mode: '6' }, output: { blocks: true, text: true } });
  const wasm = guard();
  const words = [];
  // Keep any low-confidence token (word or punctuation) only when its Tesseract
  // line contains a confident token. This preserves 'El', 'σταθμό' or ':' beside
  // clear words while dropping isolated noise. Single-word reliable text passes.
  for (const block of blocks ?? []) for (const paragraph of block.paragraphs) {
    for (const line of paragraph.lines) {
      for (const { text, bbox, confidence } of confidentTokens(line.words)) {
        const { x0: x, y0: y, x1, y1 } = bbox;
        if (!text || ![x, y, x1, y1].every(Number.isInteger) ||
            x < 0 || y < 0 || x1 > width || y1 > height || x1 <= x || y1 <= y) continue;
        if (words.length >= 10_000 || text.length > 512) throw new OcrError('WORD_BUDGET');
        words.push({ text, x, y, w: x1 - x, h: y1 - y, confidence });
      }
    }
  }
  return { words, wasm };
}

self.onmessage = async ({ data }) => {
  if (busy) return self.postMessage({ error: 'BUSY' });
  busy = true;
  try {
    if (data?.cmd === 'init' && !ready) self.postMessage(await init(data.lang));
    else if (data?.cmd === 'run' && ready) self.postMessage(await run(data));
    else throw new OcrError('BAD_STATE');
  } catch (error) {
    self.postMessage({ error: error instanceof OcrError ? error.message : 'ENGINE_ERROR' });
  } finally {
    busy = false;
  }
};
