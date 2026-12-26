const path = require('node:path');
const { test, expect, chromium } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

let context;
let origin;
test.beforeAll(async () => {
  const root = path.resolve(__dirname, '../..');
  context = await chromium.launchPersistentContext('', { channel: 'chromium', headless: true, acceptDownloads: true,
    args: ['--disable-extensions-except=' + root, '--load-extension=' + root] });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  origin = 'chrome-extension://' + new URL(worker.url()).host;
  const page = await context.newPage();
  await page.goto(origin + '/library.html');
  await expect(page.locator('#language-button')).toHaveAttribute('aria-label', /.+/);
  await page.locator('#language-button').click();
  await page.locator('[data-language-mode="fr"]').click();
  await expect(page.locator('h1')).toHaveText('Bibliothèque');
  await page.close();
});
test.afterAll(async () => { if (context) await context.close(); });

async function seed(page, id, title, source) {
  await page.evaluate(async ({ id, title, source }) => {
    const canvas = document.createElement('canvas'); canvas.width = 60; canvas.height = 40;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#123456'; ctx.fillRect(0, 0, 60, 40);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const project = await globalThis.ScionosCompositionUtils.encodeProject({ title, settings: { title }, items: [{ id: 'image-1', blob, title: '', caption: '' }] });
    await CaptureStore.saveLibraryProject({ id, title, source, thumbnail: blob, blob: project }, { expectedRevision: null });
  }, { id, title, source });
}

test('library searches, renames, duplicates, exports, and removes real projects', async () => {
  const page = await context.newPage();
  try {
    await page.goto(origin + '/library.html');
    await expect(page.locator('#library-empty')).toBeVisible();
    await seed(page, 'test-first', 'Alpha', 'https://example.org/first');
    await seed(page, 'test-second', 'Beta', 'https://elsewhere.test/');
    await page.reload();
    await expect(page.locator('#project-list .card')).toHaveCount(2);
    await page.locator('#library-search').fill('example.org');
    await expect(page.locator('#project-list .card')).toHaveCount(1);
    await expect(page.locator('#project-list h2')).toHaveText('Alpha');
    page.once('dialog', dialog => dialog.accept('Nouvel Alpha'));
    await expect(page.locator('#project-list .card').first()).toBeVisible();
    await page.locator('#project-list .card').first().getByRole('button', { name: /renommer/i }).click();
    await expect(page.locator('#project-list h2')).toHaveText('Nouvel Alpha');
    const decodedTitle = await page.evaluate(async () => {
      const saved = await CaptureStore.getLibraryProject('test-first');
      return (await globalThis.ScionosCompositionUtils.decodeProject(saved.blob)).title;
    });
    expect(decodedTitle).toBe('Nouvel Alpha');
    await page.locator('#project-list .card').first().getByRole('button', { name: /dupliquer/i }).click();
    await expect(page.locator('#project-list .card')).toHaveCount(2);
    const copy = page.locator('#project-list .card').filter({ hasText: 'copie' });
    await expect(copy).toHaveCount(1);
    expect(await page.evaluate(async () => {
      const entry = (await CaptureStore.listLibraryProjects()).find(item => item.title === 'Nouvel Alpha — copie');
      const project = await CaptureStore.getLibraryProject(entry.id);
      return (await globalThis.ScionosCompositionUtils.decodeProject(project.blob)).title;
    })).toBe('Nouvel Alpha — copie');
    const download = page.waitForEvent('download');
    await copy.getByRole('button', { name: /exporter/i }).click();
    expect((await download).suggestedFilename()).toContain('.scionos');
    page.once('dialog', dialog => dialog.accept());
    await copy.getByRole('button', { name: /supprimer/i }).click();
    await expect(page.locator('#project-list .card')).toHaveCount(1);
  } finally { await page.close(); }
});

test('library preferences, expiration choice and confirmed clear work', async () => {
  const page = await context.newPage();
  try {
    await page.goto(origin + '/library.html');
    // Initial settings load is async; wait for its render before editing controls.
    await expect(page.locator('#storage-estimate')).not.toBeEmpty();
    await expect(page.locator('#library-status')).toBeEmpty();
    await page.locator('#retention-days').selectOption('7');
    await page.locator('#budget-mib').fill('128');
    await page.locator('#save-preferences').click();
    await expect(page.locator('#library-status')).toContainText(/réglages enregistrés/i);
    expect(await page.evaluate(() => CaptureStore.getLibrarySettings())).toEqual({ quotaBytes: 128 * 1024 * 1024, retentionDays: 7 });
    await page.locator('#retention-days').selectOption('0');
    await page.locator('#save-preferences').click();
    await expect.poll(() => page.evaluate(async () => (await CaptureStore.getLibrarySettings()).retentionDays)).toBeNull();
    await page.locator('#budget-mib').fill('63');
    await page.locator('#save-preferences').click();
    await expect(page.locator('#library-status')).toHaveClass(/error/);
    page.once('dialog', dialog => dialog.dismiss());
    await page.locator('#delete-all').click();
    expect(await page.evaluate(async () => (await CaptureStore.listLibraryProjects()).length)).toBeGreaterThan(0);
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#delete-all').click();
    await expect(page.locator('#library-empty')).toBeVisible();
  } finally { await page.close(); }
});

