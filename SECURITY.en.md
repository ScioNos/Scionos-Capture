# Security

[Français](SECURITY.md) · [English](SECURITY.en.md) · [Español](SECURITY.es.md) · [Deutsch](SECURITY.de.md)

## Supported versions

Version 1.6.0 (`1.6.x`) is in preparation. For existing installations, use the latest Chrome Web Store update.

The [GitHub release v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) has been published since December 14, 2026. The [public Chrome Web Store listing](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) showed version 1.5.4, updated on December 15, 2026, during the December 23, 2026 verification.

## Reporting a vulnerability

Do not open a public issue for a security vulnerability. Use [private GitHub vulnerability reporting](https://github.com/ScioNos/Scionos-Capture/security/advisories/new) or contact `info@eyelo.ch` with the version, impact, reproduction steps, and a non-destructive proof of concept if available.

We aim to acknowledge reports within 3 business days and provide an initial assessment within 7 business days. Coordinated disclosure follows the availability of a fix.

Captures, including scrolling-area tiles, remain in the local extension origin. No remote script runs and scrolling capture adds no permission. Orphaned captures expire after fifteen minutes and are purged on the next wake if the browser was suspended. Use a solid mask for secrets; blur is not cryptographic deletion.

Native captures provide no DOM-derived source text layer: the API does not prove its correspondence with the pixels. Imported images and reopened projects do not restore a reliable source text layer. User annotation text is rendered into pixels; titles, captions and page bands may remain searchable outside “Image-only PDF” mode. This option is saved in project settings and rasterizes headers and footers too. The image remains present; protect confidential pixels with a solid mask, as blur is only a visual effect.

Direct PDF export uses bundled PDFKit and a local font. Optional OCR runs in a local worker using WebAssembly, enabled by `wasm-unsafe-eval`, on final pixels after solid masking and cropping. Recognized words can be extracted from the PDF but are not stored in the project or library. Also review titles, file names and URLs before sharing.
