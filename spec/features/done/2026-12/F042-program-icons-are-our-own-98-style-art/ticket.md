---
opened: 2026-11-29
landed: 2026-12-06
---

# F042 · Program icons are our own 98-style art

## Outcome

Every built-in program has its own Windows 98-style icon drawn by us at 16 and 32 px: Notepad, Paint, WordPad, ASCII Runner, Minesweeper, Solitaire, Winamp, Minecraft, VirtualBoks at 16 px, and the generic app icon. The same file shows on the desktop, in the Start submenus, in captions and on task buttons. Today these are scaled images of unknown origin, and ASCII Runner shows a display-settings icon. This is slice 6 of the icon review (F036).

## Scope

- Draw each program icon at 32 px and 16 px, 1-bit alpha, 98 palette.
- Winamp and Minecraft keep recognisable product logos, drawn by us.
- Starting seam: slice 6 in the review's `notes.md` (F036 folder).

## Out of scope

- Icons inside the embedded apps themselves.
- VirtualBoks at 32 px, which the review rated already at 98 quality.

## Acceptance

- 1x captures of the desktop, the Programs and Games submenus, a caption and a task button show each new icon with no scaling blur.
- ASCII Runner shows its own program icon.
- The PR records that each icon is original art.

## Notes

Owner decision, 2026-11-29: own art only, and product marks are kept as recognisable logos drawn by us. Never trace a Microsoft icon or another company's logo file.
