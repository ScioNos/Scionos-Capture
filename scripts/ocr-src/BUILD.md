# Offline OCR worker — maintainer inputs

The extension ships prebuilt files. Normal checks, packaging and runtime require no OCR toolchain, prototype directory or model download. `npm run validate` checks the delivered bytes, including both OCR notice files.

To reproduce the worker independently, point `SCIONOS_OCR_INPUT` at a separate input directory. The original private lab path is a local fallback, not a public build requirement. Prepare these inputs before running offline:

- `node_modules/` with esbuild 0.27.3 (including its platform executable), tesseract.js 7.0.0, tesseract.js-core 7.0.0 and bmp-js 0.1.0. Use the upstream npm packages with their dependencies. These tools are not part of the root npm installation.
- `models/` with `LICENSE` and unmodified `fra`, `eng`, `deu`, `spa` `.traineddata` files from [tessdata_fast 4.1.0](https://github.com/tesseract-ocr/tessdata_fast/tree/65727574dfcd264acbb0c3e07860e4e9e9b22185). The four binaries also ship in `vendor/ocr/`.
- `models/SHA256.json` mapping the four language codes (without file extension) to the lowercase SHA-256 strings pinned in [the package validator](../validate-package.mjs).

Run `node scripts/build-ocr.mjs --check` from the project root. It builds in memory and compares each generated file without writing. Omitting `--check` replaces generated files. The [native credits](../../vendor/ocr/NATIVE-NOTICES.txt) are maintained separately and must be reviewed against the upstream core when updating. Do not simply regenerate the expected hashes after a mismatch.
