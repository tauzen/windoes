---
opened: 2026-12-06
landed: 2026-12-06
---

# F054 · Icon tests check size, not the CSS file mapping

## Outcome

The icon browser test guards that every icon draws crisp at its natural size, without restating which file each selector uses. Today it also asserts the exact file name for about 40 selectors, so every icon redraw edits the stylesheet and the test in step, and the test pins wiring rather than behaviour.

## Scope

- Keep the natural-size and loads checks for every selector; drop the file-name assertion.
- Keep a file-name check only for the app table's large and small icons, where a wrong icon is a plausible bug.
- Evidence: `spec/quality/2026-12.md`, finding 14. Starting seam: `assertNatural` in `tests/test-icons.js`.

## Out of scope

- Adding icons or changing CSS.

## Acceptance

- The test fails when an icon is scaled (for example, a `background-size` on `.task-icon`), and passes on the current tree.
- The test names no icon file outside the app table checks.

## Notes

Start after the Start menu icons change (F040) lands; it edits the same test.
