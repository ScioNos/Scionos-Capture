const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');

// Require the composition exporter and its two dependencies on the global scope it expects.
globalThis.ScionosCaptureUtils = require('../capture-utils.js');
globalThis.ScionosCompositionUtils = require('../composition-utils.js');
const exporter = require('../composition-export.js');

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0); out.write(type, 4, 'ascii'); data.copy(out, 8);
  out.writeUInt32BE(globalThis.ScionosCompositionUtils.crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function pngWithText(text = 'SECRET_PNG_METADATA') {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(1, 0); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr),
    chunk('tEXt', Buffer.from('Comment\0' + text)),
    chunk('IDAT', zlib.deflateSync(Buffer.from([0, 255, 0, 0, 255]))),
    chunk('IEND', Buffer.alloc(0))
  ]);
}
function installFileReader() {
  globalThis.FileReader = class {
    readAsDataURL(blob) {
      blob.arrayBuffer().then(buffer => {
        this.result = 'data:' + blob.type + ';base64,' + Buffer.from(buffer).toString('base64');
        this.onload?.();
      }, error => this.onerror?.(error));
    }
  };
}
function snapshot(png, url = 'https://example.com/?secret=1') {
  return { title: 'T', settings: { direction: 'vertical', gap: 0, padding: 0, background: '#ffffff' },
    exportSettings: { sourcePolicy: 'sanitized' },
    items: [{ id: 'a', blob: new Blob([png], { type: 'image/png' }), width: 1, height: 1, annotations: [], textBlocks: [], title: 'A', caption: '', url, timestamp: 0 }] };
}

test('HTML and Markdown exports use metadata-free PNG bytes', async () => {
  installFileReader();
  const png = pngWithText();
  const cleaned = await globalThis.ScionosCompositionUtils.cleanPng(new Uint8Array(png));
  assert.equal(Buffer.from(cleaned.bytes).includes(Buffer.from('tEXt')), false);
  const html = await (await exporter.html(snapshot(png), 'fr')).text();
  assert.equal(html.includes('SECRET_PNG_METADATA'), false);
  assert.equal(html.includes('tEXt'), false);
  const zip = await exporter.markdown(snapshot(png));
  const entries = globalThis.ScionosCompositionUtils.decodeZip(new Uint8Array(await zip.arrayBuffer()));
  const image = Buffer.from(entries.find(entry => entry.name === 'images/capture-001.png').data);
  assert.equal(image.includes(Buffer.from('SECRET_PNG_METADATA')), false);
  assert.equal(image.includes(Buffer.from('tEXt')), false);
  assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
});

test('HTML limit counts the cleaned image bytes actually exported', async () => {
  installFileReader();
  const html = await (await exporter.html(snapshot(pngWithText('X'.repeat(256))), 'fr')).text();
  assert.ok(html.startsWith('<!doctype html>'));
  assert.equal(html.includes('SECRET_PNG_METADATA'), false);
});
