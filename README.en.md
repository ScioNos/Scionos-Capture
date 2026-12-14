<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Scionos Capture logo">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Capture a page. Build a document.<br>Keep your data on your device.</strong></p>

<p align="center">Annotate, combine and share screenshots in Chrome and Microsoft Edge.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.5.4-blue)](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) [![Checks](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![MIT License](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome and Edge](https://img.shields.io/badge/Chrome_%26_Edge-Manifest_V3-4285F4)

**[Download version 1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4)** · December 14, 2026 · **[View the Chrome Web Store listing](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Get help](https://github.com/ScioNos/Scionos-Capture/issues)**

![Scionos Capture 1.5.4 editor: image annotation and a horizontal composition preview](store-assets/screenshot-real-1-composition-v1.5.4.png)

*The screenshots in this guide show version 1.5.4 with local sample content.*

## From web page to document

To report a problem, capture each step that triggers it, number the screenshots and export them as one document. Save the project to add more details later.

| Capture precisely | Explain and compose | Find your work |
| --- | --- | --- |
| Capture a full page, the visible area, a selection, a scrolling area or a single element. | Add text, arrows and masks. Combine images with titles and captions. | Export a portable project or find it in the local library. |

**No account, telemetry or processing server.** Images and metadata stay on your device. You decide what to save and share.

## Install from GitHub

**Minimum browser version** — Google Chrome 106 or Microsoft Edge 106.

1. Download [`scionos-capture-v1.5.4.zip`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip) and [`scionos-capture-v1.5.4.zip.sha256`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip.sha256) from the [v1.5.4 release](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4).
2. Compare the ZIP’s SHA-256 checksum with the one in the `.sha256` file. If they match, extract the ZIP to a folder you can keep in place.
3. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Pin Scionos Capture to the toolbar and open a regular web page.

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
| A printed version | Print/PDF, with margins, orientation, scale and headers/footers. |
| A project to resume later | Export a portable `.scionos` v2 project. You can also open v1 projects with annotations flattened into the images. |

Apply or cancel pending edits before exporting. While the file is being generated, click **Cancel** or press **Esc** to stop the export.

#### What text can I search in a PDF?

Text in screenshots and annotations is part of the image. Scionos Capture does not add a text layer from the web page (DOM) or run optical character recognition (OCR). Imported images and reopened projects do not add a source text layer either.

- **By default**, titles and captions you add to the document, as well as headers and footers, may remain searchable.
- Under **Export → PDF**, select **Image-only PDF** to turn these elements into images too. The project saves this setting. Visible information remains legible, so cover sensitive details with a solid mask before exporting.

<details>
<summary>View export and layout settings</summary>

![Export dialog: PDF layout, margins, orientation and pagination](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Save and find your projects

The library keeps projects **when you explicitly save them**, even after the editor closes. Browse thumbnails, search by title or source, then reopen, rename, duplicate, export or delete a project.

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

## Develop and contribute

The interface and help are available in **French, English, German and Spanish**. The project uses Manifest V3 and has no external JavaScript runtime dependencies.

Use **Node.js `^22.22.0 || >=24.8.0`** for development and testing. We recommend **Node.js 24.8 or later**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` checks syntax, lint, HTML, unit tests, translations, packaging and browser/accessibility regressions. `npm run test:native` tests all five modes in installed Chrome and Edge with real captures and disposable profiles, without using personal profiles. `npm run package` generates the archive and its checksum in `dist/`.

<!-- local-package --> Local archive: `scionos-capture-v1.5.4.zip` · SHA-256: `scionos-capture-v1.5.4.zip.sha256`.

[Contribute](CONTRIBUTING.en.md) · [Changelog](CHANGELOG.en.md) · [Release notes](RELEASE_NOTES.md) · [Report an issue](https://github.com/ScioNos/Scionos-Capture/issues) · [Report a vulnerability](SECURITY.en.md)

---

Developed by **eyelo SA, Switzerland**, under the **ScioNos** brand. [Website](https://scionos.ch) · [Contact](mailto:info@eyelo.ch) · [MIT License](LICENSE)
