const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');

// Chaque scénario dispose de sa propre bibliothèque et de sa propre horloge.
const test = base.extend({
  editor: async ({ playwright }, use) => {
    const root = path.resolve(__dirname, '../..');
    const context = await playwright.chromium.launchPersistentContext('', {
      channel: 'chromium', headless: true, viewport: { width: 1440, height: 1000 },
      args: ['--disable-extensions-except=' + root, '--load-extension=' + root]
    });
    try {
      const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
      const page = await context.newPage();
      await page.goto('chrome-extension://' + new URL(worker.url()).host + '/editor.html');
      await expect(page.locator('body')).toHaveAttribute('aria-busy', 'false');
      await use(page);
    } finally { await context.close(); }
  }
});

async function openProject(page, { title = 'Régressions', annotations = [], scale = 'fit', count = 1 } = {}) {
  const bytes = await page.evaluate(async ({ title, annotations, scale, count }) => {
    const canvas = document.createElement('canvas');
    canvas.width = 400; canvas.height = 200;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const items = Array.from({ length: count }, (_, index) => ({
      id: 'image-' + index, title: 'Image ' + (index + 1), blob, annotations
    }));
    const project = await globalThis.ScionosCompositionUtils.encodeProject({ title, items, exportSettings: { scale } });
    return [...new Uint8Array(await project.arrayBuffer())];
  }, { title, annotations, scale, count });
  await page.locator('#project-file').setInputFiles({
    name: 'regressions.scionos', mimeType: 'application/x-scionos-project', buffer: Buffer.from(bytes)
  });
  await expect(page.locator('#composition-title')).toHaveValue(title);
  await expect(page.locator('#main-canvas')).toHaveAttribute('width', '400');
}

async function saveAndRead(page) {
  await page.locator('#btn-save-library').click();
  await expect.poll(() => page.evaluate(async () => (await CaptureStore.listLibraryProjects()).length)).toBe(1);
  return page.evaluate(async () => {
    const [{ id }] = await CaptureStore.listLibraryProjects();
    const { blob } = await CaptureStore.getLibraryProject(id);
    const { items } = await globalThis.ScionosCompositionUtils.decodeProject(blob);
    return { id, annotations: items[0].annotations };
  });
}

for (const withId of [true, false]) {
  test(`Suppr pendant un déplacement préserve la seconde annotation (${withId ? 'avec' : 'sans'} UUID)`, async ({ editor: page }) => {
    const annotations = ['A', 'B'].map((text, index) => ({
      kind: 'text', text, x: 30 + index * 200, y: 35, fontSize: 20, color: '#ff0000', bgColor: 'transparent',
      ...(withId ? { id: randomUUID() } : {})
    }));
    await openProject(page, { annotations });
    const canvas = page.locator('#main-canvas');
    await page.locator('#tool-select').click();
    await canvas.focus();
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + 35, box.y + 42);
    await page.mouse.down();
    await expect(page.locator('#annotation-text')).toHaveValue('A');
    await page.keyboard.press('Delete');
    await page.mouse.move(box.x + 95, box.y + 72);
    await page.mouse.up();
    const saved = await saveAndRead(page);
    expect(saved.annotations).toMatchObject([annotations[1]]);
    await page.goto(page.url() + '?project=' + saved.id);
    await expect(canvas).toHaveAttribute('width', '400');
    await canvas.click({ position: { x: 235, y: 42 } });
    await expect(page.locator('#annotation-text')).toHaveValue('B');
  });
}

