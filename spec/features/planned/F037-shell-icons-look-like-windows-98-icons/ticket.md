---
opened: 2026-11-29
---

# F037 · Shell icons look like Windows 98 icons

## Outcome

The shell's icons look like Windows 98 icons: crisp pixel art at their real 16 and 32 px sizes, in the 98 palette and style, and drawn by us. Today several icons are scaled-down or greyscale images that do not resemble 98. The vision allows only our own art, or third-party art with an open licence that the owner approved.

## Scope

- Fix the icons the review (F036) ranks highest, slice by slice, in its order.
- Draw each replacement as an original pixel icon at the size it is shown; no runtime scaling.
- Keep one home per icon so the desktop, Start menu, captions and taskbar read the same file.
- Starting seam: the ranked slice list in the review's `notes.md`, in the F036 feature folder.

## Out of scope

- Tracing, extracting or converting Microsoft icons; 98 sets size, palette and style targets only.
- Icons inside embedded apps.

## Acceptance

- Each replaced icon renders at 1x with no scaling blur in a capture of every place it appears.
- Each replaced icon is original art, and its origin is recorded in the PR.
- Before and after captures show each slice's icons closer to 98, for the owner to judge.

## Notes

The review decides the slices. This ticket will likely split into one ticket per slice once that list exists.
