// Composition-only exports. The caller owns downloads, error UI and snapshot creation.
(function registerCompositionExport(root) {
  'use strict';
  const HTML_LIMIT = 64 * 1024 * 1024;
  const IMAGE_LIMIT = 48 * 1024 * 1024;
  const TOTAL_LIMIT = 128 * 1024 * 1024;
  const MAX_PAGES = 200;
  const MAX_PRINT_PIXELS = 32000000;
  const MAX_PRINT_IMAGE_BYTES = 128 * 1024 * 1024;
  const FONT = 'monospace';
  const printJobs = new WeakMap();
  const printRequests = new WeakMap();
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/gu, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const markdownEscape = value => String(value || '').replace(/\r\n?/gu, '\n').replace(/[\\`*_{}[\]()#+.!|>~<>-]/gu, '\\$&');
  function dependencies() {
    const utils = root.ScionosCompositionUtils;
    const capture = root.ScionosCaptureUtils;
    if (!utils || !capture || typeof utils.computeLayout !== 'function' || typeof capture.computeOutputDimensions !== 'function') throw new Error('Composition export utilities are unavailable.');
    return { utils, capture };
  }
  function trace(stage, details = {}) {
    const events = root.__scionosDiagnostics;
    if (!Array.isArray(events)) return;
    if (events.length >= 500) events.shift();
    events.push({ stage, at: Date.now(), ...details });
  }
  function safeUrl(value, policy) { return dependencies().capture.sanitizeSourceUrl(value, policy); }
  function finite(value) { return typeof value === 'number' && Number.isFinite(value); }
  // A destination can restrict the snapshot policy, never recover discarded URL parts.
  function restrictSources(prepared, policyValue) {
    if (policyValue === undefined) return;
    const policy = dependencies().capture.normalizeSourcePolicy(policyValue);
    for (const item of prepared.items) {
      item.url = safeUrl(item.url, policy);
      for (const block of item.textBlocks) block.url = safeUrl(block.url, policy);
    }
  }
  function verifiedBlocks(value, width, height, policy) {
    const limits = dependencies().utils.LIMITS;
    if (!Array.isArray(value) || value.length > limits.textBlocksPerItem) return [];
    const blocks = value.filter(block => block && typeof block.text === 'string' && block.text.length && block.text.length <= limits.textBlockText &&
      [block.x, block.y, block.width, block.height].every(finite) && block.x >= 0 && block.y >= 0 && block.width > 0 && block.height > 0 &&
      block.x + block.width <= width && block.y + block.height <= height).map(block => ({ text: block.text, x: block.x, y: block.y, width: block.width, height: block.height,
      fontSize: finite(block.fontSize) && block.fontSize > 0 ? block.fontSize : 12, url: safeUrl(block.url, policy) }));
    const bytes = blocks.reduce((total, block) => total + block.text.length * 2 + (block.url || '').length * 2 + 64, 0);
    return bytes <= limits.textBlocksBytes ? blocks : [];
  }
  async function prepare(snapshot, check = () => {}) {
    check();
    const { utils } = dependencies();
    const maxDimension = utils.LIMITS && utils.LIMITS.imageDimension || 16384;
    const maxPixels = utils.LIMITS && utils.LIMITS.imagePixels || 16000000;
    if (!snapshot || !Array.isArray(snapshot.items) || !snapshot.items.length || snapshot.items.length > 30) throw new Error('A composition requires between 1 and 30 images.');
    // Copy geometry/metadata before the first await. Do not retain caller-owned mutable arrays.
    trace('prepare-start', { items: snapshot.items.length });
    const policy = dependencies().capture.normalizeSourcePolicy(snapshot.exportSettings?.sourcePolicy);
    const settings = { ...(snapshot.settings || {}) };
    if (settings.title === undefined) settings.title = typeof snapshot.title === 'string' ? snapshot.title : '';
    const items = snapshot.items.map(item => {
      if (!item || !(item.blob instanceof Blob) || !Number.isSafeInteger(item.width) || !Number.isSafeInteger(item.height) || item.width < 1 || item.height < 1 ||
          item.width > maxDimension || item.height > maxDimension || item.width * item.height > maxPixels) throw new Error('Invalid composition image (maximum 16384 px per side and 16 million pixels).');
      return { id: item.id, blob: item.blob, width: item.width, height: item.height, title: item.title || '', caption: item.caption || '', url: safeUrl(item.url, policy), timestamp: item.timestamp,
        textBlocks: verifiedBlocks(item.textBlocks, item.width, item.height, policy), annotations: Array.isArray(item.annotations) ? item.annotations.filter(annotation => annotation && annotation.kind === 'text' && typeof annotation.text === 'string' && Number.isFinite(annotation.x) && Number.isFinite(annotation.y) && Number.isFinite(annotation.fontSize) && annotation.fontSize > 0).map(annotation => ({ ...annotation })) : [] };
    });
    const layout = utils.computeLayout(items, settings);
    if (!finite(layout.width) || !finite(layout.height) || layout.width < 1 || layout.height < 1) throw new Error('Invalid composition dimensions.');
    const exportSettings = { ...(snapshot.exportSettings || {}) };
    for (const key of ['marginsMm', 'header', 'footer']) {
      if (exportSettings[key] && typeof exportSettings[key] === 'object') exportSettings[key] = { ...exportSettings[key] };
    }
    const result = { items, layout, title: settings.title || snapshot.title || 'Scionos Capture', exportSettings };
    if (items.reduce((sum, item) => sum + item.blob.size, 0) > TOTAL_LIMIT) throw new Error('Composition image data exceeds 128 MiB.');
    for (const item of items) {
      if (!item.blob.size || item.blob.size > IMAGE_LIMIT || (item.blob.type && item.blob.type !== 'image/png')) throw new Error('Each composition image must be a PNG of at most 48 MiB.');
      const bytes = await item.blob.arrayBuffer();
      check();
      const cleaned = await utils.cleanPng(new Uint8Array(bytes));
      check();
      if (cleaned.width !== item.width || cleaned.height !== item.height) throw new Error('PNG dimensions do not match the composition snapshot.');
      // Every export consumes the validated, metadata-free PNG bytes, never the caller's original container.
      item.blob = new Blob([cleaned.bytes], { type: 'image/png' });
    }
    trace('prepare-end');
    return result;
  }
  function canvasBlob(canvas, type = 'image/png', quality = 0.9) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (!blob || blob.type !== type) reject(new Error(`The browser cannot encode ${type}.`));
      else resolve(blob);
    }, type, quality));
  }
  async function openImage(item) {
    if (typeof root.createImageBitmap === 'function') {
      const bitmap = await root.createImageBitmap(item.blob);
      if (bitmap.width !== item.width || bitmap.height !== item.height) { bitmap.close(); throw new Error('Decoded PNG dimensions do not match the snapshot.'); }
      return { image: bitmap, close: () => bitmap.close() };
    }
    const image = new Image();
    const url = URL.createObjectURL(item.blob);
    try {
      image.src = url;
      await waitForImage(image);
      if (image.naturalWidth !== item.width || image.naturalHeight !== item.height) throw new Error('Decoded PNG dimensions do not match the snapshot.');
      return { image, close: () => URL.revokeObjectURL(url) };
    } catch (error) { URL.revokeObjectURL(url); throw error; }
  }
  async function waitForImage(image) {
    if (typeof image.decode === 'function') await image.decode();
    else if (!image.complete) await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('Image decoding failed.')); });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('Image decoding failed.');
  }
  function intersects(a, b) { return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }
  function textRuns(layout) {
    const runs = [];
    const add = (lines, x, y, width, size, lineHeight, weight) => lines.forEach((text, index) => runs.push({ text, x, y: y + index * lineHeight, width, height: lineHeight, fontSize: size, weight }));
    add(layout.titleLines, layout.settings.padding, layout.settings.padding, layout.width - 2 * layout.settings.padding, 24, 30, 700);
    for (const item of layout.items) {
      add(item.headingLines, item.x, item.y, item.imageWidth, 18, 24, 700);
      add(item.captionLines, item.x, item.imageY + item.imageHeight + 8, item.imageWidth, 14, 20, 400);
    }
    return runs;
  }
  async function renderPrepared(prepared, rect, scale = 1, opaque = false, check = () => {}, open = openImage) {
    check();
    if (!rect || ![rect.x, rect.y, rect.width, rect.height, scale].every(finite) || rect.x < 0 || rect.y < 0 || rect.width <= 0 || rect.height <= 0 || scale <= 0 ||
        rect.x + rect.width > prepared.layout.width + 0.00001 || rect.y + rect.height > prepared.layout.height + 0.00001) throw new Error('Invalid composition render rectangle or scale.');
    const { capture } = dependencies();
    const dimensions = capture.computeOutputDimensions(rect.width, rect.height, scale);
    const canvas = document.createElement('canvas');
    let rendered = false;
    try {
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas rendering is unavailable.');
      if (opaque) { context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height); }
      context.scale(canvas.width / rect.width, canvas.height / rect.height);
      context.translate(-rect.x, -rect.y);
      context.fillStyle = prepared.layout.background;
      context.fillRect(rect.x, rect.y, rect.width, rect.height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      for (let index = 0; index < prepared.layout.items.length; index++) {
        const geometry = prepared.layout.items[index];
        if (!intersects(rect, { x: geometry.imageX, y: geometry.imageY, width: geometry.imageWidth, height: geometry.imageHeight })) continue;
        const decoded = await open(prepared.items[index]);
        try {
          check();
          context.drawImage(decoded.image, geometry.imageX, geometry.imageY, geometry.imageWidth, geometry.imageHeight);
        } finally { decoded.close(); }
      }
      context.fillStyle = '#111827';
      context.textBaseline = 'top';
      for (const run of textRuns(prepared.layout)) {
        if (!intersects(rect, run)) continue;
        context.font = `${run.weight} ${run.fontSize}px ${FONT}`;
        context.fillText(run.text, run.x, run.y, run.width);
      }
      rendered = true;
      return canvas;
    } finally {
      // Successful render hands the canvas to its caller; failures keep ownership here.
      if (!rendered) canvas.width = canvas.height = 1;
    }
  }
  async function render(snapshot, rect, scale = 1) { return renderPrepared(await prepare(snapshot), rect, scale); }
  async function image(snapshot, format = 'png', quality = 0.9, signal) {
    const check = () => signal?.throwIfAborted();
    format = String(format).toLowerCase();
    if (format === 'jpg') format = 'jpeg';
    if (!['png', 'jpeg', 'webp'].includes(format)) throw new Error('Supported image formats are PNG, JPEG and WebP.');
    if (!finite(quality) || quality < 0 || quality > 1) throw new Error('Image quality must be between 0 and 1.');
    const prepared = await prepare(snapshot, check);
    const rect = { x: 0, y: 0, width: prepared.layout.width, height: prepared.layout.height };
    const dimensions = dependencies().capture.computeOutputDimensions(rect.width, rect.height, 1);
    const canvas = await renderPrepared(prepared, rect, 1, format === 'jpeg', check);
    try {
      check();
      const blob = await canvasBlob(canvas, `image/${format}`, quality);
      check();
      return { blob, width: canvas.width, height: canvas.height, reduced: dimensions.reduced };
    } finally { canvas.width = 1; canvas.height = 1; }
  }
  function lineMarkup(layout) {
    return textRuns(layout).map(run => `<div class="composition-text" style="left:${run.x}px;top:${run.y}px;width:${run.width}px;height:${run.height}px;font-size:${run.fontSize}px;line-height:${run.height}px;font-weight:${run.weight}">${esc(run.text)}</div>`).join('');
  }
  function blobDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('PNG data could not be read.'));
      reader.readAsDataURL(blob);
    });
  }
  async function html(snapshot, lang = 'fr', signal) {
    const check = () => signal?.throwIfAborted();
    const prepared = await prepare(snapshot, check);
    check();
    const { layout } = prepared;
    if (prepared.items.reduce((sum, item) => sum + Math.ceil(item.blob.size / 3) * 4 + 64, 0) > HTML_LIMIT) throw new Error('The HTML export exceeds 64 MiB.');
    const images = [];
    for (let index = 0; index < prepared.items.length; index++) {
      const item = prepared.items[index];
      const geometry = layout.items[index];
      const src = await blobDataUrl(item.blob);
      check();
      const tag = `<img alt="${esc(geometry.heading || item.title)}" src="${esc(src)}" style="left:${geometry.imageX}px;top:${geometry.imageY}px;width:${geometry.imageWidth}px;height:${geometry.imageHeight}px">`;
      images.push(item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${tag}</a>` : tag);
    }
    const language = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/iu.test(lang || '') ? lang : 'fr';
    const content = `<!doctype html><html lang="${esc(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${esc(prepared.title)}</title><style>html,body{margin:0;padding:0}body{overflow:auto;background:#e5e7eb}.composition{position:relative;width:${layout.width}px;height:${layout.height}px;background:${layout.background};isolation:isolate}.composition img{position:absolute;display:block;max-width:none}.composition-text{position:absolute;box-sizing:border-box;margin:0;padding:0;font-family:${FONT};color:#111827;white-space:pre;overflow:hidden}a:focus-visible img{outline:3px solid #075985}</style></head><body><main class="composition" aria-label="${esc(prepared.title)}">${images.join('')}${lineMarkup(layout)}</main></body></html>`;
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    if (blob.size > HTML_LIMIT) throw new Error('The HTML export exceeds 64 MiB.');
    return blob;
  }
  async function markdown(snapshot, signal) {
    const check = () => signal?.throwIfAborted();
    const prepared = await prepare(snapshot, check);
    check();
    const entries = [];
    const parts = [`# ${markdownEscape(prepared.title)}\n`];
    for (let index = 0; index < prepared.items.length; index++) {
      const item = prepared.items[index];
      // Numeric paths stay unique even for duplicate titles, reserved names and Unicode.
      const name = `images/capture-${String(index + 1).padStart(3, '0')}.png`;
      const heading = prepared.layout.items[index].heading;
      if (heading) parts.push(`## ${markdownEscape(heading)}\n`);
      parts.push(`![${markdownEscape(item.title || `Capture ${index + 1}`)}](${name})\n`);
      if (item.caption) parts.push(`${markdownEscape(item.caption)}\n`);
      if (item.url) parts.push(`[Source](<${item.url.replace(/[<>\r\n]/gu, c => encodeURIComponent(c))}>)\n`);
      entries.push({ name, data: new Uint8Array(await item.blob.arrayBuffer()) });
      check();
    }
    const encoder = new root.TextEncoder();
    entries.unshift({ name: 'document.md', data: encoder.encode(parts.join('\n')) });
    return new Blob([dependencies().utils.encodeZip(entries)], { type: 'application/zip' });
  }
  function pdfSettings(value) {
    const options = { ...value };
    const margin = options.marginsMm === undefined ? 12 : options.marginsMm;
    const margins = typeof margin === 'number' ? { top: margin, right: margin, bottom: margin, left: margin } : margin;
    if (!margins || !['top', 'right', 'bottom', 'left'].every(key => margins[key] === undefined || (finite(margins[key]) && margins[key] >= 5 && margins[key] <= 30))) throw new Error('PDF margins must be between 5 and 30 mm.');
    options.marginsMm = { top: 12, right: 12, bottom: 12, left: 12, ...margins };
    if (options.scale !== undefined && options.scale !== 'fit' && (!finite(options.scale) || options.scale < 25 || options.scale > 100)) throw new Error('PDF scale must be fit or between 25 and 100 percent.');
    for (const key of ['header', 'footer']) {
      if (options[key] && typeof options[key] === 'object') {
        options[key] = { ...options[key] };
        if (options[key].page !== undefined && options[key].pagination === undefined) options[key].pagination = options[key].page;
      }
    }
    return options;
  }
  function compositionBlocks(prepared) {
    const result = [];
    prepared.layout.items.forEach((geometry, index) => {
      for (const block of prepared.items[index].textBlocks) result.push({ ...block, x: geometry.imageX + block.x * geometry.scale, y: geometry.imageY + block.y * geometry.scale,
        width: block.width * geometry.scale, height: block.height * geometry.scale, fontSize: block.fontSize * geometry.scale });
    });
    // Authored composition headings/captions are already in the page raster and searchable too.
    return result.concat(textRuns(prepared.layout));
  }
  function avoidTextCuts(plan, blocks) {
    // Au plus MAX_PAGES additions par axe. Ne corriger que le résidu numérique, jamais un pixel réel.
    const tolerance = length => Number.EPSILON * length * MAX_PAGES;
    if (!blocks.length) {
      const last = plan.pages.at(-1);
      if (last && last.sourceWidth > tolerance(plan.width) && last.sourceHeight > tolerance(plan.height) &&
          last.sourceX + last.sourceWidth === plan.width && last.sourceY + last.sourceHeight === plan.height) return plan;
    }
    const cuts = (length, capacity, axis, extent) => {
      const result = [0];
      let start = 0;
      while (start < length) {
        let end = start + capacity;
        if (length - end <= tolerance(length)) end = length;
        if (end < length) {
          // Move a boundary backwards, never forwards beyond the physical page.
          // Oversize blocks cannot fit intact and keep raster coverage; their text
          // layer is excluded on any slice that does not contain the whole block.
          const relevant = blocks.filter(block => block[extent] <= capacity && block[axis] >= start);
          let changed = true;
          while (changed) {
            changed = false;
            for (const block of relevant) {
              if (block[axis] < end && block[axis] + block[extent] > end) {
                end = block[axis];
                changed = true;
              }
            }
          }
          if (end <= start + 0.00001) end = Math.min(length, start + capacity);
        }
        result.push(end);
        if (result.length > MAX_PAGES + 1) throw new Error('PDF page limit exceeded (200 pages).');
        start = end;
      }
      return result;
    };
    const xs = plan.settings.scale === 'fit' ? [0, plan.width] : cuts(plan.width, plan.contentWidthMm / plan.mmPerPixel, 'x', 'width');
    const ys = cuts(plan.height, plan.contentHeightMm / plan.mmPerPixel, 'y', 'height');
    if ((xs.length - 1) * (ys.length - 1) > MAX_PAGES) throw new Error('PDF page limit exceeded (200 pages).');
    const pages = [];
    for (let row = 0; row < ys.length - 1; row++) {
      for (let column = 0; column < xs.length - 1; column++) {
        const sourceWidth = xs[column + 1] - xs[column];
        const sourceHeight = ys[row + 1] - ys[row];
        pages.push({ page: pages.length + 1, row, column, sourceX: xs[column], sourceY: ys[row], sourceWidth, sourceHeight,
          xMm: plan.settings.marginsMm.left, yMm: plan.settings.marginsMm.top + plan.settings.header.heightMm,
          widthMm: sourceWidth * plan.mmPerPixel, heightMm: sourceHeight * plan.mmPerPixel });
      }
    }
    return { ...plan, pages, columns: xs.length - 1, rows: ys.length - 1 };
  }
  function onPage(block, page) {
    const right = page.sourceX + page.sourceWidth;
    const bottom = page.sourceY + page.sourceHeight;
    return block.x >= page.sourceX && block.y >= page.sourceY && block.x + block.width <= right && block.y + block.height <= bottom;
  }
  function textLayer(blocks, page, mmPerPixel) {
    const measure = document.createElement('canvas').getContext('2d');
    return blocks.filter(block => onPage(block, page)).map(block => {
      // Keep a whole verified block or omit it. Never split/guess its words at page edges.
      const lines = block.text.replace(/\r\n?/gu, '\n').split('\n');
      const lineHeight = block.height / lines.length;
      measure.font = `${block.fontSize}px Arial, sans-serif`;
      const measuredWidth = Math.max(1, ...lines.map(line => measure.measureText(line).width));
      // Captured bounds/font metrics can be estimates. Fit the complete verified
      // string into its own box rather than clipping trailing searchable words.
      const fontSize = Math.min(block.fontSize, lineHeight * 0.8, block.fontSize * block.width / measuredWidth * 0.97);
      const style = `left:${(block.x - page.sourceX) * mmPerPixel}mm;top:${(block.y - page.sourceY) * mmPerPixel}mm;width:${block.width * mmPerPixel}mm;height:${block.height * mmPerPixel}mm;font-size:${fontSize * mmPerPixel}mm;line-height:${lineHeight * mmPerPixel}mm`;
      return block.url ? `<a class="composition-search-text" href="${esc(block.url)}" style="${style}">${esc(block.text)}</a>` : `<span class="composition-search-text" style="${style}">${esc(block.text)}</span>`;
    }).join('');
  }
  function bandText(config, prepared, page, total, lang) {
    if (!config.enabled) return '';
    const pieces = [];
    if (config.title) pieces.push(prepared.title);
    if (config.source) pieces.push(...new Set(prepared.items.map(item => item.url).filter(Boolean)));
    if (config.date) {
      const stamp = prepared.items.find(item => item.timestamp !== undefined && item.timestamp !== null);
      const date = stamp ? new Date(stamp.timestamp) : null;
      if (date && Number.isFinite(date.getTime())) {
        try { pieces.push(date.toLocaleString(lang)); } catch { pieces.push(date.toISOString()); }
      }
    }
    if (config.pagination) pieces.push(`${page} / ${total}`);
    return pieces.filter(value => value !== undefined && value !== null).join(' · ');
  }
  function bandMarkup(config, prepared, page, total, lang) {
    return esc(bandText(config, prepared, page, total, lang));
  }
  function rasterBand(config, prepared, page, total, lang, widthMm, owner) {
    const canvas = owner.createElement('canvas');
    const pixelsPerMm = 96 / 25.4;
    canvas.width = Math.max(1, Math.ceil(widthMm * pixelsPerMm));
    canvas.height = Math.max(1, Math.ceil(config.heightMm * pixelsPerMm));
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas rendering is unavailable.');
      context.font = '12px Arial, sans-serif';
      context.fillStyle = '#334155';
      context.textBaseline = 'top';
      let line = '', y = 0;
      // Break long URLs as well as words; clipped pixels do not create hidden text.
      for (const character of bandText(config, prepared, page, total, lang)) {
        if (context.measureText(line + character).width > canvas.width && line) {
          context.fillText(line, 0, y); y += 14.4; line = '';
          if (y >= canvas.height) break;
        }
        line += character;
      }
      if (y < canvas.height) context.fillText(line, 0, y);
      return canvas;
    } catch (error) { canvas.width = canvas.height = 1; throw error; }
  }
  // Both destinations consume this same page plan and PNG encoder. The caller
  // owns each returned Blob; a canvas never survives the encoding await.
  function pageJob(prepared, options, assertCurrent) {
    const settings = pdfSettings({ ...prepared.exportSettings, ...options });
    const blocks = settings.imageOnly === true ? [] : compositionBlocks(prepared);
    const plan = avoidTextCuts(dependencies().utils.buildPagePlan(prepared.layout.width, prepared.layout.height, settings), blocks);
    if (!plan.pages.length || plan.pages.length > MAX_PAGES) throw new Error('PDF page limit exceeded (200 pages).');
    let printPixels = 0, printImageBytes = 0;
    for (const page of plan.pages) {
      printPixels += Math.ceil(page.sourceWidth) * Math.ceil(page.sourceHeight);
      if (settings.imageOnly === true) {
        for (const band of [plan.settings.header, plan.settings.footer]) {
          if (band.enabled) printPixels += Math.ceil(plan.contentWidthMm * 96 / 25.4) * Math.ceil(band.heightMm * 96 / 25.4);
        }
      }
      if (printPixels > MAX_PRINT_PIXELS) throw new Error('PDF image pixel budget exceeded (32 million pixels).');
    }
    async function encode(canvas) {
      try {
        assertCurrent();
        const blob = await canvasBlob(canvas);
        assertCurrent();
        printImageBytes += blob.size;
        if (printImageBytes > MAX_PRINT_IMAGE_BYTES) throw new Error('PDF image byte budget exceeded (128 MiB).');
        return blob;
      } finally { canvas.width = canvas.height = 1; }
    }
    // Page rendering is sequential. Keep only the last source, never a queue of bitmaps.
    let cachedItem, decoded;
    function releaseImage() {
      decoded?.close();
      decoded = cachedItem = null;
    }
    async function openPageImage(item) {
      if (item !== cachedItem) {
        releaseImage();
        decoded = await openImage(item);
        cachedItem = item;
      }
      // Ownership stays with this job rather than the per-rectangle renderer.
      return { image: decoded.image, close() {} };
    }
    async function slice(page) {
      const rect = { x: page.sourceX, y: page.sourceY, width: page.sourceWidth, height: page.sourceHeight };
      const canvas = await renderPrepared(prepared, rect, 1, false, assertCurrent, openPageImage);
      if (page === plan.pages.at(-1)) releaseImage();
      const { width, height } = canvas;
      return { blob: await encode(canvas), width, height };
    }
    function band(config, page, lang, owner) {
      assertCurrent();
      return encode(rasterBand(config, prepared, page.page, plan.pages.length, lang, plan.contentWidthMm, owner));
    }
    return { settings, plan, blocks, printPixels, slice, band, releaseImage };
  }

  // Exactly one outstanding message: never queue a composition of decoded pages.
  function exportSession(signal, path, timeout) {
    const worker = new root.Worker(path);
    let pending, failure;
    function finish(error, result) {
      if (error) failure = error;
      if (!pending) return;
      clearTimeout(pending.timer);
      const { resolve, reject } = pending;
      pending = null;
      if (error) reject(error);
      else resolve(result);
    }
    const abort = () => { worker.terminate(); finish(signal.reason); };
    signal?.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }) => {
      if (data.error) finish(Object.assign(new Error(data.error), { code: data.code }));
      else finish(null, data);
    };
    worker.onerror = worker.onmessageerror = () => finish(new Error('Export worker unavailable.'));
    return {
      send(message) {
        signal?.throwIfAborted();
        if (failure) throw failure;
        return new Promise((resolve, reject) => {
          // A crashed worker may go away without a final message. Bound each
          // individual acknowledgement, not the duration of the full export.
          const timer = setTimeout(() => finish(new Error('Export worker timed out.')), timeout);
          pending = { resolve, reject, timer };
          worker.postMessage(message);
        });
      },
      close() {
        if (pending) clearTimeout(pending.timer);
        signal?.removeEventListener('abort', abort);
        worker.terminate();
      }
    };
  }

  async function pdf(snapshot, options = {}, lang = 'fr') {
    const { signal } = options;
    const check = () => signal?.throwIfAborted();
    // Only authored composition text is eligible. Never promote saved DOM blocks
    // or annotation history into searchable text, even for a legacy snapshot.
    const prepared = await prepare(snapshot, check);
    check();
    for (const item of prepared.items) item.textBlocks = [];
    restrictSources(prepared, options.sourcePolicy);
    const job = pageJob(prepared, options, check);
    const { plan, blocks } = job;
    const { imageOnly, header, footer, marginsMm } = plan.settings;
    const sources = [...new Set(prepared.items.map(item => item.url).filter(Boolean))];
    trace('pdf-prepared', { pages: plan.pages.length, pixels: job.printPixels });
    // OCR is transient, never read from project settings. Finish WASM before starting
    // PDFKit. The two passes share the same bounded PNG Blobs, never a second render.
    let session;
    try {
      const recognized = !imageOnly && options.ocrLang ? await root.ScionosLocalOcr.recognize({
        lang: options.ocrLang, pages: plan.pages, images: prepared.layout.items, slice: job.slice,
        check, trace, progress: options.onOcrProgress,
        open: () => exportSession(signal, 'vendor/ocr/worker.js', 45000)
      }) : null;
      check();
      session = exportSession(signal, 'pdf-worker.js', 120000);
      await session.send({ type: 'start', imageOnly, lang, title: imageOnly ? '' : prepared.title,
        width: plan.pageWidthMm, height: plan.pageHeightMm, byteLimit: TOTAL_LIMIT });
      for (const page of plan.pages) {
        const { blob, words } = recognized ? recognized[page.page - 1] : await job.slice(page);
        const bands = [];
        for (const config of [header, footer]) {
          if (!config.enabled || !config.heightMm) continue;
          const y = config === header ? marginsMm.top : plan.pageHeightMm - marginsMm.bottom - config.heightMm;
          const band = { x: marginsMm.left, y, width: plan.contentWidthMm, height: config.heightMm };
          if (imageOnly) band.blob = await job.band(config, page, lang, document);
          else {
            band.text = bandText(config, prepared, page.page, plan.pages.length, lang);
            if (config.source && sources.length) {
              band.sources = sources;
              band.sourceOffset = config.title ? prepared.title.length + ' · '.length : 0;
            }
          }
          bands.push(band);
        }
        const texts = blocks.filter(block => onPage(block, page)).map(block => ({
          text: block.text, x: page.xMm + (block.x - page.sourceX) * plan.mmPerPixel,
          y: page.yMm + (block.y - page.sourceY) * plan.mmPerPixel, width: block.width * plan.mmPerPixel,
          height: block.height * plan.mmPerPixel, size: block.fontSize * plan.mmPerPixel
        }));
        await session.send({ type: 'page', blob, x: page.xMm, y: page.yMm, width: page.widthMm, height: page.heightMm, bands, texts, words });
        if (recognized) recognized[page.page - 1] = null;
        trace('pdf-page', { page: page.page });
      }
      const { blob: result, ocrWordCount } = await session.send({ type: 'finish' });
      check();
      if (recognized && ocrWordCount === 0) options.onOcrEmpty?.();
      trace('pdf-ready', { bytes: result.size });
      return result;
    } finally { job.releaseImage(); session?.close(); }
  }

  async function print(snapshot, options = {}, printArea, lang = 'fr') {
    if (!printArea || typeof printArea.replaceChildren !== 'function' || !printArea.ownerDocument) throw new Error('A print container is required.');
    const request = {};
    printRequests.set(printArea, request);
    const assertCurrent = () => {
      options.signal?.throwIfAborted();
      if (printRequests.get(printArea) !== request) throw new Error('Composition print was superseded by a newer request.');
    };
    const prepared = await prepare(snapshot, assertCurrent);
    assertCurrent();
    restrictSources(prepared, options.sourcePolicy);
    const job = pageJob(prepared, options, assertCurrent);
    const { settings, plan, blocks, printPixels } = job;
    trace('print-prepared', { pages: plan.pages.length, pixels: printPixels });
    const previous = printJobs.get(printArea);
    if (previous) previous();
    const urls = [];
    const owner = printArea.ownerDocument;
    const printWindow = owner.defaultView || window;
    const oldHidden = printArea.hidden;
    const oldMarker = printArea.getAttribute('data-composition-print');
    let timer, closed = false;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      trace('print-cleanup');
      urls.splice(0).forEach(url => URL.revokeObjectURL(url));
      printWindow.removeEventListener('afterprint', cleanup);
      printWindow.removeEventListener('pagehide', cleanup);
      options.signal?.removeEventListener('abort', cleanup);
      if (timer) clearTimeout(timer);
      if (printJobs.get(printArea) === cleanup) {
        printJobs.delete(printArea);
        if (printRequests.get(printArea) === request) printRequests.delete(printArea);
        printArea.replaceChildren();
        printArea.hidden = oldHidden;
        if (oldMarker === null) printArea.removeAttribute('data-composition-print');
        else printArea.setAttribute('data-composition-print', oldMarker);
      }
    };
    printJobs.set(printArea, cleanup);
    options.signal?.addEventListener('abort', cleanup, { once: true });
    try {
      assertCurrent();
      const pages = [];
      for (const page of plan.pages) {
        const { blob } = await job.slice(page);
        assertCurrent();
        const url = URL.createObjectURL(blob);
        urls.push(url);
        const s = plan.settings;
        const bandStyle = `left:${s.marginsMm.left}mm;width:${plan.contentWidthMm}mm;`;
        const bandContent = async config => {
          if (settings.imageOnly !== true) return bandMarkup(config, prepared, page.page, plan.pages.length, lang);
          if (!config.enabled) return '';
          const bandBlob = await job.band(config, page, lang, owner);
          assertCurrent();
          const bandUrl = URL.createObjectURL(bandBlob);
          urls.push(bandUrl);
          return `<img src="${esc(bandUrl)}" alt="" style="display:block;width:${plan.contentWidthMm}mm;height:${config.heightMm}mm">`;
        };
        const header = await bandContent(s.header), footer = await bandContent(s.footer);
        pages.push(`<section class="composition-print-page" style="width:${plan.pageWidthMm}mm;height:${plan.pageHeightMm}mm"><div class="composition-print-band" style="${bandStyle}top:${s.marginsMm.top}mm;height:${s.header.heightMm}mm">${header}</div><div class="composition-print-slice" style="left:${page.xMm}mm;top:${page.yMm}mm;width:${page.widthMm}mm;height:${page.heightMm}mm"><img src="${esc(url)}" alt="${settings.imageOnly === true ? '' : esc(prepared.title)}" style="width:${page.widthMm}mm;height:${page.heightMm}mm">${settings.imageOnly === true ? '' : textLayer(blocks, page, plan.mmPerPixel)}</div><div class="composition-print-band" style="${bandStyle}bottom:${s.marginsMm.bottom}mm;height:${s.footer.heightMm}mm">${footer}</div></section>`);
      }
      const style = owner.createElement('style');
      style.textContent = `@page{size:${plan.pageWidthMm}mm ${plan.pageHeightMm}mm;margin:0}@media screen{[data-composition-print]{display:none!important}}@media print{html,body{height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important}body{display:block!important}body>*:not([data-composition-print]):not(:has([data-composition-print])){display:none!important}[data-composition-print]{display:block!important;margin:0!important;padding:0!important;background:#fff!important;color:#111!important}[data-composition-print] .composition-print-page{position:relative!important;box-sizing:border-box!important;margin:0!important;padding:0!important;overflow:hidden!important;break-inside:avoid!important;break-after:page!important;page-break-after:always!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}[data-composition-print] .composition-print-page:last-child{break-after:auto!important;page-break-after:auto!important}[data-composition-print] .composition-print-slice{position:absolute!important;overflow:hidden!important}[data-composition-print] .composition-print-slice>img{display:block!important;max-width:none!important;margin:0!important;padding:0!important;position:absolute!important;left:0;top:0}[data-composition-print] .composition-search-text{position:absolute!important;color:transparent!important;text-decoration:none!important;white-space:pre!important;overflow:hidden!important;font-family:Arial,sans-serif!important;margin:0!important;padding:0!important}[data-composition-print] .composition-print-band{position:absolute!important;box-sizing:border-box!important;margin:0!important;padding:0!important;font:9pt/1.2 Arial,sans-serif!important;overflow:hidden!important;overflow-wrap:anywhere!important;color:#334155!important}}`;
      const holder = owner.createElement('div');
      holder.innerHTML = pages.join('');
      assertCurrent();
      printArea.replaceChildren(style, ...holder.childNodes);
      printArea.hidden = false;
      printArea.setAttribute('data-composition-print', '');
      trace('print-images-start');
      await Promise.all(Array.from(printArea.querySelectorAll('img')).map(waitForImage));
      trace('print-images-end');
      assertCurrent();
      trace('print-fonts-start');
      if (owner.fonts && owner.fonts.ready) await owner.fonts.ready;
      trace('print-fonts-end');
      assertCurrent();
      printWindow.addEventListener('afterprint', cleanup, { once: true });
      printWindow.addEventListener('pagehide', cleanup, { once: true });
      // Fallback for browser implementations that never deliver afterprint (also on cancellation).
      timer = setTimeout(cleanup, 300000);
      trace('print-call');
      printWindow.print();
      trace('print-return');
    } catch (error) { cleanup(); throw error; }
    finally { job.releaseImage(); }
  }
  const api = Object.freeze({ image, html, markdown, pdf, print, render });
  root.ScionosCompositionExport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
