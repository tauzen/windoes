---
opened: 2026-12-31
landed: 2026-12-31
---

# F167 · Caption buttons are styled by class, without hidden glyph text

## Outcome

The Minimize, Maximize, Restore and Close buttons on window and dialog title bars draw their glyph from a class, not from their accessible name, and hold no hidden glyph text. Today the glyph rules select on `aria-label`, so changing a button's label would silently drop its glyph, and the hidden `_`, `□` and `×` characters make contrast checks report every caption button. No visible change.

## Scope

- Start at the `.ctrl-btn` rules in `windoes/styles/window.css`: they select on `ctrl-min`, `ctrl-max`, `ctrl-restore` and `ctrl-close`, and `font-size: 0` goes.
- The buttons in `windoes/window-manager/window-renderers.jsx` and `windoes/shell/Dialog.jsx` take those classes and drop their glyph text; each keeps its `aria-label`.

## Out of scope

- Caption button size, glyph art or pressed look.
- Winamp's own title-bar buttons, drawn inside its frame.

## Acceptance

- `grep -n "aria-label=" windoes/styles/window.css` and `grep -rn "font-size: 0" windoes/styles` find nothing.
- Every caption button's `textContent` is empty, and its `aria-label` is unchanged.
- At 800x600, captures of an active and an inactive window title bar, a maximised window and a dialog title bar before and after match (job folder).
- `tests/test-window-manager.js`, `tests/test-titlebar-double-click.js`, `tests/test-tooltips.js` and `tests/test-dialog-focus.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 17.
