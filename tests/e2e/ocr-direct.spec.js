const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');
const { openPdfExtension } = require('./pdf-fixture');

// Observe the real packaged workers, without replacing their replies or bypassing CSP.
const test = base.extend({
  editor: async ({ browserName }, use) => {
    expect(browserName).toBe('chromium');
    const { context, url, close } = await openPdfExtension();
    try {
      const issues = [];
      context.on('request', r => { if (/^(https?|wss?):/i.test(r.url())) issues.push(r.url()); });
      const page = await context.newPage();
      page.on('pageerror', e => issues.push(e.message));
      page.on('websocket', socket => issues.push(socket.url()));
      await page.addInitScript(() => {
        globalThis.addEventListener('securitypolicyviolation', e => { throw new Error(e.violatedDirective); });
        globalThis.jobs = [];
        globalThis.Worker = class extends globalThis.Worker {
          constructor(url, options) {
            super(url, options);
            this.job = { path: new URL(url, document.baseURI).pathname, closed: false, calls: [] };
            globalThis.jobs.push(this.job);
          }
          postMessage(message, ...rest) {
            super.postMessage(message, ...rest);
            if (this.job.path !== '/vendor/ocr/worker.js') return;
            const { cmd, lang, blob, width, height } = message;
            this.job.calls.push({ cmd, lang, width, height, image: blob instanceof Blob });
            if (cmd === 'run' && globalThis.cancelRecognition) {
              globalThis.cancelRecognition = false;
              globalThis.queueMicrotask(() => document.querySelector('#export-cancel').click());
            }
          }
          terminate() { super.terminate(); this.job.closed = true; }
        };
      });
      await page.goto(url);
      await expect(page.locator('#empty-state')).toBeVisible();
      await use(page);
      await expect.poll(() => page.evaluate(() => globalThis.jobs.filter(j => !j.closed))).toEqual([]);
      expect(issues).toEqual([]);
    } finally { await close(); }
  }
});
test.describe.configure({ timeout: 120000 });

async function ocrJobs(page) {
  return page.evaluate(() => globalThis.jobs.filter(j => j.path === '/vendor/ocr/worker.js'));
}

// Neither project titles nor DOM text blocks supply the words under test.
async function source(page, legacy = false) {
  const id = randomUUID();
  const bytes = await page.evaluate(async ({ id, legacy }) => {
    const canvas = document.createElement('canvas');
    const width = canvas.width = 800, height = canvas.height = legacy ? 1850 : 480;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#111'; ctx.font = 'bold 48px Arial';
    if (legacy) {
      ctx.fillText('SCIONOS CAPTURE', 72, 110);
      ctx.font = '40px Arial';
      ctx.fillText('Recherche de documents', 72, 198);
      ctx.fillText('Lecture locale', 72, 268);
      ctx.font = 'bold 48px Arial';
      ctx.fillText('ARCHIVES', 216, 1560);
      ctx.font = '40px Arial'; ctx.fillText('Rapport annuel', 216, 1640);
    } else {
      ctx.fillText('PRIVATE', 100, 75);
      ctx.fillText('SECRET', 100, 235);
      ctx.fillText('PUBLIC', 100, 395);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    if (legacy) {
      const project = { schemaVersion: 1, title: '',
        settings: { title: '', padding: 0, gap: 0, numbered: false, direction: 'vertical', background: '#ffffff' },
        exportSettings: { scale: 100, header: false, footer: false, marginsMm: 12 },
        items: [{ id, path: 'images/001.png', width, height, title: '', caption: '', url: '', timestamp: null }] };
      return [...globalThis.ScionosCompositionUtils.encodeZip([
        { name: 'manifest.json', data: new globalThis.TextEncoder().encode(JSON.stringify(project)) },
        { name: 'images/001.png', data: new Uint8Array(await blob.arrayBuffer()) }
      ])];
    }
    const createdAt = Date.now();
    await CaptureStore.putCapture({ id, blob, width, height, scale: 1, createdAt, expiresAt: createdAt + 300000,
      timestamp: new Date(createdAt).toISOString(), title: 'Document', url: 'https://example.org/?key=URL_MARK',
      textCoordinateSpace: 'bitmap', textBlocks: [{ text: 'DOM_MARK', x: 100, y: 190, width: 210, height: 60 }] });
  }, { id, legacy });
  if (legacy) {
    await page.locator('#project-file').setInputFiles({ name: 'v1.scionos', mimeType: 'application/x-scionos-project', buffer: Buffer.from(bytes) });
  } else {
    const url = new URL(page.url()); url.searchParams.set('capture', id); await page.goto(url.href);
  }
  await expect(page.locator('#main-canvas')).toHaveAttribute('width', '800');
  if (!legacy) {
    await page.locator('#composition-padding').fill('0');
    await page.locator('#composition-numbered').uncheck();
    for (const field of ['composition-title', 'item-title', 'item-caption']) await page.locator('#' + field).fill('');
    await page.locator('#source-policy').selectOption('none');
  }
}

async function pdf(page) {
  const pending = page.waitForEvent('download', { timeout: 90000 });
  await page.locator('#pdf-download').click();
  await expect(page.locator('#pdf-download')).toBeEnabled({ timeout: 90000 });
  if (await page.locator('#export-dialog').isVisible()) {
    pending.catch(() => {});
    throw new Error(await page.locator('#export-status').textContent());
  }
  const file = await pending;
  await expect(page.locator('#export-dialog')).toBeHidden();
  const bytes = await fs.readFile(await file.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, stopAtErrors: true });
  const pages = [];
  try {
    const doc = await task.promise;
    const { info, metadata } = await doc.getMetadata();
    for (let n = 1; n <= doc.numPages; n++) {
      const sheet = await doc.getPage(n), viewport = sheet.getViewport({ scale: 1 });
      const items = (await sheet.getTextContent()).items.filter(i => i.str?.trim());
      const target = doc.canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height));
      try {
        await sheet.render({ canvasContext: target.context, viewport }).promise;
        const { width, height } = target.canvas;
        const pixels = Buffer.from(target.context.getImageData(0, 0, width, height).data);
        pages.push({ pixels, width, items, height: viewport.height, text: items.map(i => i.str).join(' ').trim(),
          annotations: await sheet.getAnnotations() });
      } finally { doc.canvasFactory.destroy(target); }
    }
    return { pages, bytes, metadata: JSON.stringify([info, metadata?.getAll()]) };
  } finally { await task.destroy(); }
}

