---
opened: 2026-11-29
landed: 2026-12-06
---

# F039 · Explorer and Internet Explorer toolbars use 98-style icons

## Outcome

The toolbar buttons in Explorer, My Computer, Internet Explorer and the file dialog show Windows 98-style 20 px icons drawn by us: grey at rest, colour on hover, and embossed when disabled. Today they use a greyscale "HUD" icon set of unknown origin, and disabled buttons fade to 45 % opacity. This is slice 3 of the icon review (F036).

## Scope

- Draw one set: Back, Forward, Up, Cut, Copy, Paste, Undo, Stop, Refresh, Home, Search, Favorites, History, and the file dialog Up and New Folder.
- Each icon has a grey rest state, a colour hover state and an embossed disabled state, in the 98 palette.
- Starting seam: slice 3 in the review's `notes.md` (F036 folder).

## Out of scope

- New toolbar actions.
- Deleting the old HUD files (F043).

## Acceptance

- 1x captures of the Explorer and Internet Explorer toolbars show the new icons at rest, on hover and disabled.
- No toolbar icon uses `opacity` for its disabled state.
- The PR records that each icon is original art.

## Notes

Owner decision, 2026-11-29: own art only; never trace a Microsoft icon.
