---
opened: 2026-12-27
landed: 2026-12-26
---

# F118 · Tests read scheme and tab lists from the page and share Display Properties helpers

## Outcome

The browser tests read the colour scheme names and the Display Properties tabs from the page, so a new scheme or tab is tested without editing a list in a test. Opening Display Properties and reading image pixels each have one test helper. Users see no change. Finding 13 in `spec/quality/2026-12-5.md`.

## Scope

- `tests/test-colour-schemes.js` and `tests/test-display-properties.js` read their lists from the DOM instead of copying them.
- `openDisplayProperties(page)` and an image-rows reader live in `tests/helpers/test-harness.js`, and the three Display Properties tests use them.
- The Start root label order is asserted once, in `tests/test-access-keys.js`; the copy in `tests/test-start-menu.js` goes.
- Start at the copied lists at the top of the two tests.
- Stay inside the harness and those four test files.

## Out of scope

- Shell code changes.
- New test coverage.

## Acceptance

- `git grep -nE "const SCHEMES|const TABS" tests` finds nothing.
- Each of `test-colour-schemes.js`, `test-display-properties.js`, `test-desktop-background.js`, `test-start-menu.js` and `test-access-keys.js` passes.
- With a seventh scheme id added to the Scheme list in a scratch copy, `test-colour-schemes.js` checks it without any test edit; the run log is in the job folder.
