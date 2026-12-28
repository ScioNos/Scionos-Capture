// See ocr-src/BUILD.md for the offline input layout and pinned versions.
// From repository root: node scripts/build-ocr.mjs [--check] (no benchmark or download).
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import path from 'node:path';
import { OCR_HASHES } from './validate-package.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dest = path.join(root, 'vendor/ocr/');
const external = process.env.SCIONOS_OCR_INPUT;
const inputs = path.resolve(root, external || 'scripts/ocr-src');
const modules = path.join(inputs, 'node_modules/');
const models = external ? path.join(inputs, 'models') : dest;
const { build } = await import(pathToFileURL(modules + 'esbuild/lib/main.js'));
const check = process.argv.includes('--check');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const text = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

// Patch only the locked dispatcher. Never accept a model name as a download request.
function localDispatcher(path) {
  const source = text(path);
  const start = source.indexOf("if (typeof _lang === 'string') {");
  const end = source.indexOf('progress += 0.5 / langsArr.length;', start);
  if (start < 0 || end < 0 || !source.includes('    Core({')) throw Error('Review Tesseract dispatcher');
  return (source.slice(0, start) + "data = _lang.data;\n    }\n" + source.slice(end))
    .replace("require('regenerator-runtime/runtime');", '')
    .replace("const isURL = require('is-url');", '')
    .replace('    Core({', '    return Core({'); // propagate async failures to dispatchHandlers
}

const result = await build({
  absWorkingDir: root, entryPoints: ['scripts/ocr-src/worker.mjs'],
  alias: { 'tesseract.js': path.join(modules, 'tesseract.js') },
  write: false, bundle: true, platform: 'browser', format: 'iife', target: 'chrome145',
  banner: { js: '/*! Tesseract.js 7.0.0 dispatcher (Apache-2.0), modified by Scionos Capture: bundled/minified, local bytes only, no URL loader or generator polyfill, forward core initialization errors. */' },
  minify: true, legalComments: 'inline', define: { global: 'self' },
  plugins: [{ name: 'offline-only', setup(api) {
    api.onLoad({ filter: /worker-script[\\/]index\.js$/ }, args => ({ contents: localDispatcher(args.path) }));
  } }]
});
const worker = result.outputFiles[0].text;
if (/https?:\/\/|cdn\.jsdelivr|import\.meta|new Function\(/.test(worker)) throw Error('Unexpected non-static worker code');

const notices = [
  'Scionos Capture - offline OCR redistribution notices',
  'Tesseract.js 7.0.0 (https://github.com/naptha/tesseract.js) - Apache-2.0.',
  'Worker dispatcher modified by Scionos Capture: bundled/minified, local bytes only,',
  'no CDN, URL loader or generator polyfill; forward core initialization errors.',
  'Tesseract.js-core 7.0.0 (https://github.com/naptha/tesseract.js-core) - Apache-2.0.',
  'Unmodified SIMD LSTM loader and WebAssembly binary (Tesseract OCR).',
  'tessdata_fast 4.1.0 (https://github.com/tesseract-ocr/tessdata_fast/tree/4.1.0)',
  'Unmodified fra, eng, deu and spa traineddata - Apache-2.0.',
  text(external ? path.join(models, 'LICENSE') : path.join(inputs, 'tessdata-LICENSE.txt')),
  'bmp-js 0.1.0 (https://github.com/shaozilee/bmp-js) - MIT (bundled by setImage).',
  text(modules + 'bmp-js/LICENSE')
].join('\n\n');
const core = modules + 'tesseract.js-core/tesseract-core-simd-lstm';
const assets = { 'worker.js': Buffer.from(worker), 'core.js': fs.readFileSync(core + '.js'),
  'core.wasm': fs.readFileSync(core + '.wasm'), 'THIRD-PARTY-NOTICES.txt': Buffer.from(notices) };
const pinned = external ? JSON.parse(text(path.join(models, 'SHA256.json'))) : null;
for (const lang of ['fra', 'eng', 'deu', 'spa']) {
  const file = `${lang}.traineddata`;
  const bytes = fs.readFileSync(path.join(models, file));
  const expected = OCR_HASHES[`vendor/ocr/${file}`];
  if (digest(bytes) !== expected || (pinned && pinned[lang] !== expected)) throw Error(`Model digest mismatch: ${file}`);
  if (external) assets[file] = bytes; // Shipped models are read-only inputs by default.
}
if (!check) fs.mkdirSync(dest, { recursive: true });
for (const [file, bytes] of Object.entries(assets)) {
  if (!check) fs.writeFileSync(dest + file, bytes);
  else if (!fs.readFileSync(dest + file).equals(bytes)) throw Error(`Outdated OCR asset: ${file}`);
  console.log(`${digest(bytes)}  vendor/ocr/${file}`);
}
