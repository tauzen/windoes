---
opened: 2026-12-28
landed: 2026-12-29
---

# F142 · Greyed text looks greyed in High Contrast Black

## Outcome

In High Contrast Black, greyed (disabled) text is drawn in the owner's chosen Gray Text, green `#00ff00`, with no white shadow copy, so a disabled button or menu item reads as disabled. The other five schemes keep today's embossed grey.

## Scope

- The greyed-text rule in `windoes/styles/controls.css` reads a `--gray-text` palette value; a per-scheme value turns the hilight copy off in High Contrast Black.
- High Contrast Black gets Gray Text `#00ff00` in `windoes/styles/base.css`.
- `windoes/styles/menus.css` only where a menu greyed rule restates the colour.

## Out of scope

- The embossed toolbar icon PNGs.
- Other scheme colours.

## Acceptance

- In High Contrast Black a disabled `.dialog-btn` has `color` `rgb(0, 255, 0)` and `text-shadow: none`; `tests/test-colour-schemes.js` checks it and fails on the old code.
- In the other five schemes a disabled button keeps its grey colour and hilight shadow (same test).
- A capture of Display Properties > Appearance in High Contrast Black in the job folder shows the greyed labels in green.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 28.
