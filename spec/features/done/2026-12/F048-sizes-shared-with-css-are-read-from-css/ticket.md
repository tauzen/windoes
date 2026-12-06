---
opened: 2026-12-06
landed: 2026-12-06
---

# F048 · Sizes shared with CSS are read from CSS

## Outcome

A window dragged to the bottom of the screen keeps its title bar above the taskbar on the touch layout too, and embedded apps open at their exact size. Today two sizes are copied from CSS into `windoes/constants.js`: a 36 px drag reserve that the 44 px touch taskbar can cover, and a 4 px view border. The styleguide says a size JS and CSS both need is read from CSS.

## Scope

- The drag reserve reads the taskbar's rendered height.
- App window sizing reads the `.view` border from its computed style.
- Delete `TASKBAR_DRAG_RESERVE_PX` and `VIEW_BORDER_PX`.
- Evidence: `spec/quality/2026-12.md`, finding 5. Starting seam: `windoes/constants.js` and its importers.

## Out of scope

- Changing the taskbar height or view borders.
- Other constants in `constants.js`.

## Acceptance

- Below 700 px wide, a window dragged to the bottom keeps its whole title bar above the taskbar.
- Minesweeper, Solitaire and Paint open at their reported size with no scrollbars.
- A grep for `TASKBAR_DRAG_RESERVE_PX` and `VIEW_BORDER_PX` finds nothing.
- `tests/test-window-manager.js` passes.
