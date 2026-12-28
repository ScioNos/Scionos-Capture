<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Scionos Capture logo">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Capture a page. Build a document.<br>Keep your data on your device.</strong></p>

<p align="center">Annotate, combine and share screenshots in Chrome.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.6.0-blue)](RELEASE_NOTES.md) [![Checks](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![MIT License](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4)

<!-- source-version --> **1.6.0 — in preparation, unpublished.**

**[Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Source code](https://github.com/ScioNos/Scionos-Capture)** · **[Get help](https://github.com/ScioNos/Scionos-Capture/issues)**

![Scionos Capture 1.5.4 editor: image annotation and a horizontal composition preview](store-assets/screenshot-real-1-composition-v1.5.4.png)

*The screenshots in this guide show version 1.5.4 with local sample content.*

## From web page to document

To report a problem, capture each step that triggers it, number the screenshots and export them as one document. Save the project to add more details later.

| Capture precisely | Explain and compose | Find your work |
| --- | --- | --- |
| Capture a full page, the visible area, a selection, a scrolling area or a single element. | Add text, arrows and masks. Combine images with titles and captions. | Export a portable project or find it in the local library. |

**No account, telemetry or processing server.** Images and metadata stay on your device. You decide what to save and share.

## Install from the Chrome Web Store

The [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) is the only official channel for distribution and updates. [GitHub](https://github.com/ScioNos/Scionos-Capture) hosts the source code and documentation.

1. Open the listing in Chrome, check the version offered and confirm that you want to add the extension.
2. Pin Scionos Capture to the toolbar and open a regular web page.

**Compatibility.** Version 1.6.0 requires Chrome 145 or later. Keep your browser up to date. Microsoft Edge remains a secondary target.

## From screenshot to project in three steps

### 1. Capture the right area

Choose one of five modes, adjust the selection with handles or coordinates, then confirm. Element selection lets you move to a parent or child element. A **3, 5 or 10-second** delay, cancellable with **Escape**, gives you time to prepare a menu or temporary state.

Define a scrolling area with two points or the keyboard. It keeps the selected visible width and stitches supported sections vertically.

<details>
<summary>View selection tools and settings</summary>

![Adjustable selection: handles, coordinates and confirmation before capture](store-assets/screenshot-real-4-selection-v1.5.4.png)

</details>

### 2. Annotate and compose

Import or paste multiple images, reorder them and choose a vertical or horizontal layout. Add titles, captions and numbered steps. Adjust spacing, margins and background.

Draw, highlight or add arrows, shapes, text and numbered markers. Zoom in to adjust an annotation and use **Undo** and **Redo** to revisit a change.

| What you need | Options |
| --- | --- |
| An image to share | Export as PNG, JPEG or WebP, or copy the image to the clipboard. |
| A document to read | Standalone HTML report or Markdown with its images in a ZIP. |
| A PDF or printout | Download a PDF directly or print through the browser without OCR. |
| A project to resume later | Export a portable `.scionos` v2 project. You can also open v1 projects with annotations flattened into the images. |

Apply or cancel pending edits before exporting. While the file is being generated, click **Cancel** or press **Esc** to stop the export.

#### Which PDF should I choose?

Under **Export → PDF**, set the paper size (A4 or Letter), orientation, margins, scale, headers and footers. **Download PDF** creates the file directly on your device without opening the print dialog.

- **Standard PDF**: text in screenshots and annotations stays in the image. Titles, captions, headers and footers may remain searchable. Displayed source URLs can be clickable.
- **PDF with OCR**: select **Recognize text locally (OCR)** and choose one language (French, English, German or Spanish). The extension can add a searchable layer using only the final image pixels after solid masks and crops.
- **Image-only PDF**: titles, captions, headers and footers become pixels too, with no text layer or active links. This setting disables OCR and is saved in the project.

**Print (without OCR)** opens the browser’s print dialog instead, even when OCR is selected. The destination and output depend on your browser and print settings.

Scionos Capture never imports a text layer from the page (DOM). OCR is off each time the dialog opens. The project does not store the OCR setting, recognition language or results. **Image-only does not redact anything**: use a solid mask for sensitive details and check titles and sources too.

<details>
<summary>View export and layout settings</summary>

![Export dialog: PDF layout, margins, orientation and pagination](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Save and find your projects

The library keeps projects **when you explicitly save them**, even after the editor closes. Browse thumbnails, search by title or source, then reopen, rename, duplicate, export or delete a project. Wait for the save confirmation before closing the editor. Forcing it to close can interrupt the save.

Choose a retention period of **0, 7, 30 or 90 days** and a quota of **64 to 1,024 MiB** — **256 MiB** by default. **0 days** means no automatic expiration. A portable file lets you keep a separate copy outside the library.

![Local library: saved projects, actions and retention settings](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png)

## Privacy and control over your data

- **Local processing.** The extension does not send your screenshots, URLs or browsing data to ScioNos or any third party. No remote code is executed.
- **Retention.** Your chosen retention period applies to projects saved in the library. You manage any copies you export separately.
- **Sensitive information.** Blur is a visual effect. When you save a project, solid masks and crops become permanent. The extension removes annotations that touch a masked area as a precaution. After cropping, it flattens earlier annotations into the image to preserve their appearance and order.
- **Sources.** In the **Document** panel, `sanitized` removes URL query parameters and fragments by default. Choose `none` to omit sources or `full` to keep them. Credentials embedded in HTTP(S) URLs are always removed. This setting applies to projects and exports. Sources removed on save cannot be restored. Library exports always use `sanitized`, including for older projects.
- **Review before sharing.** URL paths, images, titles, captions and dates may still be sensitive. Diagnostics are local and opt-in, without telemetry.

Read the [privacy policy](PRIVACY.en.md) and [security model](SECURITY.en.md).

<details>
<summary>Understand permissions and temporary storage</summary>

| Permission | Purpose |
| --- | --- |
| `activeTab` and `scripting` | Capture the selected tab and inject tools after an explicit action. |
| `storage` | Remember language, delay and temporary associations. |
| `unlimitedStorage` | Store large images and projects locally. The library still enforces its own quota. |
| `alarms` | Clean up expired temporary data and projects whose retention period has ended. |

Capture fragments stay in local IndexedDB until assembly or cleanup after fifteen minutes of inactivity. A completed screenshot remains available while a corresponding editor is open, even after a reload. Closing the last editor deletes it. If no editor opens, the screenshot becomes eligible for cleanup fifteen minutes after creation. Cleanup may be delayed while the browser is suspended.

</details>

## What to know

- Internal browser pages and extension stores are protected against injection.
- Animated, virtualized or endless content may remain incomplete. Some fixed or `sticky` elements may vary between sections.
- The selector does not traverse iframe contents or closed shadow roots.
- PNG, JPEG and WebP imports exceeding **16 million pixels** or **16,384 px per side** are rejected before decoding instead of being reduced. The total composition limit remains **32 million pixels**. Unsupported rotations, skews and perspective transforms are explicitly rejected.
- **PDF and print**: up to 200 pages, 32 million rendered pixels and 128 MiB of PNG images in total. The direct PDF file is also limited to 128 MiB. For unsupported characters or overflowing headers or footers, shorten the text, try image-only mode or print.
- **OCR**: each page slice is limited to 6 million pixels and 12,000 px per side. Limits are 10,000 words per page, 50,000 per document and 4 MiB of estimated word data. If recognition fails, reduce the composition or retry without OCR.
- Recognition can be slow, miss or invent words, or find no text, especially on textured backgrounds. Check the language and compare the text with the image. Reading order, selection and copying can vary with the layout and PDF viewer.

## Develop and contribute

The interface and help are available in **French, English, German and Spanish**. The project uses Manifest V3. The extension bundles PDFKit, the Noto Sans font, Tesseract (WebAssembly) and all four language models.

Bundled component licenses: [PDFKit](vendor/THIRD-PARTY-NOTICES.txt) · [Noto Sans](vendor/NotoSans-LICENSE.txt) · [Tesseract.js / tessdata_fast](vendor/ocr/THIRD-PARTY-NOTICES.txt) · [WebAssembly](vendor/ocr/NATIVE-NOTICES.txt).

Use **Node.js `^22.24.0 || >=24.24.0`** for development and testing. We recommend **Node.js 24.24 or later**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` checks syntax, lint, HTML, unit tests, translations, packaging and browser/accessibility regressions. `npm run test:native` tests all five modes in installed Chrome and Edge with real captures and disposable profiles, without using personal profiles. `npm run package` generates the archive and its checksum in `dist/`.

`npm run test:performance:tiling` measures bitmap opens and direct PDF export time on synthetic images without a private corpus.

<!-- local-package --> Local archive: `scionos-capture-v1.6.0.zip` · SHA-256: `scionos-capture-v1.6.0.zip.sha256`.

<details><summary>Version 1.5.4 history</summary>

GitHub release published: `scionos-capture-v1.5.4.zip` · SHA-256: `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d`. Version 1.5.4 is also published on the Chrome Web Store (listing updated on December 15, 2026).

</details>

[Contribute](CONTRIBUTING.en.md) · [Changelog](CHANGELOG.en.md) · [Release notes](RELEASE_NOTES.md) · [Report an issue](https://github.com/ScioNos/Scionos-Capture/issues) · [Report a vulnerability](SECURITY.en.md)

---

Developed by **eyelo SA, Switzerland**, under the **ScioNos** brand. [Website](https://scionos.ch) · [Contact](mailto:info@eyelo.ch) · [MIT License](LICENSE)
