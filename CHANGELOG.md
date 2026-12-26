# Changelog

## [1.0.7] - 2026-12-26

- Reject empty start pages before packaging and offer a different HTML file. Keep the previous project on an empty single-file selection.

## Unreleased

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

## [1.0.6]

### Fixed

- Close Help when clicking or tapping outside it. Close and Escape still work, and dragging across the edge or using a control inside does not dismiss Help.

## [1.0.5] - 2026-12-03

### Fixed

- Preserve references after quoted `>` characters, handle HTML character references, and skip HTML comments during checks.
- Preserve CSS import layers and supports conditions, and preserve already-embedded CSS and classic JavaScript. Check embedded JavaScript for the same runtime dependencies as inline scripts.
- Read declared HTML encodings such as Shift_JIS and export UTF-8.
- Correct offline download links, keyboard tab order, and reduced-motion scrolling.

### Changed

- Simplify the file picker layout and icons. At mobile widths, show a tap target for choosing HTML or ZIP.
- Move version, build time, and the full MIT license to About this app. On desktop, the footer links to GitHub.
- Publish both standalone HTML variants to GitHub Releases when a new version reaches `main`.

### Added

- Local UTF-8 diagnostic reports for all three analysis states, with editable sanitized `.txt` filenames, Japanese/English explanations, counts, and existing technical details.
- Report availability tied to the current completed analysis; busy, replacement, entry-change, clear, and late-result guards. Source file bodies and inline data/script URL payloads are excluded, and reports carry a static-analysis/privacy notice.

### Fixed

- Inline JavaScript findings now point to the matching statement in the original HTML, including multiline script opening tags, multiple blocks, LF/CRLF, and import/export separator offsets.

### Test maintenance

- Fail fast after each Node test command in the existing validation/Pages regression steps so a later success cannot mask an earlier failure; jobs, triggers, runtimes, and permissions are unchanged.

- Replaced stale v1.0.0 assertions in the cross-browser/drop tests with checks tied to the actual app config and version UI; preserved behavioral assertions.
- Renamed three committed mojibake fixture paths to `猫.png`, `猫@2x.png`, and `背景.svg`, preserving their exact bytes and restoring the existing Japanese-path analyzer/package/verification coverage.
- Added focused source-location and report VM tests, included by the existing analyzer and UX suites. Browser downloads, direct `file://` use, responsive behavior, and network activity are checked separately in Chromium.

## [1.0.4] - 2026-10-11

### Fixed
- Lock the background document while Help or a confirmation dialog is modal.
- Keep confirmation Close controls fixed while the message and action buttons scroll within short viewports, with smartphone safe-area padding.
- Preserve the existing Help layout, local-processing shield, and all clear/discard/cancellation behavior.
- Localize the `zip-invalid` primary error in Japanese and English while retaining its technical code/detail and the existing atomic replacement behavior.

### Tests
- Add dialog layout and Japanese/English action regressions to the canonical repository check.
- Extend the existing diagnostic-report/UX regression with valid ZIP → create → discard/recreate → invalid replacement → recovery in both languages, preserving valid input/output and report eligibility rules.

## [1.0.3] - 2026-10-09

### Fixed
- Normalize the canonical app icon to `#16624f` with exact 25% background corner radii, preserving existing artwork and padding.
- Keep the app header, favicon, and generated standalone variants synchronized.

## [1.0.2] - 2026-10-07

- Standardized the header EN / JA language targets with localized target-language accessible labels and tooltips; preserved the privacy wording and layout.
- Synchronized the visible `v1.0.2` version and help release copy with the canonical config.
- The full default build now refreshes the catalog public `offline-web-packager.html`; explicit or configured alternative output and readable-only builds leave it untouched.
- Added header language/state/version regression tests and public-root build/variant guards.

## [1.0.1] - 2026-10-02

### Fixed

- Aligned the canonical SVG favicon with the Browser Kitty brand color `#16624F`; the standalone build now embeds the same corrected icon for both the browser favicon and header icon.
- Aligned the application header with the current `htmlapps-template` header treatment, including desktop width/alignment, language/help actions, and compact mobile behavior.

### Verified

- Updated release/version regression checks to v1.0.1.
- Added a regression check that rejects the legacy favicon color `#036a53`.

## [1.0.0] - 2026-09-25

