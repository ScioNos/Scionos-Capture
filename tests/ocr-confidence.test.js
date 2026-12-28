const test = require('node:test');
const assert = require('node:assert/strict');

test('confidence filter keeps reliable words, short words on reliable lines and punctuation', async () => {
  const { CONFIDENCE_FLOOR, confidentTokens, lineIsConfident } = await import('../scripts/ocr-src/confidence.mjs');
  const safe = { confidence: 93 }, uncertain = { confidence: 12 }, article = { confidence: 41, text: 'de' };
  assert.equal(CONFIDENCE_FLOOR, 45);
  const punctuation = { text: ':', confidence: 92 };
  assert.deepEqual([...confidentTokens([safe])], [safe]);
  assert.deepEqual([...confidentTokens([{ confidence: 45 }])], [{ confidence: 45 }]);
  assert.deepEqual([...confidentTokens([safe, article, uncertain])], [safe, article, uncertain]);
  assert.deepEqual([...confidentTokens([punctuation])], [punctuation]);
  assert.equal(lineIsConfident([safe, uncertain]), true);
});

test('confidence filter drops isolated low-confidence tokens but does not remove a genuine lone line', async () => {
  const { confidentTokens, lineIsConfident } = await import('../scripts/ocr-src/confidence.mjs');
  const noise = [{ text: 'à', confidence: 56 }, { text: 'a', confidence: 12 }, { text: '|', confidence: 0 }];
  assert.equal(lineIsConfident(noise.slice(1)), false);
  assert.deepEqual([...confidentTokens(noise.slice(1))], []);
  const lone = [{ text: 'OCR', confidence: 96 }];
  assert.deepEqual([...confidentTokens(lone)], lone);
});

test('une ligne bruitée est inspectée une seule fois, même si aucun mot ne passe', async () => {
  const { confidentTokens } = await import('../scripts/ocr-src/confidence.mjs');
  let inspections = 0;
  const noise = Array.from({ length: 2048 }, () => ({ get confidence() { inspections++; return 44; } }));
  assert.deepEqual([...confidentTokens(noise)], []);
  assert.equal(inspections, noise.length);
});

test('les confiances non finies ne valident pas la ligne et sont toujours rejetées', async () => {
  const { confidentTokens } = await import('../scripts/ocr-src/confidence.mjs');
  const invalid = [NaN, Infinity, -Infinity, undefined].map(confidence => ({ confidence }));
  const low = { confidence: 0 }, high = { confidence: 45 };
  assert.deepEqual([...confidentTokens([low, ...invalid])], []);
  assert.deepEqual([...confidentTokens([low, ...invalid, high])], [low, high]);
});

test('confidence filter preserves archived genuine low-confidence tokens on their line', async () => {
  // Only numeric test inputs, grouped by line. No recognized text, pixels or run metadata.
  const lines = require('./fixtures/ocr-confidence.json');
  const { confidentTokens } = await import('../scripts/ocr-src/confidence.mjs');
  let total = 0, kept = 0;
  for (const scores of lines) {
    const words = scores.map(confidence => ({ confidence }));
    total += words.length;
    kept += [...confidentTokens(words)].length;
  }
  assert.equal(total, 3240);
  assert.equal(kept, total);
});
