---
opened: 2026-12-24
landed: 2026-12-26
---

# F106 · Internet Explorer and Explorer toolbars draw one ToolbarButton

## Outcome

The Internet Explorer and Explorer toolbars are drawn by one `ToolbarButton` component, and Internet Explorer's buttons get their click handlers and disabled state from React props instead of handlers attached by hand to cached elements. Users see no change. A later change to toolbar buttons then edits one place. Finding 12 in `spec/quality/2026-12-4.md`.

## Scope

- One `ToolbarButton({ id, icon, label, disabled, onClick })` in `windoes/shell/`; both toolbars render it, keeping today's ids and classes.
- Internet Explorer passes its button handlers as props; Enter in the address field joins its other key handling. The IE setup code keeps only the frame `load` listener.
- Start at the cached buttons in `windoes/ie-window.jsx`.
- Stay inside `ie-window.jsx`, `my-computer-toolbar.jsx` and the new component. Two other jobs run beside this one, on the Run dialog and the Explorer status bar; if a test outside these files fails, stop and say which.

## Out of scope

- New toolbar buttons, icons or tooltips.
- Toolbar styles.

## Acceptance

- `git grep -nE "querySelector\('#.*Btn'\)|addEventListener\('click'" windoes/ie-window.jsx` finds nothing.
- The `tb-btn` markup is written once, in `ToolbarButton`.
- 1x captures of the Internet Explorer and Explorer toolbars, at rest and with Back disabled, are byte-identical before and after.
- `tests/test-ie-address-combo.js`, `tests/test-icons.js`, `tests/test-explorer-toolbar.js` and `tests/test-ie-pages.js` pass unchanged.
