// Single source of truth for the files included in the release ZIP.
// Imported by scripts/package.mjs and scripts/validate-package.mjs so the
// allow-list cannot drift between packaging and validation.
export const RELEASE_ZIP_FILES = [
  'LICENSE',
  'pdf-worker.js', 'vendor/pdfkit.js', 'vendor/NotoSans-Regular.ttf',
  'vendor/NotoSans-LICENSE.txt', 'vendor/THIRD-PARTY-NOTICES.txt',
  'ocr-layout.js', 'ocr-local.js', 'vendor/ocr/worker.js', 'vendor/ocr/core.js',
  'vendor/ocr/core.wasm', 'vendor/ocr/THIRD-PARTY-NOTICES.txt', 'vendor/ocr/NATIVE-NOTICES.txt',
  ...['fra', 'eng', 'deu', 'spa'].map(lang => `vendor/ocr/${lang}.traineddata`),
  'manifest.json', 'background.js', 'capture-store.js', 'capture-utils.js', 'capture-content-utils.js', 'content-dom.js', 'content-transfer.js', 'content-selection.js', 'content-capture.js', 'content.js',
  'editor.html', 'editor-operations.js', 'composition-utils.js', 'composition-export.js', 'annotation-model.js', 'editor.js', 'library.html', 'library.js', 'help.html', 'help.js', 'i18n.js', 'popup.html', 'popup.js',
  'images/icon16.png', 'images/icon48.png', 'images/icon128.png',
  ...['fr', 'en', 'es', 'de'].map(locale => `_locales/${locale}/messages.json`),
  ...['fr', 'en', 'es', 'de'].map(locale => `images/flags/${locale}.svg`)
];
