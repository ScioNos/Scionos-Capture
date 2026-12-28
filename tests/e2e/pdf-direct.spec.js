const fs = require('node:fs/promises');
const { openPdfExtension } = require('./pdf-fixture');
const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');

// Exercise the shipped extension offline. Parse the actual download, never page.pdf().
const test = base.extend({
  editor: async ({ browserName }, use) => {
    expect(browserName).toBe('chromium');
    const { context, url, close } = await openPdfExtension();
    try {
      const external = [], errors = [];
      context.on('request', request => { if (/^https?:/i.test(request.url())) external.push(request.url()); });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        globalThis.print = () => { globalThis.didPrint = true; };
        globalThis.addEventListener('securitypolicyviolation', e => { throw new Error(`PDF CSP: ${e.violatedDirective}`); });
      });
      await page.goto(url);
      await expect(page.locator('#empty-state')).toBeVisible();
      await use(page);
      expect(await page.evaluate(() => Boolean(globalThis.didPrint))).toBe(false);
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    } finally { await close(); }
  }
});

async function capture(page, width = 640, height = 240) {
  const id = randomUUID();
  await page.evaluate(async ({ id, width, height }) => {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f00'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00f'; ctx.fillRect(0, height - 40, width, 40);
    ctx.fillStyle = '#0f0'; ctx.fillRect(0, 0, 60, height);
    // The mask test covers this whole 100 × 80 marker, then crops the green edge.
    ctx.fillStyle = '#ff00ff'; ctx.fillRect(170, 90, 80, 60);
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.fillText('MASKED_42', 173, 120);
    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    const createdAt = Date.now();
    await CaptureStore.putCapture({ id, blob, width, height, scale: 1, createdAt,
      expiresAt: createdAt + 300000, timestamp: new Date(createdAt).toISOString(),
      textCoordinateSpace: 'bitmap', textBlocks: [{ text: 'MASKED_42', x: 170, y: 90, width: 80, height: 60 }],
      title: 'Original capture', url: 'https://alice:AUTH_MARK@example.org/report?key=QUERY_MARK#HASH_MARK' });
  }, { id, width, height });
  const url = new URL(page.url()); url.searchParams.set('capture', id);
  await page.goto(url.href);
  await expect(page.locator('#main-canvas')).toHaveAttribute('width', String(width));
  await page.locator('#composition-padding').fill('0');
  await page.locator('#composition-title').fill('Résumé Αθήνα Мир');
  await page.locator('#item-title').fill('Εικόνα Москва');
  await page.locator('#item-caption').fill('Λεζάντα Подпись');
}

async function download(page, selector) {
  const pending = page.waitForEvent('download');
  await page.locator(selector).click();
  const file = await pending;
  return { name: file.suggestedFilename(), buffer: await fs.readFile(await file.path()) };
}

async function inspectPdf(page, check) {
  const { name, buffer } = await download(page, '#pdf-download');
  await expect(page.locator('#export-dialog')).toBeHidden();
  expect(name).toMatch(/\.pdf$/i);
  expect(buffer.subarray(0, 5).toString()).toBe('%PDF-');
  expect(buffer.toString('latin1')).not.toContain('AUTH_MARK');
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: new Uint8Array(buffer), isEvalSupported: false, stopAtErrors: true });
  try {
    const pdf = await task.promise;
    const { info, metadata } = await pdf.getMetadata();
    expect(info.Author).toBeUndefined(); expect(info.Subject).toBeUndefined(); expect(info.Keywords).toBeUndefined();
    expect(JSON.stringify([info, metadata?.getAll()])).not.toMatch(/example\.org|AUTH_MARK|QUERY_MARK|HASH_MARK|Εικόνα|Λεζάντα/);
    for (let n = 1; n <= pdf.numPages; n++) {
      const sheet = await pdf.getPage(n);
      expect(await textOf(sheet)).not.toContain('MASKED_42');
    }
    await check(pdf, info);
  } finally { await task.destroy(); }
}

async function textOf(sheet) {
  return (await sheet.getTextContent()).items.map(item => item.str).join('').replace(/\s+/gu, '');
}

// Render with PDF.js's own Node canvas factory, including clipping and placement.
async function pixels(pdf, sheet, check) {
  const viewport = sheet.getViewport({ scale: 1 });
  const target = pdf.canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height));
  try {
    await sheet.render({ canvasContext: target.context, viewport }).promise;
    const { width, height } = target.canvas;
    const { data } = target.context.getImageData(0, 0, width, height);
    check((x, y) => {
      const start = 4 * (Math.floor(y) * width + Math.floor(x));
      return [...data.slice(start, start + 3)];
    });
  } finally { pdf.canvasFactory.destroy(target); }
}