### Changed

- Restored the simple heading treatment and removed the extra hero chips introduced during the v0.8.2 UX refresh.
- Removed all UI gradients; the release UI uses solid surfaces, borders, spacing, and the Browser Kitty brand color instead.
- Kept the clearer input guidance, clickable Drag & Drop area, refined result actions, and other v0.8.2 usability improvements.
- Updated Japanese / English release copy, README screenshots, and formal-release metadata.

### Verified

- Ran Foundation, Analyzer, Packager, Resolver, Verification, UX, Performance, Cross-browser, Drag & Drop, and i18n regression suites.
- Rebuilt and checked readable standalone HTML and self-extracting HTML with `connect-src 'none'`.
- Confirmed favicon / header icon consistency, no unresolved build placeholders, no UI gradients, and no horizontal overflow at a 390 px mobile viewport.

## v0.8.2

- UX refresh: friendlier input flow, cleaner summary cards, improved helper guidance, and a more polished generated-result screen.
- Visual refresh: warmer hero card, refined panels, and more consistent button/card styling without becoming overly flashy.

## v0.8.1

- Fixed direct HTML/ZIP drag & drop when the standalone app is opened via `file://` by preferring the dropped `File` object instead of `FileSystemFileEntry.file()`.
- Made the drag & drop area clickable and keyboard-operable for choosing HTML or ZIP files.
- Added a clear fallback message for folder drag & drop when the browser blocks legacy entry traversal under `file://`.
- Fixed the generated-result verification icon/layout so the success check can never expand to fill the panel.

## [0.8.0] - 2026-09-25

### Added

- Added browser capability detection for folder selection, directory Drag & Drop, DEFLATE ZIP extraction, Blob URL saving, and the anchor `download` attribute.
- Added support for both `DataTransferItem.getAsEntry()` and `webkitGetAsEntry()` directory-drop paths.
- Added a new-tab save fallback when the browser cannot use the anchor `download` attribute.
- Added `tests/browser-smoke.html` for direct `file://` browser checks and an in-memory analyze → package → verify smoke test.
- Added `tests/cross-browser.test.cjs` and required it in CI / repository checks.
- Added `docs/CROSS_BROWSER_LAB.md` with a reproducible Chrome / Edge / Safari / Firefox / Android / iOS manual regression matrix.

### Changed

- Folder input is disabled when the browser cannot preserve folder-relative paths; the UI recommends ZIP instead of silently flattening the hierarchy.
- DEFLATE ZIP support now probes `DecompressionStream('deflate-raw')`, `Blob.stream()`, and `Response` before extraction.
- Help now reports browser-specific availability for folder selection, compressed ZIP extraction, and generated-HTML saving.

## [0.7.0] - 2026-09-25

### Added

- Added v0.7.0 large-input safeguards: 50 MB per file, 100 MB total input, and 2,000 files.
- Added ZIP preflight limits for uncompressed size, file count, and suspicious compression ratios before extraction.
- Added progress reporting for ZIP inspection/extraction, analysis, asset embedding, and post-build verification.
- Added cancellation for ZIP extraction and HTML creation.
- Added a generated-result discard action so the output HTML string can be released while keeping inputs loaded.
- Added `tests/performance.test.cjs` and required it in GitHub Actions / repository checks.

### Changed

- Kept the refreshed ZIP icon shape but restored the same Browser Kitty brand-color treatment used by the other input icons.
- Help and release metadata now describe the v0.7.0 Performance / Large Inputs stage.

All notable changes to this project are documented in this file.

## [0.6.0] - 2026-09-25

### Added

- Four-step workflow indicator for **Add files → Check → Create HTML → Save**.
- Mobile bottom action bar that keeps the current primary action reachable without covering page content.
- Dedicated `aria-live` status announcements for analysis results, output completion, errors, and save actions.
- UX regression checks for responsive actions, focus targets, touch targets, and the refreshed HTML / ZIP input icons.

### Changed

- Refreshed the HTML and ZIP input icons with clearer file / code and archive / zipper metaphors.
- Improved mobile spacing, 44 px header touch targets, dialog scrolling, safe-area handling, and long-content behavior.
- Improved focus management after analysis, errors, output creation, help dialog use, and mobile result navigation.
- The Drag & Drop surface is no longer exposed as a keyboard button; keyboard users use the explicit HTML / ZIP / Folder buttons instead.
- Help copy and release metadata now describe the v0.6.0 Mobile / UX / Accessibility stage.

