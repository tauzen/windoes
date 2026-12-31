---
opened: 2026-12-31
landed: 2026-12-31
---

# F158 · Flat toolbar buttons share one rule, and Quick Launch buttons sink when pressed

## Outcome

The flat buttons of the shell (menu bar items, Links band buttons and chevron, toolbar buttons, Quick Launch buttons) get their shared look, hover edge and pressed edge from one rule. One visible change: a pressed Quick Launch button sinks, as the other flat buttons already do and as in Windows 98.

## Scope

- Start at `.tb-btn` in `windoes/styles/window.css` and `.ql-btn` in `windoes/styles/taskbar.css`: one grouped rule for the shared declarations, one for hover, one for pressed or open (`:active`, `[aria-expanded='true']`).
- Each class keeps its own size; a disabled toolbar button keeps no edges.

## Out of scope

- Button sizes, icons or glyphs.
- Push buttons and task buttons.

## Acceptance

- `grep -c "var(--edge-thin-raised)" windoes/styles/window.css windoes/styles/taskbar.css` totals 2.
- A pressed Quick Launch button draws the thin sunken edge; a browser test checks it and fails on the old code.
- `tests/test-explorer-toolbar.js`, `tests/test-ie-links-band.js`, `tests/test-band-grips.js` and `tests/test-tooltips.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 13.
