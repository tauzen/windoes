---
opened: 2026-11-29
landed: 2026-12-09
---

# F043 · Unused icon files leave the build

## Outcome

`windoes/public/icons/` holds only icon files the shell reads, so boot stops preloading images nobody sees and no file of unknown origin stays in the repository. The icon review (F036) counted 42 unused files, and the redraw slices make more of the old files unused.

## Scope

- Delete every file in `windoes/public/icons/` that no shell code or CSS references.
- Starting seam: slice 7 and the unused-file list in the review's `notes.md` (F036 folder).

## Out of scope

- Drawing icons.
- Icons inside embedded apps.

## Acceptance

- Every remaining file in `windoes/public/icons/` is referenced by shell code or CSS.
- Captures of the desktop, Start menu, taskbar, Explorer and Internet Explorer are unchanged.
- The boot preload list contains no deleted file.

## Notes

Run after the redraw slices (F037–F042), so no slice still needs a file this deletes. The icon build writes four frames no shell code reads (`cd-drive-16`, `control-panel-16`, `floppy-drive-16`, `my-documents-32`; `spec/quality/2026-12.md`, finding 4): for each, either the shell uses it, as the 98 address bar shows a 16 px drive icon, or the frame leaves its source.
