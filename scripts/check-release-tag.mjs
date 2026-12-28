// Fail a tagged build before installation when the tag and manifest version disagree.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertReleaseTag } from './version.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tag = process.argv[2] || process.env.GITHUB_REF_NAME || '';
const manifest = JSON.parse(await fs.readFile(path.join(root, 'manifest.json'), 'utf8'));
console.log(`Release tag ${assertReleaseTag(tag, manifest.version)} matches manifest version ${manifest.version}.`);
