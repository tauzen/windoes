---
opened: 2026-12-28
landed: 2026-12-29
---

# F145 · The Internet Explorer tests share one fake web

## Outcome

The Internet Explorer browser tests use one shared fake web and one set of helpers from the test harness, so a change to how IE loads pages edits one place. Tests only.

## Scope

- `tests/helpers/test-harness.js` gains the shared helpers the review names (fake outside sites, site host, blank IE, frame URL that waits with `page.waitForFunction`).
- `tests/test-ie-pages.js`, `tests/test-ie-links-band.js` and `tests/test-shell-text-fields.js` use them and drop their copies.

## Out of scope

- Product code.
- New test cases.

## Acceptance

- `grep -ln "function siteHost" tests/*.js` finds no test file.
- The three tests pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 19.
