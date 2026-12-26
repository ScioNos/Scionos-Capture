(() => {
  'use strict';

  const center = word => word.y + word.h / 2;
  const byX = (a, b) => a.x - b.x || a.y - b.y;

  function lines(words) {
    const rows = [];
    for (const word of words.sort((a, b) => center(a) - center(b) || byX(a, b))) {
      let row = rows.at(-1);
      if (!row || center(word) - row.center > 0.55 * Math.max(row.height, word.h)) {
        row = { center: center(word), height: word.h, words: [] };
        rows.push(row);
      }
      row.words.push(word);
      row.center += (center(word) - row.center) / row.words.length;
      row.height += (word.h - row.height) / row.words.length;
    }
    for (const row of rows) row.words.sort(byX);
    return rows;
  }

  // A gutter must remain empty across the block, not just on one short line.
  function gutters(words, gap) {
    const cuts = [];
    let end = 0;
    for (const word of words.toSorted(byX)) {
      if (end > 0 && word.x - end >= gap) cuts.push({ left: end, right: word.x });
      end = Math.max(end, word.x + word.w);
    }
    return cuts;
  }

  // La ligne doit rejoindre une colonne en laissant une gouttière vers l’autre.
  function extendsColumn(row, split, gap) {
    const start = row.words[0].x;
    const end = row.words.reduce((right, word) => Math.max(right, word.x + word.w), start);
    return (start < split.left + gap && end <= split.right - gap) ||
      (start >= split.left + gap && end > split.right - gap);
  }

  function block(rows, gap, allowHeaders = true) {
    const words = rows.flatMap(row => row.words);
    if (rows.length < 2) return words;
    const cuts = gutters(words, gap);
    if (!cuts.length) {
      if (!allowHeaders) return words;
      // Full-width headings can hide a gutter shared by the lines below.
      const result = [];
      let pending = [];
      let split;
      for (const row of rows) {
        const rowCuts = gutters(row.words, gap);
        if (rowCuts.length) {
          pending.push(row);
          split = rowCuts.length === 1 ? rowCuts[0] : undefined;
        } else if (split && pending.length >= 2 && extendsColumn(row, split, gap)) {
          // Le bloc complet devra encore confirmer la séparation.
          pending.push(row);
        } else {
          result.push(...block(pending, gap, false), ...row.words);
          pending = [];
          split = undefined;
        }
      }
      return result.concat(block(pending, gap, false));
    }

    const columns = Array.from({ length: cuts.length + 1 }, () => []);
    const lineCounts = columns.map(() => 0);
    let paired = 0, tableRows = 0, numeric = 0;
    for (const row of rows) {
      let index = 0;
      let previous = -1;
      let cells = 0;
      for (const word of row.words) {
        while (index < cuts.length && word.x >= cuts[index].right) index++;
        if (previous !== index) {
          lineCounts[index]++;
          cells++;
          previous = index;
        }
        columns[index].push(word);
      }
      // Sous un titre, les lignes isolées ajoutées au bloc ne font pas partie de la grille.
      if (!allowHeaders && cells === 1) continue;
      tableRows++;
      for (const word of row.words) if (/^[0-9]/.test(word.text)) numeric++;
      if (cells === columns.length) paired++;
    }
    if (lineCounts.some(count => count < 2)) return words;
    // Aligned grids and numeric key/value pairs are read across, not down.
    if (paired >= tableRows * 0.66 && (columns.length >= 3 || numeric >= paired / 2)) return words;
    return columns.flat();
  }

  function order(words, width, height) {
    if (!Array.isArray(words) || ![width, height].every(n => Number.isFinite(n) && n > 0)) return [];
    const valid = [];
    for (const word of words) {
      if (!word || typeof word.text !== 'string' || !word.text.trim()) continue;
      const { text, x, y, w, h, confidence } = word;
      if (![x, y, w, h, confidence].every(Number.isFinite) || x < 0 || y < 0 ||
          w <= 0 || h <= 0 || x + w > width || y + h > height) continue;
      valid.push({ text, x, y, w, h, confidence });
    }
    if (!valid.length) return [];
    const scale = valid.map(word => word.h).sort((a, b) => a - b)[Math.floor(valid.length / 2)];
    const bands = [];
    for (const row of lines(valid)) {
      const last = bands.at(-1)?.at(-1);
      if (!last || row.center - last.center > 3.5 * scale) bands.push([]);
      bands.at(-1).push(row);
    }
    return bands.flatMap(rows => block(rows, Math.max(2 * scale, width * 0.035)));
  }

  globalThis.ScionosOcrLayout = Object.freeze({ order });
  if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.ScionosOcrLayout;
})();