async function settings(page) {
  await page.locator('#btn-pdf').click();
  await page.locator('#pdf-header').uncheck(); await page.locator('#pdf-footer').uncheck();
  await page.locator('#pdf-margin').fill('16');
  await page.locator('#pdf-fit').uncheck(); await page.locator('#pdf-scale').fill('75');
}

function checkBox(sheet, word, x, baseline) {
  const item = sheet.items.find(i => i.str.toUpperCase().includes(word));
  expect(item, sheet.text).toBeTruthy();
  const margin = 16 * 72 / 25.4, scale = 0.75 * 0.75;
  const left = item.transform[4], bottom = sheet.height - item.transform[5];
  expect(Math.abs(left - (margin + x * scale))).toBeLessThan(6);
  expect(Math.abs(bottom - (margin + baseline * scale))).toBeLessThan(9);
  expect(item.height).toBeGreaterThan(10); expect(item.height).toBeLessThan(36);
  expect(item.width).toBeGreaterThan(65); expect(left + item.width).toBeLessThan(sheet.width - margin + 1);
}

test('v1 bitmap: French OCR is searchable, paginated, aligned and pixel-identical to standard PDF', async ({ editor }) => {
  await source(editor, true); await settings(editor);
  await expect(editor.locator('#pdf-ocr')).not.toBeChecked();
  const standard = await pdf(editor);
  expect(standard.pages).toHaveLength(2);
  expect(standard.pages.map(p => p.text)).toEqual(['', '']);
  expect(await ocrJobs(editor)).toEqual([]);
  await settings(editor); await editor.locator('#pdf-ocr').check();
  const language = editor.locator('#pdf-ocr-lang');
  expect(await language.locator('option').evaluateAll(options => options.map(o => o.value).sort())).toEqual(['deu', 'eng', 'fra', 'spa']);
  await language.selectOption('fra');
  const result = await pdf(editor);
  expect(result.pages).toHaveLength(2);
  for (const [i, sheet] of result.pages.entries()) expect(sheet.pixels.equals(standard.pages[i].pixels)).toBe(true);
  const [first, second] = result.pages;
  expect(first.text).toMatch(/recherche\s+de\s+documents/i);
  expect(first.text).not.toMatch(/archives/i); expect(second.text).not.toMatch(/capture/i);
  checkBox(first, 'SCIONOS', 72, 110);
  checkBox(second, 'ARCHIVES', 216, 1560 - (297 - 32) * 96 / (25.4 * 0.75));
  const jobs = await ocrJobs(editor);
  expect(jobs).toHaveLength(1);
  expect(jobs[0].calls[0]).toMatchObject({ cmd: 'init', lang: 'fra' });
  const runs = jobs[0].calls.filter(c => c.cmd === 'run');
  expect(runs.length).toBeGreaterThan(0);
  for (const run of runs) { expect(run.image).toBe(true); expect(run.width).toBeGreaterThan(0); expect(run.height).toBeGreaterThan(0); }
  if (process.env.SCIONOS_OCR_DEMO === '1') {
    const folder = path.resolve(__dirname, '../../qualification/1.6.0/phase-b');
    await fs.mkdir(folder, { recursive: true }); await fs.writeFile(path.join(folder, 'demo.pdf'), result.bytes);
  }
});

