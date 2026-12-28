// Classic dedicated worker, one export per instance. No editor state or source DOM.
'use strict';
importScripts('vendor/pdfkit.js');

const pt = mm => mm * 72 / 25.4;
function refuse(code, message) { throw Object.assign(new Error(message), { code }); }

// PDFKit 0.21.0 embeds fontkit. Keep this one version-specific check local;
// never silently replace unsupported characters with .notdef in searchable text.
function checked(doc, value) {
  const text = value.replace(/\r\n?/gu, '\n').replace(/\t/gu, ' ');
  for (const char of text) {
    if (char !== '\n' && !doc._font.font.hasGlyphForCodePoint(char.codePointAt(0))) {
      refuse('PDF_GLYPH', 'Unsupported PDF font character.');
    }
  }
  return text;
}

function overlay(doc, block) {
  const lines = checked(doc, block.text).split('\n');
  const height = pt(block.height) / lines.length;
  const size = Math.min(pt(block.size), height * 0.8);
  // The actual glyphs are in the PNG. The PDF text is for search and selection.
  // Tr is part of the saved graphics state, including across text objects.
  doc.save().addContent('BT 3 Tr ET').fontSize(size);
  for (const [index, line] of lines.entries()) {
    if (!line) continue;
    const horizontalScaling = Math.min(100, 100 * pt(block.width) / Math.max(1, doc.widthOfString(line)));
    doc.text(line, pt(block.x), pt(block.y) + index * height + size, {
      lineBreak: false, baseline: 'alphabetic', horizontalScaling
    });
  }
  doc.restore();
}

// OCR coordinates are already in page millimetres. Scale each advance to the
// actual box, and fit the complete Noto ascent/descent inside its height.
function recognizedText(doc, words) {
  if (!words?.length) return 0;
  let written = 0;
  const { ascender, descender, font } = doc._font;
  doc.save().addContent('BT 3 Tr ET');
  for (const { text, x, y, width, height } of words) {
    // Reject a noisy unsupported OCR token rather than encoding missing glyphs.
    if (Array.from(text).some(c => !font.hasGlyphForCodePoint(c.codePointAt(0)))) continue;
    const size = pt(height) * 1000 / (ascender - descender);
    doc.fontSize(size);
    const advance = doc.widthOfString(text);
    if (!(advance > 0)) continue;
    doc.text(text, pt(x), pt(y) + size * ascender / 1000, {
      baseline: 'alphabetic', lineBreak: false, horizontalScaling: 100 * pt(width) / advance
    });
    written++;
  }
  doc.restore();
  return written;
}

function drawBand(doc, band) {
  if (!band.text) return;
  const text = checked(doc, band.text).replace(/\n/gu, ' ');
  const links = [];
  let offset = band.sourceOffset;
  for (const url of band.sources || []) {
    if (text.startsWith(url, offset)) links.push({ start: offset, end: offset + url.length, url });
    offset += url.length + ' · '.length;
  }
  doc.fontSize(9).fillColor('#334155');
  const width = pt(band.width), step = 10.8;
  let row = 0, start = 0;
  while (start < text.length) {
    if (row * step + 9 > pt(band.height)) refuse('PDF_BAND', 'PDF band is too long.');
    // Fit complete Unicode code points; the bounded physical band limits the work
    // even for long URLs. Prefer a space over splitting a word.
    let line = '', space = 0;
    for (const char of text.slice(start)) {
      if (doc.widthOfString(line + char) > width) break;
      line += char;
      if (char === ' ') space = line.length;
    }
    if (!line) refuse('PDF_BAND', 'Invalid PDF band size.');
    if (start + line.length < text.length && space) line = line.slice(0, space);
    const x = pt(band.x), y = pt(band.y) + row * step;
    doc.text(line, x, y + 8, { baseline: 'alphabetic', lineBreak: false });
    for (const link of links) {
      const left = Math.max(0, link.start - start), right = Math.min(line.length, link.end - start);
      if (right <= left) continue;
      doc.link(x + doc.widthOfString(line.slice(0, left)), y, doc.widthOfString(line.slice(left, right)), 9, link.url);
    }
    start += line.length;
    row++;
  }
}

async function image(doc, part) {
  doc.image(await part.blob.arrayBuffer(), pt(part.x), pt(part.y), { width: pt(part.width), height: pt(part.height) });
}

async function start(options) {
  const { imageOnly, title, lang, byteLimit } = options;
  const size = [pt(options.width), pt(options.height)];
  const doc = new globalThis.PDFDocument({ autoFirstPage: false, bufferPages: false,
    compress: true, font: null, lang, info: imageOnly ? {} : { Title: title } });
  if (!imageOnly) {
    const font = await fetch('vendor/NotoSans-Regular.ttf');
    if (!font.ok) throw new Error('Local PDF font unavailable.');
    doc.font(new Uint8Array(await font.arrayBuffer()));
  }
  const chunks = [];
  let length = 0, ocrWordCount = 0, failure, ended;
  const complete = new Promise(resolve => { ended = resolve; });
  doc.on('error', error => { failure = error; ended(); });
  doc.on('end', ended);
  doc.on('data', chunk => {
    length += chunk.byteLength;
    if (length > byteLimit) {
      failure = new Error('PDF output byte budget exceeded (128 MiB).');
      chunks.length = 0;
    } else if (!failure) chunks.push(chunk);
  });
  return {
    async page(page) {
      if (failure) throw failure;
      doc.addPage({ size, margin: 0 });
      await image(doc, page);
      for (const band of page.bands) {
        if (imageOnly) await image(doc, band);
        else drawBand(doc, band);
      }
      if (!imageOnly) {
        for (const block of page.texts) overlay(doc, block);
        ocrWordCount += recognizedText(doc, page.words);
      }
      doc.flushPages();
      await Promise.resolve();
      if (failure) throw failure;
    },
    async finish() {
      doc.end();
      await complete;
      if (failure) throw failure;
      return { blob: new Blob(chunks, { type: 'application/pdf' }), ocrWordCount };
    }
  };
}

let job;
globalThis.onmessage = async ({ data }) => {
  try {
    if (data.type === 'start') job = await start(data);
    else if (data.type === 'page') await job.page(data);
    else if (data.type === 'finish') {
      globalThis.postMessage(await job.finish());
      return;
    } else throw new Error('Unexpected PDF operation.');
    globalThis.postMessage({});
  } catch (error) {
    globalThis.postMessage({ error: error.message || 'PDF generation failed.', code: error.code });
  }
};