for (const [height, count] of [[7967, 6], [7968, 7]]) {
  test(`PDF direct A4 : 961 × ${height} px donnent ${count} pages`, async ({ editor }) => {
    await capture(editor, 961, height);
    await editor.locator('#composition-numbered').uncheck();
    for (const field of ['composition-title', 'item-title', 'item-caption']) await editor.locator('#' + field).fill('');
    await editor.locator('#btn-pdf').click();
    await inspectPdf(editor, async pdf => {
      expect(pdf.numPages).toBe(count);
      expect(await textOf(await pdf.getPage(count))).toContain(`${count}/${count}`);
    });
  });
}

test('direct A4 PDF paginates the full bitmap and preserves authored Unicode and sanitized links', async ({ editor }) => {
  await capture(editor, 640, 2400);
  await editor.locator('#source-policy').selectOption('sanitized');
  await editor.locator('#btn-pdf').click();
  await inspectPdf(editor, async (pdf, info) => {
    expect(info.Title).toBe('Résumé Αθήνα Мир');
    expect(pdf.numPages).toBe(3);
    for (let n = 1; n <= pdf.numPages; n++) {
      const sheet = await pdf.getPage(n);
      const { width, height } = sheet.getViewport({ scale: 1 });
      expect(width).toBeCloseTo(210 * 72 / 25.4, 1); expect(height).toBeCloseTo(297 * 72 / 25.4, 1);
      const text = await textOf(sheet);
      expect(text).toContain('RésuméΑθήναМир'); expect(text).toContain(`${n}/3`);
      expect(text).toContain('https://example.org/report'); expect(text).not.toMatch(/alice|AUTH_MARK|QUERY_MARK|HASH_MARK/);
      if (n === 1) expect(text).toContain('ΕικόναМосква');
      if (n === 3) expect(text).toContain('ΛεζάνταПодпись');
      const links = await sheet.getAnnotations();
      expect(links.map(link => link.url)).toEqual(['https://example.org/report']);
      expect(links[0].rect[1]).toBeGreaterThan(height - 70);
      await pixels(pdf, sheet, rgb => {
        expect(rgb(15, 300)).toEqual([255, 255, 255]);
        expect(rgb(300, 300)).toEqual([255, 0, 0]);
        const column = Array.from({ length: 840 }, (_, y) => rgb(300, y));
        expect(column.some(([r, g, b]) => r < 10 && g < 10 && b > 245)).toBe(n === 3);
      });
    }
  });
});

test('direct PDF links require an enabled source band and an allowed policy', async ({ editor }) => {
  await capture(editor);
  for (const [policy, source, expected] of [['full', true, 'https://example.org/report?key=QUERY_MARK#HASH_MARK'],
    ['full', false, ''], ['none', true, '']]) {
    await editor.locator('#source-policy').selectOption(policy);
    await editor.locator('#btn-pdf').click();
    await editor.locator('#pdf-header-source').setChecked(source);
    await inspectPdf(editor, async pdf => {
      const sheet = await pdf.getPage(1), text = await textOf(sheet);
      expect((await sheet.getAnnotations()).map(link => link.url)).toEqual(expected ? [expected] : []);
      expect(text).not.toMatch(/alice|AUTH_MARK/);
      if (expected) expect(text).toContain(expected);
      else expect(text).not.toMatch(/example\.org|QUERY_MARK|HASH_MARK/);
    });
  }
});

test('image-only PDF retains visible bands and pixels without title, searchable text or annotations', async ({ editor }) => {
  await capture(editor);
  await editor.locator('#source-policy').selectOption('full');
  await editor.locator('#btn-pdf').click(); await editor.locator('#pdf-image-only').check();
  await inspectPdf(editor, async (pdf, info) => {
    expect(info.Title).toBeUndefined(); expect(pdf.numPages).toBe(1);
    const sheet = await pdf.getPage(1);
    expect((await sheet.getTextContent()).items).toEqual([]); expect(await sheet.getAnnotations()).toEqual([]);
    await pixels(pdf, sheet, rgb => {
      expect(rgb(300, 210)).toEqual([255, 0, 0]);
      const ink = top => Array.from({ length: 22 }, (_, i) => i + top).some(y => {
        for (let x = 34; x < 560; x++) if (rgb(x, y)[0] < 200) return true;
        return false;
      });
      expect(ink(34)).toBe(true); expect(ink(785)).toBe(true);
    });
  });
});

