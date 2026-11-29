---
opened: 2026-11-29
landed: 2026-11-29
---

# F036 · Every shell icon is reviewed against Windows 98

## Outcome

The owner gets one ranked list of every icon the shell shows, with how far each is from the Windows 98 look and what fixing it costs. Today some icons do not resemble 98: the fidelity research left icons out of scope. It noted soft 48 px PNGs scaled to 32 px on the desktop and in captions, greyscale toolbar icons in Explorer and Internet Explorer, and CSS-drawn tray icons. The origin of the 68 files in `windoes/public/icons/` is not recorded.

## Scope

- Survey job; the deliverable is `notes.md` in this folder, no code.
- List every icon in the shell: desktop, Start menu and submenus, taskbar and tray, window captions, Explorer and IE toolbars, folder views, menus and dialogs. Give each its file or CSS rule, its rendered size and where it appears.
- For each, name the gap to 98 (size, scaling blur, palette, outline, perspective, colour or greyscale) and an S, M or L fix size.
- Record each file's origin from Git history and any licence found, or "unknown".
- Rank the gaps by visual gain per unit of work, grouped into ticket-sized slices.
- Starting seam: `windoes/public/icons/` and `spec/research/windoes-ui-fidelity/capture.mjs` for 1x captures.

## Out of scope

- Drawing or replacing any icon.
- Icons inside embedded apps.

## Acceptance

- `notes.md` lists every icon the 1x captures show, each with its source file or rule.
- Each listed icon has a 98 gap, a fix size and an origin line.
- The ranked slice list names, for each slice, the icons it covers.
- No Microsoft image or icon is saved or committed; 98 references are viewed for comparison only.