test('image-only mode never starts OCR and exports no text or links', async ({ editor }) => {
  await source(editor, true); await settings(editor);
  await editor.locator('#pdf-image-only').check();
  const result = await pdf(editor);
  expect(await ocrJobs(editor)).toEqual([]);
  for (const sheet of result.pages) { expect(sheet.items).toEqual([]); expect(sheet.annotations).toEqual([]); }
});

async function rect(page, x, y, width, height) {
  for (const [key, v] of Object.entries({ x, y, width, height })) await page.locator('#geometry-' + key).fill(String(v));
  await page.locator('#geometry-apply').click();
}

for (const full of [false, true]) {
  test(full ? 'opaque full mask leaves no searchable words' : 'crop and opaque mask exclude private pixels and DOM text from OCR', async ({ editor }) => {
    await source(editor);
    await editor.locator('#tool-censor').click();
    await editor.locator('#censor-type').selectOption('color'); await editor.locator('#censor-shape').selectOption('rect');
    await editor.locator('#censor-color').evaluate(input => {
      input.value = '#000000'; input.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
    });
    if (full) await rect(editor, 0, 0, 800, 480);
    else await rect(editor, 60, 150, 340, 130);
    await expect(editor.locator('#btn-undo')).toBeEnabled();
    if (!full) {
      await editor.locator('#tool-crop').click(); await rect(editor, 20, 110, 740, 360);
      await expect(editor.locator('#main-canvas')).toHaveAttribute('width', '740');
    }
    await settings(editor); await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption('eng');
    const result = await pdf(editor);
    expect(result.pages).toHaveLength(1);
    const [sheet] = result.pages;
    expect([result.metadata, sheet.text, result.bytes.toString('latin1')].join('').replace(/\s+/g, '')).not.toMatch(/PRIVATE|SECRET|DOM_MARK|URL_MARK/i);
    expect(sheet.annotations).toEqual([]);
    if (full) expect(sheet.items).toEqual([]);
    else {
      expect(sheet.text).toMatch(/PUBLIC/i);
      expect((await ocrJobs(editor))[0].calls[0]).toMatchObject({ cmd: 'init', lang: 'eng' });
    }
    const start = 4 * (sheet.width * 105 + 130);
    expect([...sheet.pixels.subarray(start, start + 4)]).toEqual([0, 0, 0, 255]);
  });
}

test('cancelling during a real recognition run releases workers and allows a fresh export', async ({ editor }) => {
  await source(editor, true); await settings(editor);
  const files = []; editor.on('download', file => files.push(file.suggestedFilename()));
  await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption('deu');
  await editor.evaluate(() => { globalThis.cancelRecognition = true; });
  await editor.locator('#pdf-download').click();
  await expect(editor.locator('#export-dialog')).toBeHidden({ timeout: 60000 });
  const [job] = await ocrJobs(editor);
  expect(job.calls[0]).toMatchObject({ cmd: 'init', lang: 'deu' });
  expect(job.calls.some(c => c.cmd === 'run')).toBe(true);
  await expect.poll(() => editor.evaluate(() => globalThis.jobs.every(j => j.closed))).toBe(true);
  expect(files).toEqual([]);
  await settings(editor); await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption('spa');
  const result = await pdf(editor);
  expect(result.pages[1].text).toMatch(/ARCHIVES/i);
  expect((await ocrJobs(editor))[1].calls[0]).toMatchObject({ cmd: 'init', lang: 'spa' });
  expect(files).toHaveLength(1);
});