async function applyRect(page, x, y, width, height) {
  for (const [key, value] of Object.entries({ x, y, width, height })) await page.locator('#geometry-' + key).fill(String(value));
  await page.locator('#geometry-apply').click();
}

test('reopened project exports only cropped, masked pixels at 75% on landscape Letter', async ({ editor }) => {
  await capture(editor);
  await editor.locator('#tool-censor').click();
  await editor.locator('#censor-type').selectOption('color');
  await editor.locator('#censor-shape').selectOption('rect');
  await editor.locator('#censor-color').evaluate(input => {
    input.value = '#000000'; input.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
  });
  await applyRect(editor, 160, 80, 100, 80);
  await expect(editor.locator('#btn-undo')).toBeEnabled();
  await editor.locator('#tool-crop').click(); await applyRect(editor, 80, 30, 480, 160);
  await expect(editor.locator('#main-canvas')).toHaveAttribute('width', '480');
  await editor.locator('#btn-pdf').click();
  await editor.locator('#pdf-paper').selectOption('Letter');
  await editor.locator('#pdf-orientation').selectOption('landscape');
  await editor.locator('#pdf-fit').uncheck(); await editor.locator('#pdf-scale').fill('75');
  await editor.locator('#pdf-header').uncheck(); await editor.locator('#export-cancel').click();
  // Inspect the immediate export as well as the project after flattening.
  await editor.locator('#btn-pdf').click();
  await inspectPdf(editor, async pdf => {
    const sheet = await pdf.getPage(1);
    await pixels(pdf, sheet, rgb => {
      let nonBlack = 0;
      for (let x = 86; x < 174; x++) for (let y = 56; y < 124; y++) {
        if (rgb(34 + x * 0.5625, 34 + (78 + y) * 0.5625).some(c => c !== 0)) nonBlack++;
      }
      expect(nonBlack).toBe(0);
    });
  });
  const project = await download(editor, '#btn-save-project');
  expect(project.name).toMatch(/\.scionos$/);
  await editor.goto(new URL('/editor.html', editor.url()).href);
  await expect(editor.locator('#empty-state')).toBeVisible();
  await editor.locator('#project-file').setInputFiles({ ...project, mimeType: 'application/x-scionos-project' });
  await expect(editor.locator('#main-canvas')).toHaveAttribute('width', '480');
  await expect(editor.locator('#btn-undo')).toBeDisabled();
  await editor.locator('#btn-pdf').click();
  await inspectPdf(editor, async (pdf, info) => {
    expect(info.Title).toBe('Résumé Αθήνα Мир'); expect(pdf.numPages).toBe(1);
    const sheet = await pdf.getPage(1);
    expect(sheet.view).toEqual([0, 0, 792, 612]); expect(await sheet.getAnnotations()).toEqual([]);
    expect(await textOf(sheet)).toContain('ΛεζάνταПодпись');
    await pixels(pdf, sheet, rgb => {
      // 12 mm left margin, 46 + 32 px of headings, 0.75 pt/px at 75% scale.
      const point = (x, y) => rgb(34 + x * 0.5625, 34 + (78 + y) * 0.5625);
      expect(point(130, 90)).toEqual([0, 0, 0]);
      expect(point(10, 90)).toEqual([255, 0, 0]); expect(point(470, 150)).toEqual([255, 0, 0]);
      expect(point(490, 90)).toEqual([255, 255, 255]);
    });
  });
});

test('direct PDF worker failure is localized and leaves download and print available', async ({ editor }) => {
  await capture(editor);
  const downloads = []; editor.on('download', file => downloads.push(file.suggestedFilename()));
  await editor.evaluate(() => {
    globalThis.Worker = class extends globalThis.Worker {
      postMessage() { globalThis.queueMicrotask(() => this.onerror(new globalThis.Event('error'))); }
    };
  });
  for (const language of ['fr', 'en', 'de', 'es']) {
    await editor.evaluate(lang => globalThis.ScionosI18n.setLanguageMode(lang), language);
    await editor.locator('#btn-pdf').click();
    await expect(editor.locator('#pdf-ocr')).not.toBeChecked();
    await editor.locator('#pdf-download').click();
    const messages = require(`../../_locales/${language}/messages.json`);
    await expect(editor.locator('#export-status')).toContainText(messages.pdfCreateError.message);
    await expect(editor.locator('#pdf-download')).toBeEnabled();
    await expect(editor.locator('#export-confirm')).toHaveText(messages.pdfPrintFallback.message);
    await expect(editor.locator('#export-confirm')).toBeEnabled();
    await editor.locator('#export-cancel').click();
  }
  expect(downloads).toEqual([]);
});

