---
opened: 2026-12-27
landed: 2026-12-27
---

# F129 · Greyed, tooltip and menu text take their own scheme colours

## Outcome

Each colour scheme names its own Gray Text, tooltip (Info Text and Info Window) and Menu and Menu Text colours, as Windows 98 schemes do, and every shell surface reads them. Today greyed text borrows the button shadow, tooltip text borrows the window text, and menus borrow the button face, so a scheme whose menu or greyed text differs cannot be drawn. Gap 32 in `spec/quality/2026-12-5.md`.

## Scope

- Each scheme block in `base.css` declares `--gray-text`, `--info-text`, `--menu` and `--menu-text` (it already has `--info-window`).
- Each value equals the colour that scheme draws today, so nothing changes on screen; Windows Standard keeps the 98 defaults.
- Flat greyed text, the tooltip and menus read the new variables.
- Start at the greyed-text rules in `windoes/styles/controls.css`.
- Stay inside `base.css`, `controls.css`, `display-properties.css`, `notepad-explorer.css`, `menus.css` and `tests/test-colour-schemes.js`.

## Out of scope

- Changing any scheme's colours.
- The embossed greyed text of buttons and labels, which 98 draws from the 3D colours.

## Acceptance

- Each scheme block sets the four new variables.
- `git grep -n "color: var(--button-shadow)" windoes/styles` finds only embossed greyed text.
- 1x captures at 800x600, in all six schemes, of a Start submenu with a greyed row, a tooltip and the Display Properties Screen Saver tab are byte-identical before and after.
- `tests/test-colour-schemes.js` checks, per scheme, that a menu, a tooltip and greyed text use the new variables, and fails on the old code.

## Notes

- Open for the owner: Windows 98's own High Contrast Black draws Gray Text in green, not grey [from the quality pass; not checked against 98]. This ticket keeps today's colours; changing High Contrast Black is a later decision.
