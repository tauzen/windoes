---
opened: 2026-12-27
landed: 2026-12-26
---

# F116 · Embossed text, the vertical etched line and the sheet button row each have one home

## Outcome

Greyed embossed text, the toolbar's vertical etched separator and the property-sheet button row each come from one rule, so a later change to any of them edits one place. Users see no change. Today the embossed-text pair is written five times, the separator is the last hand-drawn two-colour border bevel, and two sheets repeat the same button-row rule. Finding 3 in `spec/quality/2026-12-5.md`.

## Scope

- The shared greyed rule (`.disabled-text` in `dialogs.css`) takes the other embossed selectors; the Appearance sample's greyed menu item uses that class.
- A vertical etched edge variable beside `--edge-etched-line` in the scheme block of `base.css`, used by `.tb-sep`.
- One rule for the Display Properties and Pattern dialog button rows.
- Start at the embossed rules listed in finding 3.
- Stay inside `base.css`, `window.css`, `dialogs.css`, `menus.css`, `display-properties.css` and `DisplayProperties.jsx`.

## Out of scope

- The 98 dither of the pressed task button and scrollbar track (gap 31).
- Disabled text colours per scheme (gap 32).

## Acceptance

- `git grep -c "text-shadow: 1px 1px 0 var(--button-hilight)" windoes/styles` totals 1.
- `git grep -nE "border-(left|right): 1px solid" windoes/styles` finds nothing.
- 1x captures at 800x600 of the Explorer toolbar, a window menu with a greyed item, Display Properties on the Appearance tab and the Pattern dialog are byte-identical before and after, in Windows Standard and High Contrast Black.
- `tests/test-colour-schemes.js`, `tests/test-explorer-toolbar.js`, `tests/test-popup-menus.js` and `tests/test-display-properties.js` pass unchanged.
