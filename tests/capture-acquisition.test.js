const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Utils = require('../capture-utils.js');

function guardHarness() {
  const position = { x: 0, y: 0 }, geometry = { left: 0, top: 0, width: 800, height: 600 };
  const reads = [];
  class MutationObserver {
    constructor() { reads.push('observer'); }
  }
  const document = { get styleSheets() { reads.push('styles'); return []; } };
  const context = vm.createContext({ console, MutationObserver, document, window: {} });
  vm.runInContext(fs.readFileSync(require.resolve('../content-dom.js'), 'utf8'), context);
  const dom = context.ScionosContentDom.create({ Utils, text: key => key });
  const surface = { getPosition: () => ({ ...position }), getCaptureRect: () => ({ ...geometry }),
    getMetrics: () => ({ fullWidth: 800, fullHeight: 2000, viewportWidth: 800, viewportHeight: 600 }) };
  return { dom, surface, position, geometry, reads };
}

test('native acquisition skips style sheet scans and document observers', () => {
  const h = guardHarness(), guard = h.dom.createAcquisitionGuard(h.surface);
  guard.assertGeometry();
  assert.deepEqual(h.reads, []);
});

test('acquisition guard rejects scrolling and moved surfaces after screenshot acquisition', () => {
  for (const change of [h => { h.position.y = 100; }, h => { h.geometry.top = 20; }]) {
    const h = guardHarness(), guard = h.dom.createAcquisitionGuard(h.surface);
    change(h);
    assert.throws(() => guard.assertGeometry(), { code: 'LAYOUT_CHANGED' });
  }
});

test('acquisition guard allows subpixel rounding without ignoring cumulative drift', () => {
  const h = guardHarness(), guard = h.dom.createAcquisitionGuard(h.surface);
  h.position.y = 0.5;
  guard.assertGeometry();
  h.position.y = 0.75;
  assert.throws(() => guard.assertGeometry(), { code: 'LAYOUT_CHANGED' });
});

test('acquisition guard rejects changed viewport dimensions after decoding', () => {
  const h = guardHarness(), guard = h.dom.createAcquisitionGuard(h.surface);
  const metrics = h.surface.getMetrics();
  h.surface.getMetrics = () => ({ ...metrics, viewportWidth: 700 });
  assert.throws(() => guard.assertGeometry(), { code: 'LAYOUT_CHANGED' });
});
