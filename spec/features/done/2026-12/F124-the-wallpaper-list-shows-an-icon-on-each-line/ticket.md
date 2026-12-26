---
opened: 2026-12-27
landed: 2026-12-26
---

# F124 · The wallpaper list shows an icon on each line

## Outcome

In Display Properties, the Background tab's wallpaper list shows a small 16 px picture icon before each wallpaper name, as the Windows 98 list does; (None) has no icon. Today the rows are plain text. Gap 34 in `spec/quality/2026-12-5.md`. The existing 16 px image document icon, already used by the file dialog, serves.

## Scope

- `ListBox` takes an optional icon per item; the wallpaper list passes the image document icon for each wallpaper.
- Rows keep their height and their selection colours; the icon sits before the text with the file dialog's spacing.
- Start at the wallpaper list in `windoes/shell/DisplayProperties.jsx`.
- Stay inside `DisplayProperties.jsx`, `ListBox.jsx`, `dialogs.css` and a new browser test.

## Out of scope

- An HTML document icon (no HTML wallpapers exist).
- Icons in other lists.

## Acceptance

- Each wallpaper row draws the 16x16 icon at its natural size before the name, and (None) draws none; a new browser test checks this and fails on the old code.
- A selected row keeps its highlight across the icon and text.
- 1x captures of the Background tab at 800x600, before and after, are in the job folder.
- `tests/test-display-properties.js` and `tests/test-desktop-background.js` pass.
