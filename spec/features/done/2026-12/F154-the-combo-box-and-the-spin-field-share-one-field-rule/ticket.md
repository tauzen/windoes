---
opened: 2026-12-31
landed: 2026-12-31
---

# F154 · The combo box and the spin field share one field rule

## Outcome

The drop-down combo and the spin field (the Screen Saver tab's Wait field) are drawn by one field rule and one arrow-button rule, so a later fix to either edits one place. One visible change: the focused Wait field no longer draws the browser's focus ring, as in Windows 98.

## Scope

- Start at `.combo` and `.spin-field` in `windoes/styles/controls.css`: one frame and field rule, with `outline: none`; one base, disabled and pressed rule for both arrow buttons, each keeping its size and mask.
- A named flat edge, `--edge-flat`, in `windoes/styles/base.css` replaces the three hand-written `inset 0 0 0 1px var(--button-shadow)` edges.
- The toolbar drop arrow in `windoes/styles/window.css` reads the same down-triangle mask.

## Out of scope

- The look of either control, except the focus ring.
- The IE address combo's own list.

## Acceptance

- `grep -c "inset 0 0 0 1px var(--button-shadow)" windoes/styles/*.css` totals 1, in `base.css`.
- The down-triangle data URI occurs once in `windoes/styles`.
- The focused `#displayWait` has `outline-style: none`; a check in `tests/test-display-properties.js` fails on the old code.
- `tests/test-colour-schemes.js`, `tests/test-display-properties.js` and `tests/test-explorer-toolbar.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 10.
