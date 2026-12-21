---
opened: 2026-12-19
landed: 2026-12-21
---

# F088 · Tests share one pixel reader and do not copy icon file names

## Outcome

Browser tests read screenshot pixels through one harness helper and check icons by what a user sees, not by file name. Today the decode is written four times, the chrome colours twice, and one test asserts icon file names that the icon tests stopped asserting. Nothing a user sees changes.

## Scope

- Finding 11 in `spec/quality/2026-12-4.md` names each copy.
- One `capturePixelRows(page, clip)` and one `CHROME_COLOURS` in `tests/helpers/test-harness.js`; the four readers use them.
- The Explorer toolbar test checks that a disabled icon differs from its rest image at natural size 20, not its file name.
- Move the taskbar grip check from `tests/test-start-menu.js` to `tests/test-taskbar-menu.js` and drop the duplicate root-order check; stop exporting `printSummary` and `DEFAULT_BOOT_TIMEOUT_MS`.
- Start at `tests/helpers/test-harness.js`.
- Edit only the Touches list of finding 11. Other jobs own `tests/test-window-manager.js`, `tests/test-paint-app.js`, `tests/test-popup-menus.js`, the config unit test and all product code.

## Out of scope

- New test coverage.
- Product code.

## Acceptance

- `grep -n "\-20-disabled.png\|-20-grey.png\|createImageBitmap" tests/*.js` finds nothing outside the harness.
- The seven tests named in finding 11 pass.
- Each changed check still fails on a deliberately broken copy of the code it guards (one run per check, logs in the job folder).
