---
opened: 2026-12-08
landed: 2026-12-09
---

# F056 · The production build check catches every missing asset

## Outcome

A file that loads in development but is missing from the deployed site fails a test before it ships. Today the production check looks only at six app-icon selectors, so a toolbar icon, font or app document that breaks the same way as the app icons did (#193) still ships unseen. Evidence: `spec/quality/2026-12-2.md`, finding 1.

## Scope

- Keep the build-and-preview harness in `tests/test-production-icons.js`; rename it `tests/test-production-build.js` and update the integration list.
- Replace the selector list with a response listener: boot, open the Start menu and Programs, call each `WindoesApp.open.*` handle, and show the IE error page.
- Fail on any response with status 400 or more, and on any image, font, stylesheet or script response that comes back as HTML (the preview server answers a missing file with the page and status 200).

## Out of scope

- Winamp playback, the VirtualBoks guest boot and the file chooser.
- Fixing any asset the new check finds; report it in the PR instead.

## Acceptance

- The test fails when `appIconStyle` in `windoes/apps.js` returns the relative `url("icons/…")` it returned before #193.
- The test passes on the current tree.
- The test names the failing URL and the reason (status or HTML content type).