test('cancelling a direct PDF releases controls and allows a fresh download', async ({ editor }) => {
  await capture(editor);
  const downloads = []; editor.on('download', file => downloads.push(file.suggestedFilename()));
  await editor.locator('#btn-pdf').click();
  // Cancel in the same task, before the asynchronous snapshot can finish.
  const busy = await editor.evaluate(() => {
    const button = document.getElementById('pdf-download'); button.click();
    const locked = button.disabled && document.getElementById('export-confirm').disabled;
    document.getElementById('export-cancel').click(); return locked;
  });
  expect(busy).toBe(true); await expect(editor.locator('#export-dialog')).toBeHidden();
  await editor.locator('#btn-pdf').click();
  await expect(editor.locator('#pdf-download')).toBeEnabled(); await expect(editor.locator('#export-confirm')).toBeEnabled();
  await inspectPdf(editor, async pdf => expect(pdf.numPages).toBe(1));
  expect(downloads).toHaveLength(1);
});

test('legacy v1 project: direct PDF restores the original PNG pixel for pixel', async ({ editor }) => {
  const width = 320, height = 140;
  const bytes = await editor.evaluate(async ({ width, height }) => {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d'), image = ctx.createImageData(width, height);
    for (let i = 0; i < width * height; i++) image.data.set([i & 255, (i >> 8) & 255, (i * 17) & 255, 255], 4 * i);
    ctx.putImageData(image, 0, 0);
    const png = await new Promise(resolve => canvas.toBlob(resolve));
    const project = { schemaVersion: 1, title: '', settings: { title: '', padding: 0, gap: 0, numbered: false, direction: 'vertical', background: '#ffffff' },
      exportSettings: { scale: 100, header: false, footer: false, marginsMm: 12 },
      items: [{ id: 'legacy', path: 'images/001.png', width, height, title: '', caption: '', url: '', timestamp: null }] };
    return [...globalThis.ScionosCompositionUtils.encodeZip([
      { name: 'manifest.json', data: new globalThis.TextEncoder().encode(JSON.stringify(project)) },
      { name: 'images/001.png', data: new Uint8Array(await png.arrayBuffer()) }
    ])];
  }, { width, height });
  await editor.locator('#project-file').setInputFiles({ name: 'v1.scionos', mimeType: 'application/x-scionos-project', buffer: Buffer.from(bytes) });
  await expect(editor.locator('#main-canvas')).toHaveAttribute('width', String(width));
  await editor.locator('#btn-pdf').click();
  await expect(editor.locator('#pdf-fit')).not.toBeChecked();
  await expect(editor.locator('#pdf-header')).not.toBeChecked();
  await inspectPdf(editor, async pdf => {
    const page = await pdf.getPage(1);
    const target = pdf.canvasFactory.create(width, height);
    try {
      const margin = 12 * 96 / 25.4;
      await page.render({ canvasContext: target.context, viewport: page.getViewport({ scale: 96 / 72 }),
        transform: [1, 0, 0, 1, -margin, -margin] }).promise;
      const actual = target.context.getImageData(0, 0, width, height).data;
      const expected = new Uint8ClampedArray(actual.length);
      for (let i = 0; i < width * height; i++) expected.set([i & 255, (i >> 8) & 255, (i * 17) & 255, 255], 4 * i);
      expect(actual.reduce((n, c, i) => n + Number(c !== expected[i]), 0)).toBe(0);
    } finally { pdf.canvasFactory.destroy(target); }
  });
});


test('Escape after PDF finalization prevents a late worker reply from downloading', async ({ editor }) => {
  await capture(editor);
  const files = []; editor.on('download', d => files.push(d.suggestedFilename()));
  await editor.evaluate(() => {
    const Native = globalThis.Worker;
    globalThis.Worker = class extends Native {
      set onmessage(handler) {
        super.onmessage = event => {
          if (event.data.blob) globalThis.deliverFinalPdf = () => handler(event);
          else handler(event);
        };
      }
    };
    globalThis.restorePdfWorker = () => { globalThis.Worker = Native; };
  });
  await editor.locator('#btn-pdf').click(); await editor.locator('#pdf-download').click();
  await editor.waitForFunction(() => Boolean(globalThis.deliverFinalPdf));
  await editor.keyboard.press('Escape');
  await expect(editor.locator('#export-dialog')).toBeHidden();
  await editor.evaluate(() => { globalThis.restorePdfWorker(); globalThis.deliverFinalPdf(); });
  await editor.locator('#btn-pdf').click();
  await inspectPdf(editor, async pdf => expect(pdf.numPages).toBe(1));
  expect(files).toHaveLength(1);
});
