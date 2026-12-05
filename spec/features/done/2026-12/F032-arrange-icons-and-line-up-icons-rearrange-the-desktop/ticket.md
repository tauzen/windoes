---
opened: 2026-11-29
landed: 2026-12-05
---

# F032 · Arrange Icons and Line Up Icons rearrange the desktop

## Outcome

The desktop context menu's Arrange Icons and Line Up Icons items work as in Windows 98. Today Line Up Icons does nothing, and Arrange Icons only plays a click. Icons can now be moved, and their positions are saved, so both items can be made real.

## Scope

- Line Up Icons snaps every icon to the nearest free cell of the 75x75 grid.
- Arrange Icons returns icons to the default column order.
- Both save positions the same way icon dragging does.
- Evidence: `spec/quality/2026-11.md`, finding 14. Starting seam: `windoes/shell/DesktopContextMenu.jsx`.

## Out of scope

- Arrange Icons sub-options (by name, type, size, date) and Auto Arrange.

## Acceptance

- After icons are dragged off the grid, Line Up Icons puts each on a grid cell with no two icons in one cell.
- Arrange Icons puts the icons back in the default column order.
- Both results survive a reload.
