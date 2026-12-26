# Scionos Capture privacy policy

[Français](PRIVACY.md) · [English](PRIVACY.en.md) · [Español](PRIVACY.es.md) · [Deutsch](PRIVACY.de.md)

**1.6.0 — in preparation, unpublished.**

The [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) is the only official channel for distribution and updates. [GitHub](https://github.com/ScioNos/Scionos-Capture) hosts the source code and documentation.

**Scionos Capture processes your data on your device.** The extension sends no screenshots, projects, URLs or browsing data to eyelo SA, ScioNos or third parties. It requires no account and uses no advertising, telemetry or remotely hosted libraries.

## What the extension uses

You start each capture of the active tab and can cancel the countdown. The extension uses visible pixels and the page layout to determine the selection and stitch together successive views as the page scrolls. It records the page title and URL at the start of capture, along with the capture date and time.

Neither the project nor the PDF includes a text layer from the captured page’s document structure (DOM), even when you reopen an older project. The extension does not reuse earlier text blocks.

Optical character recognition (OCR) is optional and off each time the export dialog opens. It runs entirely on your device using the bundled engine and models. OCR receives only the final composition pixels after solid masks and crops, never the original image before those edits. Words and their positions are processed in memory solely for the requested PDF. The extension sends no images or recognized text and keeps no separate copy of the result.

The editor processes the images you import or paste, the projects you open and the content of your document, including annotations, titles, captions, steps, sources and dates. It copies an image to the clipboard only at your request.

Local diagnostics are off by default. If you explicitly enable them, the extension keeps technical details in memory, such as processing stages, timings, dimensions and data sizes. Diagnostics exclude page content, images and URLs. No report is sent.

## Storage and retention

The browser stores temporary captures and the library in its local database (IndexedDB).

- **Capture fragments** are deleted after assembly or after 15 minutes of inactivity.
- **The capture and its metadata** remain available while any associated editor tab is open, even after a reload or more than 15 minutes. The extension deletes them when you close the last associated tab. A capture without an editor becomes eligible for cleanup 15 minutes after creation.
- **Library projects** are saved at your request, including images, annotations, settings, metadata and thumbnails. By default, projects do not expire (0 days). You can choose 7, 30 or 90 days. The new period applies to future saves and updates. Existing expiry dates stay the same. The extension automatically deletes expired projects. You can set the quota from 64 to 1,024 MiB. The default is 256 MiB.
- **Preferences** for the library are stored in IndexedDB. The language and capture delay (0, 3, 5 or 10 seconds) are stored in `chrome.storage.local`. The link between the editor tab and its capture lasts only for the browser session (`chrome.storage.session`).

If the browser is suspended, cleanup may be delayed until it wakes up. The extension checks open tabs and expiry dates again when it resumes or restarts.

## Projects and exports

In the **Document** panel, **Saved sources and links** applies to projects and exports. It leaves the URL in the temporary capture unchanged. The project saves this choice and PDF layout settings, including image-only mode. It does not store the OCR setting, recognition language or results.

- `sanitized` (default) removes the URL query string and fragment.
- `none` excludes sources and links.
- `full` keeps the query string and fragment.

The extension keeps only HTTP(S) URLs and always removes embedded usernames and passwords. Exports directly from the library always use `sanitized`. Changing the setting cannot recover information removed from a saved project or change earlier copies.

Apply or cancel pending edits before saving or exporting.

**Use a solid mask to hide confidential information.** Blur is a visual effect. When you save to the library or a `.scionos` file, solid masks and crops become permanent in the saved copy. A mask removes earlier annotations it overlaps. Cropping flattens earlier annotations into the image. Other annotations may remain editable.

### PDF and printing

- **Standard PDF**: text in screenshots and annotations stays in the image. Titles, captions, headers and footers may remain searchable. The document title is also included in the metadata, and displayed sources may be active links.
- **PDF with OCR**: the direct PDF can also contain an invisible layer of recognized text that can be searched or extracted. It may include sensitive details visible in images, even with `none`, and may contain errors or omissions. Anyone who receives the PDF also receives this layer.
- **Image-only PDF**: titles, captions, headers and footers become pixels too. The extension disables OCR and adds no text layer, active links or document title metadata to the direct PDF. Visible information remains legible, and the filename can still include the title.
- **Print (without OCR)**: the extension opens the browser’s print dialog without running OCR. Check the selected destination and any information the browser or print service may add.

Before sharing a project, an export (PNG, JPEG, WebP, HTML, Markdown/ZIP or PDF) or a printout, check the images, URL paths, titles, captions and dates. They can reveal personal information even without a link.

## Deletion and backups

You can delete individual projects or clear the library. To remove the extension’s data, use your browser’s extension manager or uninstall Scionos Capture.

To keep a backup, export the project as a `.scionos` file and check that the download finished. Cleanup and uninstallation leave separately saved files in place. You decide where to keep them, whom to share them with and when to delete each copy.

## Publisher and contact

**eyelo SA** (UID CHE-108.174.302), Canton of Vaud, Switzerland, publishes Scionos Capture under the [ScioNos](https://scionos.ch) brand.

For privacy questions, email [info@eyelo.ch](mailto:info@eyelo.ch). To report a vulnerability, use only the [reporting procedure](SECURITY.en.md).

*1.5.4 history — Published on GitHub on December 14, 2026; version 1.5.4 shown on the Chrome Web Store listing, updated on December 15, 2026.*