test('un brouillon refusé conserve son texte, son point et le focus jusqu’à correction', async ({ editor: page }) => {
  await openProject(page);
  const canvas = page.locator('#main-canvas');
  const input = page.locator('#text-input-overlay');
  const draft = 'x'.repeat(10001);
  await page.locator('#tool-text').click();
  await canvas.click({ position: { x: 40, y: 40 } });
  // Le canevas est à 100 % : garder le point affiché avant tout refus.
  const point = await input.evaluate(element => ({ x: element.offsetLeft, y: element.offsetTop }));
  await input.fill(draft);
  for (const action of [
    () => input.press('Enter'),
    () => canvas.click({ position: { x: 300, y: 155 } }),
    () => page.locator('#tool-arrow').click()
  ]) {
    await action();
    await expect(input).toBeVisible();
    await expect(input).toHaveValue(draft);
    await expect(input).toBeFocused();
    expect(await input.evaluate(element => ({ x: element.offsetLeft, y: element.offsetTop }))).toEqual(point);
    await expect(page.locator('#tool-text')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#btn-undo')).toBeDisabled();
  }
  await input.fill('Corrigé');
  await input.press('Enter');
  await expect(input).toBeHidden();
  await expect(page.locator('#btn-undo')).toBeEnabled();
  expect((await saveAndRead(page)).annotations).toMatchObject([{ kind: 'text', text: 'Corrigé', ...point }]);
});

test('le rognage au clavier reste disponible après le masque libre', async ({ editor: page }) => {
  await openProject(page);
  const canvas = page.locator('#main-canvas');
  const panel = page.locator('#geometry-panel');
  await page.locator('#tool-censor').click();
  await page.locator('#censor-shape').selectOption('free');
  await expect(panel).toBeHidden();
  await page.locator('#tool-crop').click();
  await expect(panel).toBeVisible();
  const width = page.locator('#geometry-width');
  const initialWidth = Number(await width.inputValue());
  await canvas.press('Escape');
  await expect(panel).toBeHidden();
  await canvas.press('Shift+ArrowRight');
  await expect(width).toHaveValue(String(initialWidth + 1));
  await canvas.press('Enter');
  await expect(panel).toBeHidden();
  await expect(canvas).toHaveAttribute('width', String(initialWidth + 1));
  await expect(page.locator('#btn-undo')).toBeEnabled();
});

test('l’échelle PDF suit l’ajustement initial, les changements et la restauration à 75 %', async ({ editor: page }) => {
  const fit = page.locator('#pdf-fit');
  const scale = page.locator('#pdf-scale');
  await expect(fit).toBeChecked();
  await expect(scale).toBeDisabled();
  await openProject(page);
  await page.locator('#btn-pdf').click();
  await fit.uncheck();
  await expect(scale).toBeEnabled();
  await fit.check();
  await expect(scale).toBeDisabled();
  await page.locator('#export-cancel').click();
  page.once('dialog', dialog => dialog.accept());
  await openProject(page, { title: 'Échelle fixe', scale: 75 });
  await page.locator('#btn-pdf').click();
  await expect(fit).not.toBeChecked();
  await expect(scale).toHaveValue('75');
  await expect(scale).toBeEnabled();
});

function step(number) {
  return { kind: 'step', x: 40, y: 40, radius: 12, number, color: '#000000' };
}

test('une pastille refusée au plafond des annotations ne consomme pas de numéro', async ({ editor: page }) => {
  await openProject(page, { annotations: Array.from({ length: 1000 }, () => step(1)) });
  await page.locator('#tool-step').click();
  const badge = page.locator('#step-counter-badge');
  const before = await badge.textContent();
  await page.locator('#main-canvas').click({ position: { x: 120, y: 100 } });
  await expect(page.locator('#toast')).toHaveClass(/\berror\b/);
  await expect(badge).toHaveText(before);
  await expect(page.locator('#btn-undo')).toBeDisabled();
});

test('les pastilles reprennent après le maximum, sans empêcher la remise à un', async ({ editor: page }) => {
  await openProject(page, { annotations: [step(9), step(2)] });
  await page.locator('#tool-step').click();
  const badge = page.locator('#step-counter-badge');
  await expect(badge).toHaveText(/\b10\b/);
  await page.locator('#main-canvas').click({ position: { x: 120, y: 100 } });
  await expect(badge).toHaveText(/\b11\b/);
  await page.locator('#btn-step-reset').click();
  await expect(badge).toHaveText(/\b1\b/);
  expect((await saveAndRead(page)).annotations.map(item => item.number)).toEqual([9, 2, 10]);
});

test('la reprise des pastilles respecte le numéro maximal du format', async ({ editor: page }) => {
  await openProject(page, { annotations: [step(1000000)] });
  await page.locator('#tool-step').click();
  await expect(page.locator('#step-counter-badge')).toHaveText(/\b1000000\b/);
});

test('modifier une légende ne réencode aucune vignette après stabilisation', async ({ editor: page }) => {
  await page.clock.install();
  await openProject(page, { count: 30 });
  await expect(page.locator('#composition-items li img')).toHaveCount(30);
  // Dépasser la temporisation des vignettes (100 ms) avant et après la saisie.
  await page.clock.runFor(250);
  await page.evaluate(() => {
    const prototype = globalThis.HTMLCanvasElement.prototype;
    const encode = prototype.toDataURL;
    globalThis.encodages = 0;
    prototype.toDataURL = function (...args) {
      globalThis.encodages++;
      return encode.apply(this, args);
    };
  });
  const caption = 'abcdefghijklmnopqrst';
  await page.locator('#item-caption').pressSequentially(caption);
  await page.clock.runFor(250);
  await expect(page.locator('#composition-preview figcaption')).toHaveText(caption);
  expect(await page.evaluate(() => globalThis.encodages)).toBe(0);
});
