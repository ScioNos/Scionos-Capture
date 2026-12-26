const assert = require('node:assert/strict');
const test = require('node:test');
const layout = require('../ocr-layout.js');

const box = (text, x, y, w = 20, h = 10) => ({ text, x, y, w, h, confidence: 91 });
const text = words => layout.order(words, 300, 200).map(word => word.text).join(' ');
const columns = [
  box('B2', 160, 32), box('A1', 10, 10), box('A2', 11, 30), box('B1', 161, 11)
];

test('CommonJS et API globale : tri sans mutation, coordonnées et confiance préservées', () => {
  assert.equal(layout, globalThis.ScionosOcrLayout);
  const input = Object.freeze([box('fin', 39, 12), box('début', 10.5, 9, 25, 13)].map(Object.freeze));
  const result = layout.order(input, 100, 30);
  assert.deepEqual(result, [input[1], input[0]]);
  assert.notEqual(result[0], input[1]);
});

test('écarte les boîtes invalides sans rogner les boîtes en bordure', () => {
  const good = box('bord', 280, 190);
  const bad = [{ x: -1 }, { y: -1 }, { w: 0 }, { h: -1 }, { x: NaN }, { h: Infinity },
    { x: 281 }, { y: 191 }, { confidence: NaN }, { text: '  ' }];
  assert.deepEqual(layout.order([null, ...bad.map(p => ({ ...good, ...p })), good], 300, 200), [good]);
  assert.deepEqual(layout.order([good], 300, Infinity), []);
  assert.deepEqual(layout.order(null, 300, 200), []);
});

test('colonnes sous un titre traversant et avant un pied de page', () => {
  assert.equal(text([box('titre', 10, 0, 260), ...columns, box('fin', 10, 50, 230)]), 'titre A1 A2 B1 B2 fin');
});

test('sous un titre traversant, la dernière ligne isolée termine sa colonne', () => {
  const titre = box('titre', 10, 0, 260);
  assert.equal(text([titre, ...columns, box('A3', 10, 50)]), 'titre A1 A2 A3 B1 B2');
  assert.equal(text([titre, ...columns, box('A3', 40, 50)]), 'titre A1 A2 A3 B1 B2');
  assert.equal(text([titre, ...columns, box('A3', 10, 50, 100), box('fin', 10, 70, 230)]),
    'titre A1 A2 A3 B1 B2 fin');
  assert.equal(text([titre, ...columns, box('B3', 160, 50)]), 'titre A1 A2 B1 B2 B3');
});

test('une ligne traversante sépare deux groupes de colonnes même après une ligne isolée', () => {
  assert.equal(text([...columns, box('A3', 10, 50), box('titre', 10, 70, 260),
    ...columns.map(w => ({ ...w, y: w.y + 80 }))]), 'A1 A2 A3 B1 B2 titre A1 A2 B1 B2');
});

test('le titre et une dernière ligne isolée ne changent pas la lecture des montants par ligne', () => {
  const table = [box('titre', 10, 0, 260), box('Paris', 10, 10), box('Lille', 10, 30),
    box('12', 200, 30), box('18', 200, 10), box('Total', 10, 50)];
  assert.equal(text(table), 'titre Paris 18 Lille 12 Total');
  assert.equal(text([...table, box('TTC', 10, 70)]), 'titre Paris 18 Lille 12 Total TTC');
});

test('sépare les blocs distants et conserve une dernière ligne isolée', () => {
  assert.equal(text([...columns, box('A3', 10, 50), ...columns.map(w => ({ ...w, y: w.y + 90 }))]),
    'A1 A2 A3 B1 B2 A1 A2 B1 B2');
});

test('tables alignées à trois champs ou à deux champs numériques : lecture par ligne', () => {
  assert.equal(text([...columns, box('C2', 250, 30), box('C1', 250, 10)]), 'A1 B1 C1 A2 B2 C2');
  assert.equal(text([box('Paris', 10, 10), box('Lille', 10, 30), box('12', 200, 30), box('18', 200, 10)]),
    'Paris 18 Lille 12');
});
