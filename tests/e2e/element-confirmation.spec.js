const { test, expect } = require('@playwright/test');
const { frenchMessages, prepareFullPageHarness, readOpenedCapture } = require('./helpers/capture');

const picker = '[data-scionos-capture="element-selection"]';
const adjustment = '[data-scionos-capture="adjustment"]';

async function start(page) {
  await prepareFullPageHarness(page, [
    '<!doctype html><style>html,body{margin:0}body{height:1600px}',
    '#card{position:absolute;top:200px;left:100px;width:240px;height:180px}',
    '#child{width:80px;height:40px}</style>',
    '<div id="card"><div id="child"></div></div>'
  ].join(''));
  await page.evaluate(messages => {
    globalThis.scrollTo(0, 100);
    globalThis.__alerts = [];
    globalThis.alert = message => globalThis.__alerts.push(message);
    globalThis.__captureListener({ action: 'START_ELEMENT_CAPTURE', messages }, {}, () => {});
  }, frenchMessages);
  await expect(page.locator(picker)).toBeVisible();
}

test.describe('confirmation tactile', () => {
  test.use({ hasTouch: true });

  test('un toucher immobile hors centre choisit le bloc sous le doigt', async ({ page }) => {
    await start(page);
    await page.touchscreen.tap(120, 120);
    await expect(page.locator(adjustment + ' input[name="width"]')).toHaveValue('80');
    await expect(page.locator(adjustment + ' input[name="y"]')).toHaveValue('200');
    expect(await page.evaluate(() => globalThis.__capturePositions)).toEqual([]);
  });

  test('un clic sans survol conserve la cible précise dans un DOM fantôme ouvert', async ({ page }) => {
    await start(page);
    await page.locator('#child').evaluate(host => {
      const nested = document.createElement('div');
      nested.style.cssText = 'width:50px;height:30px';
      host.attachShadow({ mode: 'open' }).append(nested);
    });
    await page.locator(picker).evaluate(dialog => dialog.dispatchEvent(new globalThis.PointerEvent('click', {
      pointerType: 'touch', clientX: 120, clientY: 120, bubbles: true, cancelable: true
    })));
    await expect(page.locator(adjustment + ' input[name="width"]')).toHaveValue('50');
  });

  test('le choix explicite de l’enfant reste verrouillé lors du toucher', async ({ page }) => {
    await start(page);
    await page.mouse.move(120, 120);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowDown');
    await page.touchscreen.tap(250, 160);
    await expect(page.locator(adjustment + ' input[name="width"]')).toHaveValue('80');
  });
});

async function confirmLargeRegion(page) {
  await page.mouse.click(250, 160);
  await page.locator(adjustment + ' input[name="height"]').fill('850');
  await page.locator(adjustment + ' [data-selection-action="capture"]').click();
}

test('le défilement des portions ne déplace pas l’élément dans sa surface', async ({ page }) => {
  await start(page);
  await confirmLargeRegion(page);
  const capture = await readOpenedCapture(page);
  expect(capture).toMatchObject({ width: 240, height: 850 });
  expect(capture.positions).toHaveLength(2);
  expect(await page.evaluate(() => globalThis.scrollY)).toBe(100);
});

for (const phase of ['avant', 'pendant']) {
  test(`élément modifié ${phase} l’acquisition de la dernière portion : abandon et restauration`, async ({ page }) => {
    await start(page);
    await page.evaluate(phase => {
      const card = document.querySelector('#card');
      if (phase === 'avant') {
        // Le masquage de la progression précède le dernier rendu de chaque portion.
        const observer = new globalThis.MutationObserver(() => {
          const progress = document.querySelector('[data-scionos-capture="progress"]');
          if (globalThis.__capturePositions.length === 1 && progress?.style.visibility === 'hidden') {
            observer.disconnect();
            card.style.left = '200px';
          }
        });
        observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] });
      } else {
        const send = globalThis.chrome.runtime.sendMessage;
        globalThis.chrome.runtime.sendMessage = (message, callback) => send(message, response => {
          if (message.action === 'CAPTURE_VISIBLE_TAB' && globalThis.__capturePositions.length === 2) card.remove();
          callback(response);
        });
      }
    }, phase);
    await confirmLargeRegion(page);
    await expect.poll(() => page.evaluate(() => globalThis.__alerts[0])).toContain(frenchMessages.elementUnavailable);
    expect(await page.evaluate(() => ({
      captures: globalThis.__capturePositions.length, transfer: globalThis.__transfer.metadata,
      editor: globalThis.__openedCapture, scroll: globalThis.scrollY
    }))).toEqual({ captures: phase === 'avant' ? 1 : 2, transfer: null, editor: null, scroll: 100 });
    await expect(page.locator('[data-scionos-capture="progress"], [data-scionos-capture="motion"]')).toHaveCount(0);
  });
}