test('deux onglets préservent la saisie du quota et la désactivation de l’expiration', async () => {
  const first = await context.newPage();
  const second = await context.newPage();
  try {
    await first.goto(origin + '/library.html');
    await expect(first.locator('#storage-estimate')).not.toBeEmpty();
    await expect(first.locator('#library-status')).toBeEmpty();
    await first.locator('#retention-days').selectOption('7');
    await first.locator('#save-preferences').click();
    await expect(first.locator('#save-preferences')).toBeEnabled();
    await second.goto(origin + '/library.html');
    await expect(second.locator('#retention-days')).toHaveValue('7');
    await second.locator('#budget-mib').fill('192');
    await first.locator('#retention-days').selectOption('0');
    await first.locator('#save-preferences').click();
    await expect(second.locator('#retention-days')).toHaveValue('0');
    await expect(second.locator('#budget-mib')).toHaveValue('192');
    await second.locator('#save-preferences').click();
    await expect(first.locator('#budget-mib')).toHaveValue('192');
    expect(await first.evaluate(() => CaptureStore.getLibrarySettings())).toEqual({ quotaBytes: 192 * 1024 * 1024, retentionDays: null });

    // Écriture sans notification : l’onglet du quota conserve réellement une valeur périmée.
    await first.locator('#retention-days').selectOption('7');
    await first.locator('#save-preferences').click();
    await expect(first.locator('#save-preferences')).toBeEnabled();
    await expect(second.locator('#retention-days')).toHaveValue('7');
    await first.evaluate(() => CaptureStore.setLibrarySettings({ quotaBytes: 192 * 1024 * 1024, retentionDays: null }));
    await second.locator('#budget-mib').fill('160');
    await expect(second.locator('#retention-days')).toHaveValue('7');
    await second.locator('#save-preferences').click();
    await expect(second.locator('#save-preferences')).toBeEnabled();
    await expect(second.locator('#retention-days')).toHaveValue('0');
    expect(await first.evaluate(() => CaptureStore.getLibrarySettings())).toEqual({ quotaBytes: 160 * 1024 * 1024, retentionDays: null });

    // En cas de désaccord sur un même champ, garder la saisie mais demander confirmation.
    await expect(first.locator('#budget-mib')).toHaveValue('160');
    await expect(first.locator('#retention-days')).toHaveValue('0');
    await second.locator('#retention-days').selectOption('30');
    await first.locator('#retention-days').selectOption('90');
    await first.locator('#budget-mib').fill('224');
    await first.locator('#save-preferences').click();
    await expect(second.locator('#budget-mib')).toHaveValue('224');
    await expect(second.locator('#retention-days')).toHaveValue('30');
    await second.locator('#save-preferences').click();
    await expect(second.locator('#library-status')).toContainText(/autre onglet/i);
    await expect(second.locator('#retention-days')).toHaveValue('30');
    expect(await first.evaluate(async () => (await CaptureStore.getLibrarySettings()).retentionDays)).toBe(90);
    await second.locator('#save-preferences').click();
    await expect(first.locator('#retention-days')).toHaveValue('30');
  } finally { await first.close(); await second.close(); }
});

test('une suppression globale pendant la réécriture du ZIP empêche toute copie', async () => {
  const first = await context.newPage();
  const second = await context.newPage();
  try {
    await first.goto(origin + '/library.html');
    await expect(first.locator('#storage-estimate')).not.toBeEmpty();
    await seed(first, 'duplication', 'Original', 'https://example.org/');
    await first.reload();
    await second.goto(origin + '/library.html');
    await expect(second.locator('#project-list h2')).toHaveText('Original');
    await first.evaluate(() => {
      const utils = globalThis.ScionosCompositionUtils;
      const gate = Promise.withResolvers();
      globalThis.ScionosCompositionUtils = { ...utils, async rewriteProjectMetadata(...args) {
        globalThis.resumeRewrite = gate.resolve;
        await gate.promise;
        return utils.rewriteProjectMetadata(...args);
      } };
    });
    await first.getByRole('button', { name: 'Dupliquer' }).click();
    await first.waitForFunction(() => typeof globalThis.resumeRewrite === 'function');
    second.once('dialog', dialog => dialog.accept());
    await second.locator('#delete-all').click();
    await expect(second.locator('#library-empty')).toBeVisible();
    await first.evaluate(() => globalThis.resumeRewrite());
    await expect(first.locator('#library-status')).toHaveAttribute('role', 'alert');
    await expect(first.locator('#library-status')).toContainText(/modifié ou supprimé/i);
    await expect(first.locator('#library-empty')).toBeVisible();
    expect(await second.evaluate(() => CaptureStore.listLibraryProjects())).toEqual([]);
  } finally { await first.close(); await second.close(); }
});

test('library stays accessible on a narrow screen', async () => {
  const page = await context.newPage({ viewport: { width: 390, height: 800 } });
  try {
    await page.goto(origin + '/library.html');
    const report = await new AxeBuilder({ page }).analyze();
    expect(report.violations.filter(item => ['critical', 'serious'].includes(item.impact))).toEqual([]);
    await page.locator('#language-button').click();
    await page.locator('[data-language-mode="en"]').click();
    await expect(page.locator('h1')).toHaveText('Library');
    await expect(page.locator('#retention-days option').first()).toHaveText('No expiration');
  } finally { await page.close(); }
});
