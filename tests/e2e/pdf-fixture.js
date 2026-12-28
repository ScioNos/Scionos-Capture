const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

// Load only the allow-listed extension; a checkout may include unrelated large fixtures.
async function stagePdfExtension() {
  const { RELEASE_ZIP_FILES } = await import('../../scripts/release-files.mjs');
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'scionos-pdf-extension-'));
  for (const file of RELEASE_ZIP_FILES) {
    const dst = path.join(root, file);
    await fs.mkdir(path.dirname(dst), { recursive: true });
    await fs.copyFile(path.resolve(__dirname, '../..', file), dst);
  }
  return { root, dispose: () => fs.rm(root, { recursive: true, force: true, maxRetries: 3 }) };
}

async function openPdfExtension() {
  const { chromium } = require('@playwright/test');
  const channel = process.env.SCIONOS_PDF_CHANNEL || 'chromium';
  if (!['chromium', 'chrome', 'msedge'].includes(channel)) throw new Error('Unsupported PDF test channel.');
  const { root, dispose } = await stagePdfExtension();
  let context;
  async function close() {
    try { await context?.close(); } finally { await dispose(); }
  }
  try {
    const branded = channel !== 'chromium';
    // Branded browsers no longer accept --load-extension. Use the same test-only
    // pipe as native-capture-smoke; no CSP override, profile reuse or web server.
    context = await chromium.launchPersistentContext('', { channel, headless: true, offline: true, acceptDownloads: true,
      viewport: { width: 1440, height: 1000 },
      ignoreDefaultArgs: branded ? ['--disable-extensions'] : [],
      args: branded ? ['--enable-unsafe-extension-debugging'] : ['--disable-extensions-except=' + root, '--load-extension=' + root] });
    let id;
    if (branded) {
      const client = await context.browser().newBrowserCDPSession();
      ({ id } = await client.send('Extensions.loadUnpacked', { path: root }));
      await client.detach();
      console.log('PDF MV3:', channel, context.browser().version());
    } else {
      const background = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
      id = new URL(background.url()).host;
    }
    return { context, url: 'chrome-extension://' + id + '/editor.html', close };
  } catch (error) { await close(); throw error; }
}
module.exports = { openPdfExtension, stagePdfExtension };

