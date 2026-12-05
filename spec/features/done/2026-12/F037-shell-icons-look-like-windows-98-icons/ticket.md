---
opened: 2026-11-29
landed: 2026-12-05
---

# F037 · Core shell icons are our own Windows 98-style art

## Outcome

My Computer, Recycle Bin, Internet Explorer and the closed folder look like Windows 98 icons wherever they appear: crisp pixel art drawn by us at 16 and 32 px. These four are on screen in almost every view. Today they are 48 px images of unknown origin, scaled down with visible blur and jaggies. This is the first slice of the icon review (F036).

## Scope

- Draw the four subjects at 32 px and 16 px, 1-bit alpha, in the 98 palette.
- Every place reads one file per subject and size: desktop, Quick Launch, task buttons, captions, Programs and Games entries, Explorer folder items, Shut Down dialog.
- Remove the `image-rendering: pixelated` scaling for these subjects.
- Starting seam: slice 1 in the review's `notes.md` (F036 folder, "Every icon the shell shows" and "Ranked slices").

## Out of scope

- Other icons; later slices own them.
- Deleting unused icon files (F043).

## Acceptance

- 1x captures of every place listed in slice 1 show the new icons with no scaling blur.
- The Internet Explorer icon keeps a recognisable IE logo, drawn by us.
- The PR records that each icon is original art and how it was made.
- Before and after captures for each place are attached for the owner to judge.

## Notes

Owner decision, 2026-11-29: replace every icon of unknown origin with our own art; product marks (Internet Explorer, Winamp, Minecraft) are kept as recognisable logos, drawn by us. Never trace, extract or convert a Microsoft icon; 98 screenshots set size, palette and style targets only.