## [0.5.0] - 2026-09-25

### Added

- Post-build verification that re-analyzes generated HTML before it is offered for saving.
- Embedded CSS verification for unresolved local / external `@import` and `url(...)` references.
- Dependency coverage verification that compares source-analysis dependencies with the files actually embedded.
- Completion-state verification message that reports factual post-build checks without claiming the generated HTML is safe.
- Dedicated verification regression tests required by GitHub Actions and repository checks.
- New Offline Web Packager favicon / header icon artwork supplied for this app.
- Detection for links to separate local files that would otherwise remain outside the one-file output.

### Fixed

- Rewrite same-page links such as `index.html#details` to `#details` so they remain valid after the output filename changes.

### Changed

- Header descriptor now says `Webページを1つのHTMLへ` / `Web pages into one HTML`; the existing fully-local badge is unchanged.
- Packaging progress now includes the post-build verification step.
- Blocking verification findings prevent the normal Save HTML output path.

## [0.4.0] - 2026-09-25

### Added

- End-to-end packaging regression for fixture 03 with nested CSS imports / URLs, parent and root-relative paths, URL-encoded and Japanese filenames, query / fragment suffixes, and `srcset`.
- Dedicated resolver regression tests for deep paths, local `<base>` resolution, out-of-root rejection, SVG fragments, and `srcset` containing existing data URLs.

### Fixed

- Preserve resource fragments such as SVG `#view` / `#paint` after local assets are converted to data URLs.
- Parse `srcset` candidates without splitting commas that belong to an existing data URL.

### Changed

- CI and repository checks now include the Path & CSS Resolver regression suite.
- Updated help, README, product specification, and release metadata for v0.4.0.

## [0.3.0] - 2026-09-24

### Added

- Core single-HTML packager for analyzer-approved static pages.
- Data-URI embedding for local classic JavaScript, images, favicon, fonts, and supported static media.
- CSS packaging that embeds local `url(...)` assets before the stylesheet is embedded.
- Create → complete → Save HTML UI with generated filename, output size, embedded-file count, and runtime-behavior notice.
- Packager regression tests for fixtures 01 / 02 and a guard that refuses blocked input.

### Changed

- Enabled **Create HTML** only when the analyzer result is `convertible`.
- Updated help, README, product specification, and CI regression steps for the Core Packager stage.

## [0.2.0] - 2026-09-24

### Added

- Static dependency analyzer that follows the selected start HTML through local CSS, classic JavaScript, images, fonts, favicon, media, `srcset`, CSS `@import`, and CSS `url()` references.
- Path resolution for `../`, root-relative URLs, URL-encoded filenames, query / fragment suffixes, nested CSS paths, and Japanese filenames.
- Three-state diagnostics UI: can be combined, review needed, or cannot be made into one file as-is.
- Missing-file, case-mismatch, external-resource, external-link, ES Modules, dynamic import, `import.meta`, fetch/XHR, Worker, WASM, Service Worker/PWA, local iframe, multi-page, CSP, and dynamic-resource detection.
- Plain-language Japanese / English explanations with expandable technical details.
- Analyzer regression tests: fixtures 01–03 convertible and 04–10 blocked with concrete reasons.

### Changed

- Updated the main UI and help content from input-only foundation wording to analyzer / diagnostics wording.
- Kept Create HTML disabled until v0.3.0 so unsupported or incomplete output is never presented as successful.

## [0.1.0] - 2026-09-24

### Added

- HTML, ZIP, and folder input with Drag & Drop.
- In-memory virtual file system with normalized relative paths.
- ZIP central-directory parsing, STORE / DEFLATE extraction, CRC32 verification, and common-root stripping.
- ZIP path traversal, absolute path, symlink, encryption, ZIP64, multi-disk, unsupported-method, malformed-data, and duplicate-path rejection.
- Start HTML auto-detection with manual candidate selection.
- Japanese / English responsive UI and help content.
- Fully local app runtime with `connect-src 'none'`; loaded HTML / JavaScript is not executed.
- Foundation regression fixtures 01–10 and malicious ZIP traversal fixture.
