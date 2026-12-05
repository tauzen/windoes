---
opened: 2026-11-29
landed: 2026-12-05
---

# F041 · Explorer content icons match Windows 98

## Outcome

The items inside My Computer and Explorer folders look like Windows 98 icons drawn by us: 3½ Floppy, Local Disk, CD-ROM, Control Panel, document and HTML files, the address-bar location icons, the Internet Explorer address-bar page icon and the file dialog rows. Today they mix scaled images, three inline base64 copies and two inline SVGs. This is slice 5 of the icon review (F036).

## Scope

- Draw each subject as a file at 32 px and 16 px where it is shown at both sizes, 1-bit alpha, 98 palette.
- Replace the inline base64 copies and inline SVGs with those files.
- Starting seam: slice 5 in the review's `notes.md` (F036 folder).

## Out of scope

- The closed folder icon (F037).
- Explorer behaviour.

## Acceptance

- 1x captures of My Computer, a folder, the address bar and the file dialog show the new icons with no scaling blur.
- A grep finds no base64 image data and no inline SVG for these subjects in shell code or CSS.
- The PR records that each icon is original art.

## Notes

Owner decision, 2026-11-29: own art only; never trace a Microsoft icon. Owner, 2026-12-05: the Local Disk (C:) icon is poor, so this slice moved ahead of the toolbar and Start menu slices, and Local Disk is drawn first. The 98 hard drive is a flat grey box in three-quarter view, not an upright tower.
