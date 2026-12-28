const test = require('node:test');
const assert = require('node:assert/strict');

test('accepts Chrome-compatible extension versions', async () => {
  const { isValidChromeVersion, chromeSupportedLine } = await import('../scripts/version.mjs');
  assert.equal(isValidChromeVersion('1.2.0'), true);
  assert.equal(isValidChromeVersion('1.2'), true);
  assert.equal(isValidChromeVersion('1.2.3.4'), true);
  assert.equal(chromeSupportedLine('1.2.0'), '1.2.x');
});

test('rejects versions that Chrome cannot install', async () => {
  const { isValidChromeVersion, assertChromeVersion } = await import('../scripts/version.mjs');
  for (const version of ['1.2.3-beta', '01.2.0', '1.2.3.4.5', '1.65536.0', '0.0.0']) {
    assert.equal(isValidChromeVersion(version), false, version);
    assert.throws(() => assertChromeVersion(version), /Invalid Chrome extension version/);
  }
});

test('a release tag must name the manifest version exactly', async () => {
  const { assertReleaseTag } = await import('../scripts/version.mjs');
  assert.equal(assertReleaseTag('v1.6.0', '1.6.0'), 'v1.6.0');
  for (const tag of ['1.6.0', 'v1.6.1', 'v1.6', 'release-1.6.0', 'v01.6.0', '', undefined, null, 160]) {
    assert.throws(() => assertReleaseTag(tag, '1.6.0'), /Release tag/, String(tag));
  }
  assert.throws(() => assertReleaseTag('v1.6.0', '1.6.0-beta'), /Invalid Chrome extension version/);
});
