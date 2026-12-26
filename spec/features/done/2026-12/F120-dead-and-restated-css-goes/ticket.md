---
opened: 2026-12-27
landed: 2026-12-26
---

# F120 · Dead and restated CSS goes

## Outcome

Style rules that have no effect or copy another rule are removed, so a later style change edits one place. Users see no change. Finding 11 in `spec/quality/2026-12-5.md` lists them: a caption-button colour the glyph never uses, headless-window rules that restate defaults, a status panel width both users override, a task-button font weight, a restated Quick Launch display, a copied touch taskbar height and a stale status-bar comment.

## Scope

- Remove or merge each rule finding 11 names.
- The touch desktop icon area reads `--taskbar-height` instead of a copied number.
- Start at `.ctrl-btn` in `windoes/styles/window.css`.
- Stay inside `window.css`, `taskbar.css`, `responsive.css` and `windows-ie.css`.

## Out of scope

- Moving controls into a shared controls sheet (finding 4).
- Any visible change.

## Acceptance

- Each line finding 11 names is gone or merged; `git grep -n "100vh - 50px" windoes/styles` finds nothing.
- 1x captures at 800x600 of a window with caption buttons, Internet Explorer with its status bar, My Computer with its status bar and the taskbar with Quick Launch are byte-identical before and after.
- A 1x capture of the touch desktop at 568x320 is byte-identical before and after.
- `tests/test-window-manager.js`, `tests/test-touch-layout-text.js`, `tests/test-explorer-status-icon.js` and `tests/test-desktop-responsive.js` pass.
