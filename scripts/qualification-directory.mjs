import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { assertChromeVersion } from './version.mjs';

const root = fileURLToPath(new globalThis.URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
export const qualificationDirectory = path.join(root, 'dist', 'qa-' + assertChromeVersion(manifest.version));
