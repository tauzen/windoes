---
opened: 2026-11-29
landed: 2026-12-05
---

# F038 · Taskbar and tray glyphs match Windows 98

## Outcome

The Start button flag, Show Desktop, the tray volume icon and the Internet Explorer status-bar globe look like Windows 98 glyphs, drawn by us. The task-button and Quick Launch icon boxes use the 98 size of 16 px. Today these glyphs are CSS drawings, and the boxes are 14 px and 20 px. The taskbar is on every screen. This is slice 2 of the icon review (F036).

## Scope

- Draw the four glyphs as 16 px pixel art, 1-bit alpha, 98 palette.
- Task-button icon box 14 → 16 px; Quick Launch icon box 20 → 16 px.
- Starting seam: slice 2 in the review's `notes.md` (F036 folder).

## Out of scope

- The Internet Explorer and folder icons in task buttons (F037).
- Taskbar height and button states.

## Acceptance

- A 1x capture of the taskbar shows the new Start flag, Show Desktop and volume glyphs with no CSS drawing left for them.
- Task-button and Quick Launch icons measure 16 x 16 px.
- The PR records that each glyph is original art.

## Notes

Owner decision, 2026-11-29: own art only; never trace a Microsoft glyph.