// Each model must recognize its language from final pixels and fit the same page.
for (const [lang, sample, word] of [['fra', 'Le train arrive à Lausanne.', 'Lausanne'],
  ['eng', 'The train arrives in London.', 'London'], ['deu', 'Der Zug kommt in Berlin an.', 'Berlin'],
  ['spa', 'El tren llega a Madrid.', 'Madrid']]) {
  test('OCR ' + lang + ' inserts Unicode words from the downloaded PDF only', async ({ editor }) => {
    const id = randomUUID();
    await editor.evaluate(async ({ id, sample }) => {
      const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 240;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 800, 240);
      ctx.fillStyle = '#111'; ctx.font = '48px Arial'; ctx.fillText(sample, 64, 140);
      const blob = await new Promise(resolve => canvas.toBlob(resolve));
      await CaptureStore.putCapture({ id, blob, width: 800, height: 240, scale: 1, createdAt: Date.now(),
        expiresAt: Date.now() + 300000, timestamp: new Date().toISOString(), title: 'Language', url: '',
        textCoordinateSpace: 'bitmap', textBlocks: [{ text: 'DOM_LANGUAGE_MARK', x: 64, y: 100, width: 400, height: 60 }] });
    }, { id, sample });
    const target = new URL(editor.url()); target.searchParams.set('capture', id); await editor.goto(target.href);
    await editor.locator('#composition-padding').fill('0');
    for (const field of ['composition-title', 'item-title', 'item-caption']) await editor.locator('#' + field).fill('');
    await settings(editor); await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption(lang);
    const result = await pdf(editor);
    const [sheet] = result.pages;
    expect(sheet.text).toContain(word); expect(sheet.text).not.toMatch(/DOM_LANGUAGE_MARK/);
    expect((await ocrJobs(editor))[0].calls[0]).toMatchObject({ cmd: 'init', lang });
  });
}


test('OCR is transient: project saves neither results nor the enabled state', async ({ editor }) => {
  await source(editor, true); await settings(editor);
  await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption('fra');
  await pdf(editor);
  await expect(editor.locator('#pdf-ocr')).toBeChecked();
  const pending = editor.waitForEvent('download'); await editor.locator('#btn-save-project').click();
  const file = await pending; const bytes = await fs.readFile(await file.path());
  const manifest = await editor.evaluate(array => JSON.parse(new globalThis.TextDecoder().decode(
    globalThis.ScionosCompositionUtils.decodeZip(new Uint8Array(array)).find(entry => entry.name === 'manifest.json').data)), [...bytes]);
  expect(JSON.stringify(manifest)).not.toMatch(/words|ocr|SCIONOS|ARCHIVES|textBlocks/i);
  const reopened = new URL(editor.url()); reopened.search = ''; await editor.goto(reopened.href);
  await editor.locator('#project-file').setInputFiles({ name: 'saved.scionos', mimeType: 'application/x-scionos-project', buffer: bytes });
  await expect(editor.locator('#main-canvas')).toBeVisible();
  await editor.locator('#btn-pdf').click();
});


test('le PDF signale une couche OCR vide quand la police écarte tous les mots proposés', async ({ editor }) => {
  await source(editor);
  await settings(editor);
  await editor.locator('#pdf-ocr').check();
  await editor.evaluate(() => {
    // Fournir un mot sans glyphe dans Noto Sans, mais laisser le vrai worker écrire le PDF.
    globalThis.ScionosLocalOcr = {
      async recognize({ pages, slice }) {
        const { blob } = await slice(pages[0]);
        return [{ blob, words: [{ text: '你好', x: 24, y: 24, width: 15, height: 8 }] }];
      }
    };
  });
  const [result] = await Promise.all([
    pdf(editor),
    expect(editor.locator('#toast')).toContainText(/Aucun texte|No text|kein Text|ningún texto/)
  ]);
  expect(result.pages).toHaveLength(1);
  expect(result.pages[0].text).toBe('');
});

test('an OCR pass with no recognized word warns but still publishes the image PDF', async ({ editor }) => {
  const id = randomUUID();
  await editor.evaluate(async id => {
    const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 200;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 200);
    // A uniform final bitmap carries no text-like stroke at all.
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    await CaptureStore.putCapture({ id, blob, width: 640, height: 200, scale: 1, createdAt: Date.now(),
      expiresAt: Date.now() + 300000, timestamp: new Date().toISOString(), title: '', url: '', textBlocks: [] });
  }, id);
  const url = new URL(editor.url()); url.searchParams.set('capture', id); await editor.goto(url.href);
  await editor.locator('#composition-padding').fill('0');
  for (const field of ['composition-title', 'item-title', 'item-caption']) await editor.locator('#' + field).fill('');
  await settings(editor); await editor.locator('#pdf-ocr').check(); await editor.locator('#pdf-ocr-lang').selectOption('eng');
  const downloads = []; editor.on('download', file => downloads.push(file.suggestedFilename()));
 await editor.locator('#pdf-download').click();
  await expect(editor.locator('#toast')).toContainText(/Aucun texte|No text|kein Text|ningún texto/, { timeout: 120000 });
 await expect(editor.locator('#pdf-download')).toBeEnabled();
  await expect(editor.locator('#export-dialog')).toBeHidden();
  expect(downloads).toHaveLength(1);
  await expect.poll(() => editor.evaluate(() => globalThis.jobs.every(j => j.closed))).toBe(true);
});
