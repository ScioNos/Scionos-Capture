# Contributing to Scionos Capture

[Français](CONTRIBUTING.md) · [English](CONTRIBUTING.en.md) · [Español](CONTRIBUTING.es.md) · [Deutsch](CONTRIBUTING.de.md)

Never attach screenshots containing personal data, credentials, or secrets.

1. Create a `fix/...`, `feat/...`, or `docs/...` branch.
2. Use Node.js 24.24+ and run `npm ci`.
3. Do not load npm dependencies at runtime. Document the origin, licenses and hashes of bundled assets and justify development dependencies.
4. Run `npm run verify` before opening a pull request.
5. Reload and manually test the extension in Chrome and Edge.

Test all five capture modes, including the scrolling area's two points, scrolling, partial slices, and geometry fields. Also cover tall and wide pages, DPR, tab switching, Undo/Redo, crop, mask, copy, PNG/PDF, zoom, keyboard access, and all four languages. Add every new string to all `_locales/*/messages.json` files. Keep manifest permissions minimal, documented, and validated.

Development and test dependencies require Node.js `^22.24.0 || >=24.24.0`; Node.js 24.24+ is recommended. PDF.js 6.5.438 is used only for PDF extraction tests. CI checks Node.js 22.24.0, 24.24.0 and 26.15.1. On Node.js 24.24.0, `npm audit --audit-level=high` fails CI for high or critical security advisories, including those affecting development dependencies.

Use Node.js 24.24.0 with npm 11.21.3 to regenerate lockfiles. The [OCR build](scripts/ocr-src/BUILD.md) is separate from the root installation. Review Node.js 22 support before its scheduled end of life in April 2027.

Local version preparation: `npm run version:sync -- 1.6.0 --unreleased`; in PowerShell: `npm.cmd run version:sync -- 1.6.0 --unreleased`. This command also changes package version files; run it only as part of their coordinated update.

Apply or cancel pending edits before any export. Blur remains a visual effect; use a solid mask for secrets. Translated and scaled capture containers are supported. Unsupported rotations, skews and perspective transforms produce an explicit error.

`npm run test:native` checks all five modes in installed Chrome and Edge, using real captures and temporary profiles. The extension action grants `activeTab`; personal profiles are not used.

Before publishing, run `npm run verify:release` on Windows with Chrome, Edge and PowerShell 7 installed. This supplements CI with native capture and interruption tests, plus performance, PDF and memory measurements. Record the browser versions and results for the package under review.
