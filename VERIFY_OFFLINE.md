# Offline verification

1. Run `build-standalone.bat` and open `dist/index.html` and `dist/index.self-extract.html` directly.
2. Enable offline mode in the browser developer tools and reload each local HTML file.
3. Add an HTML file or a ZIP. On desktop, also test drag and drop. If folder selection is supported, test with `tests/fixtures/03-paths-and-css`.
4. Generate and save HTML from `tests/fixture-zips/02-static-assets.zip`. Open the result directly and check that its image, stylesheet, and classic JavaScript work.
5. Load `tests/fixture-zips/04-fetch-json.zip`. Check that the app explains why conversion is blocked and still lets you save a check report. Edit the report filename, then check the saved name and contents.
6. Verify that app operations generate no HTTP(S) requests or unexpected console errors. When testing GitHub Pages, allow the initial HTML request before checking the app operations.
7. Switch languages and repeat the main flow at a phone width. Confirm that long filenames and Help fit on screen and that the bottom action remains usable. Reopen Help after closing it with ×, Escape, and an outside click or tap. Verify that inner controls and drags across the dialog edge leave Help open.

Both local variants should show the canonical favicon and header icon. The self-extracting variant should finish loading without decompression or CSP errors. The build also checks byte-for-byte restoration of the readable variant.

See [the cross-browser lab](docs/CROSS_BROWSER_LAB.md) for the device matrix and capability fallbacks.
