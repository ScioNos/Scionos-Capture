import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertChromeVersion, chromeSupportedLine } from './version.mjs';
import { RELEASE_ZIP_FILES } from './release-files.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const supportedLocales = ['fr', 'en', 'es', 'de'];
const allowedPermissions = new Set(['activeTab', 'alarms', 'scripting', 'storage', 'unlimitedStorage']);

async function readJson(relativePath) {
  return JSON.parse(await fs.readFile(path.join(root, relativePath), 'utf8'));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function validateManifestPolicy(manifest) {
  assert(manifest && typeof manifest === 'object' && !Array.isArray(manifest), 'Manifest must be an object');
  assert(manifest.manifest_version === 3, 'manifest_version must be 3');
  assert(Array.isArray(manifest.permissions), 'permissions must be an array');
  assert(new Set(manifest.permissions).size === manifest.permissions.length, 'Duplicate permissions are not allowed');
  manifest.permissions.forEach(permission => assert(allowedPermissions.has(permission), `Unexpected permission: ${permission}`));

  for (const field of ['host_permissions', 'optional_host_permissions', 'optional_permissions']) {
    if (manifest[field] === undefined) continue;
    assert(Array.isArray(manifest[field]) && manifest[field].length === 0, `Unapproved ${field} must be empty`);
  }
  if (manifest.externally_connectable !== undefined) {
    const external = manifest.externally_connectable;
    assert(external && typeof external === 'object' && !Array.isArray(external)
      && Object.keys(external).length === 0, 'Unapproved externally_connectable must be empty');
  }

  if (manifest.content_security_policy !== undefined) {
    const policies = manifest.content_security_policy;
    assert(policies && typeof policies === 'object' && !Array.isArray(policies), 'MV3 content_security_policy must be an object');
    for (const [scope, policy] of Object.entries(policies)) {
      assert(['extension_pages', 'sandbox'].includes(scope) && typeof policy === 'string' && policy.trim(), 'Invalid content_security_policy');
      for (const directive of policy.split(';')) {
        const [, ...sources] = directive.trim().split(/\s+/u);
        for (const source of sources) {
          assert(source.toLowerCase() !== "'unsafe-eval'", 'CSP unsafe-eval is not approved');
          // Only local source expressions and CSP keywords are approved. Bare
          // hostnames, remote schemes, wildcard hosts and protocol-relative URLs fail closed.
          const local = ["'self'", "'none'", "'wasm-unsafe-eval'", "'unsafe-inline'", "'strict-dynamic'", "'report-sample'", "'unsafe-hashes'", 'blob:', 'data:'].includes(source)
            || /^'(?:sha256|sha384|sha512)-[A-Za-z0-9+/=]+'$/u.test(source)
            || /^'nonce-[A-Za-z0-9+/_=-]+'$/u.test(source)
            || /^allow-[a-z-]+$/u.test(source);
          assert(local, `CSP remote or unapproved source: ${source}`);
        }
      }
    }
  }
}

export function pngDimensions(buffer) {
  assert(buffer.length >= 24, 'PNG header is truncated');
  assert(buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'Invalid PNG signature');
  assert(buffer.readUInt32BE(8) === 13 && buffer.subarray(12, 16).toString('ascii') === 'IHDR', 'Invalid PNG IHDR');
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

export async function validateMarkdownDocuments(projectRoot = root) {
  const ignored = new Set(['node_modules', '.git', '.codegraph', 'dist', 'del', 'test-results', 'playwright-report', 'coverage']);
  const documents = [];
  let tracked;
  try {
    tracked = new Set(execFileSync('git', ['-C', projectRoot, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean));
  } catch { tracked = undefined; }
  if (tracked) {
    // Only tracked documents belong to the delivered project; local ignored studies often link to private artefacts.
    for (const relative of tracked) if (/\.md$/iu.test(relative)) documents.push(path.join(projectRoot, relative));
  } else {
    async function visit(directory) {
      for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
        const filename = path.join(directory, entry.name);
        if (entry.isDirectory() && !ignored.has(entry.name)) await visit(filename);
        else if (entry.isFile() && /\.md$/iu.test(entry.name)) documents.push(filename);
      }
    }
    await visit(projectRoot);
  }
  const contents = new Map(await Promise.all(documents.map(async file => [file, await fs.readFile(file, 'utf8')])));
  const anchors = new Map();
  for (const [file, content] of contents) {
    const seen = new Map(), ids = new Set();
    const source = content.replace(/```[\s\S]*?```/gu, '');
    for (const heading of source.matchAll(/^#{1,6}\s+(.+)$/gmu)) {
      const base = heading[1].replace(/<[^>]*>/gu, '').toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /gu, '-');
      const count = seen.get(base) || 0;
      seen.set(base, count + 1); ids.add(base + (count ? '-' + count : ''));
    }
    anchors.set(file, ids);
  }
  let links = 0;
  for (const [file, content] of contents) {
    const source = content.replace(/```[\s\S]*?```/gu, '');
    const destinations = [...source.matchAll(/!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/gu)].map(match => match[1]);
    destinations.push(...[...source.matchAll(/^\[[^\]]+\]:\s+(\S+)/gmu)].map(match => match[1]));
    for (const target of destinations) {
      if (/^[a-z][\w+.-]*:/iu.test(target)) continue;
      const [relative, fragment] = target.split('#');
      const destination = relative ? path.resolve(path.dirname(file), decodeURIComponent(relative)) : file;
      const stat = await fs.stat(destination).catch(() => null);
      assert(stat, `Missing Markdown link in ${path.relative(projectRoot, file)}: ${target}`);
      const lineAnchor = fragment && /^L([1-9]\d*)(?:-L([1-9]\d*))?$/u.exec(fragment);
      if (lineAnchor && stat.isFile()) {
        const destinationContent = contents.get(destination) ?? await fs.readFile(destination, 'utf8');
        const lineCount = destinationContent.split('\n').length;
        assert(Number(lineAnchor[1]) <= lineCount && (!lineAnchor[2] || Number(lineAnchor[2]) >= Number(lineAnchor[1]) && Number(lineAnchor[2]) <= lineCount),
          `Invalid line anchor in ${path.relative(projectRoot, file)}: ${target}`);
      } else if (fragment && anchors.has(destination)) assert(anchors.get(destination).has(decodeURIComponent(fragment)),
        `Missing Markdown anchor in ${path.relative(projectRoot, file)}: ${target}`);
      links += 1;
    }
  }
  return { documents: documents.length, links };
}

// Pin the exact upstream bytes and the accompanying redistribution terms.
export async function validatePdfAssets(projectRoot = root) {
  const hashes = {
    'vendor/pdfkit.js': '73cc52b76a8dfd06f3782cc09026c09e0177772952f28a3e8ea36cff45595e11',
    'vendor/NotoSans-Regular.ttf': 'b85c38ecea8a7cfb39c24e395a4007474fa5a4fc864f6ee33309eb4948d232d5',
    'vendor/NotoSans-LICENSE.txt': '0dab92d0544f7b233403f14b84a663bdbfa746982eda629e7f4f9ffe1b036feb',
    'vendor/THIRD-PARTY-NOTICES.txt': '03cf06265cd1af1dda432fad3f3cf8299eca4540af11dcc5bc0d0f81f84a909c'
  };
  for (const file of ['pdf-worker.js', ...Object.keys(hashes)]) {
    assert(RELEASE_ZIP_FILES.includes(file), `PDF file missing from release list: ${file}`);
  }
  for (const [file, expected] of Object.entries(hashes)) {
    const bytes = await fs.readFile(path.join(projectRoot, file));
    assert(createHash('sha256').update(bytes).digest('hex') === expected, `PDF asset SHA-256 mismatch: ${file}`);
  }
}

export const OCR_HASHES = Object.freeze({
  'vendor/ocr/worker.js': 'f29a83c067f3075baeb50fdedc16602990114e9946c4dfa1e74df2b0517a4a6d',
  'vendor/ocr/core.js': 'e48e2f02ddae3716c8dd24bf41cd290d4efa96892d689cdc4013c2545d63f469',
  'vendor/ocr/core.wasm': '34e8d50cac216427d86bf397d610fdd9f49492539bbcdfbfccc4eda20c810bea',
  'vendor/ocr/THIRD-PARTY-NOTICES.txt': 'dc3a7639976f6d640836b5fdb845fc07171f95fbff1aa9c5e92c2399f9f28051',
  'vendor/ocr/NATIVE-NOTICES.txt': '023bc2fff270eac64cedcd137f60ad464b900bad2825b98a4cd38bb727d7ff10',
  'vendor/ocr/fra.traineddata': 'ced037562e8c80c13122dece28dd477d399af80911a28791a66a63ac1e3445ca',
  'vendor/ocr/eng.traineddata': '7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2',
  'vendor/ocr/deu.traineddata': '19d219bbb6672c869d20a9636c6816a81eb9a71796cb93ebe0cb1530e2cdb22d',
  'vendor/ocr/spa.traineddata': '6f2e04d02774a18f01bed44b1111f2cd7f3ba7ac9dc4373cd3f898a40ea6b464'
});

export async function validateOcrAssets(projectRoot = root) {
  const hashes = OCR_HASHES;
  for (const file of ['ocr-layout.js', 'ocr-local.js', ...Object.keys(hashes)]) {
    assert(RELEASE_ZIP_FILES.includes(file), `OCR file missing from release list: ${file}`);
  }
  for (const [file, expected] of Object.entries(hashes)) {
    const bytes = await fs.readFile(path.join(projectRoot, file));
    assert(createHash('sha256').update(bytes).digest('hex') === expected, `OCR asset SHA-256 mismatch: ${file}`);
  }
}

export async function validatePackage() {
  await validatePdfAssets();
  await validateOcrAssets();
  const manifest = await readJson('manifest.json');
  const packageJson = await readJson('package.json');
  const packageLock = await readJson('package-lock.json');
  validateManifestPolicy(manifest);
  assertChromeVersion(manifest.version);
  assert(packageJson.version === manifest.version, 'manifest and package versions must match');
  assert(packageLock && typeof packageLock === 'object', 'package-lock.json must contain an object');
  assert(packageLock.version === manifest.version, 'manifest and package-lock versions must match');
  assert(packageLock.packages && packageLock.packages[''], 'package-lock root entry is missing');
  assert(packageLock.packages[''].version === manifest.version, 'package-lock root version must match');
  assert(manifest.default_locale === 'fr', 'default locale must be fr');

  const localeEntries = await Promise.all(supportedLocales.map(async locale => {
    const messages = await readJson(`_locales/${locale}/messages.json`);
    assert(messages.appDesc.message.length <= 132, `${locale} description exceeds 132 characters`);
    return [locale, messages];
  }));
  const referenceKeys = Object.keys(localeEntries[0][1]).sort();
  localeEntries.forEach(([locale, messages]) => {
    assert(JSON.stringify(Object.keys(messages).sort()) === JSON.stringify(referenceKeys), `${locale} locale keys differ`);
    Object.entries(messages).forEach(([key, value]) => assert(typeof value.message === 'string' && value.message.trim(), `${locale}.${key} is empty`));
  });

  const referencedFiles = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    ...Object.values(manifest.icons),
    manifest.action.default_icon,
    'editor.html', 'help.html', 'capture-utils.js', 'capture-content-utils.js', 'capture-store.js', 'content-dom.js', 'content-transfer.js', 'content-capture.js', 'content.js', 'editor-operations.js', 'composition-utils.js', 'composition-export.js', 'annotation-model.js', 'editor.js', 'library.html', 'library.js', 'help.js', 'i18n.js', 'popup.js'
  ];
  // The CI/release OCR reproduction reads these inputs before checking the worker.
  const ocrBuildInputs = ['scripts/ocr-src/package.json', 'scripts/ocr-src/package-lock.json', 'scripts/ocr-src/tessdata-LICENSE.txt', 'scripts/ocr-src/worker.mjs', 'scripts/ocr-src/confidence.mjs'];
  await Promise.all(referencedFiles.map(async relativePath => {
    const stat = await fs.stat(path.join(root, relativePath));
    assert(stat.isFile(), `Referenced file is missing: ${relativePath}`);
  }));
  await Promise.all(RELEASE_ZIP_FILES.map(async relativePath => {
    const stat = await fs.stat(path.join(root, relativePath));
    assert(stat.isFile(), `Release ZIP file is missing: ${relativePath}`);
  }));
  await Promise.all(ocrBuildInputs.map(async relativePath => {
    const stat = await fs.stat(path.join(root, relativePath));
    assert(stat.isFile(), `OCR build input is missing: ${relativePath}`);
  }));
  const ocrBuildLock = JSON.parse(await fs.readFile(path.join(root, 'scripts/ocr-src/package-lock.json'), 'utf8'));
  assert(ocrBuildLock.lockfileVersion === 3 && ocrBuildLock.packages?.['']?.devDependencies?.['tesseract.js'] === '7.0.0', 'OCR build lockfile is incomplete or unpinned');

  for (const size of [16, 48, 128]) {
    const dimensions = pngDimensions(await fs.readFile(path.join(root, `images/icon${size}.png`)));
    assert(dimensions.width === size && dimensions.height === size, `icon${size}.png has wrong dimensions`);
  }

  const documentBases = ['README', 'CHANGELOG', 'PRIVACY', 'SECURITY', 'CONTRIBUTING', 'PULL_REQUEST_TEMPLATE'];
  const documentFiles = documentBases.flatMap(base => [
    `${base}.md`, `${base}.en.md`, `${base}.es.md`, `${base}.de.md`
  ]);
  await Promise.all(documentFiles.map(async relativePath => {
    const content = await fs.readFile(path.join(root, relativePath), 'utf8');
    assert(content.trim().length > 100, `Documentation is incomplete: ${relativePath}`);
  }));

  for (const relativePath of ['README.md', 'README.en.md', 'README.es.md', 'README.de.md']) {
    const readme = await fs.readFile(path.join(root, relativePath), 'utf8');
    assert(readme.includes(`/badge/version-${manifest.version}-blue`), `README source version is stale: ${relativePath}`);
    assert(readme.includes(`scionos-capture-v${manifest.version}.zip`), `README local archive version is stale: ${relativePath}`);
    const sourceMarker = readme.match(/<!-- source-version -->([^\n]+)/u);
    if (sourceMarker) assert(sourceMarker[1].includes(manifest.version), `README preparation version is stale: ${relativePath}`);
  }
  // Current documentation must describe this candidate; historical release files
  // deliberately retain the versions they document.
  for (const relativePath of [...documentFiles.filter(file => !file.startsWith('PULL_REQUEST_TEMPLATE')), 'STORE_LISTING.md',
    ...supportedLocales.map(locale => `store-assets/listing-${locale}.txt`)]) {
    const content = await fs.readFile(path.join(root, relativePath), 'utf8');
    assert(content.includes(manifest.version), `Current documentation version is stale: ${relativePath}`);
  }
  const releaseNotes = await fs.readFile(path.join(root, 'RELEASE_NOTES.md'), 'utf8');
  assert(releaseNotes.includes(`# Scionos Capture ${manifest.version}`), 'Release notes version is stale');

  const supportedLine = chromeSupportedLine(manifest.version);
  await Promise.all(['SECURITY.md', 'SECURITY.en.md', 'SECURITY.es.md', 'SECURITY.de.md'].map(async relativePath => {
    const content = await fs.readFile(path.join(root, relativePath), 'utf8');
    assert(content.includes(supportedLine), `Security policy version is stale: ${relativePath}`);
  }));

  const markdown = await validateMarkdownDocuments();
  return { locales: supportedLocales.length, keys: referenceKeys.length, files: referencedFiles.length + documentFiles.length, markdown };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await validatePackage();
  console.log(`Package validation passed: ${result.locales} locales, ${result.keys} keys, ${result.files} references; ${result.markdown.documents} Markdown documents, ${result.markdown.links} local links.`);
}
