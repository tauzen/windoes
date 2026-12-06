---
opened: 2026-11-29
landed: 2026-12-06
---

# F031 · A built-in app is added in one table

## Outcome

A developer adds a built-in app by writing one entry: id, label, icon, launch and Run aliases. The desktop, Start menu, Run dialog, window captions and taskbar read that entry. Today one app is written in up to seven places plus four CSS icon families.

## Scope

- One app table that the five surfaces read.
- Each app has one icon variable instead of four icon class families.
- Evidence: `spec/quality/2026-11.md`, finding 13. Starting seam: `desktopIconDefs` and `dedicatedHandlers` in `windoes/shell/Desktop.jsx`.

## Out of scope

- New apps.
- Embedded app code under `windoes/public/applications/`.

## Acceptance

- A test app added as one table entry appears on the desktop, in the Start menu, in Run, in its caption and on its taskbar button.
- Captures show the desktop, the Start menu and the taskbar unchanged.
- A grep for any one app's icon file finds it in one place.

## Notes

Start after the palette change (F026) lands; both edit the window templates and the icon CSS. Land before the program icon redraw (F042), which then draws one icon per app table entry. If the window templates are deeply coupled, a short survey comes first.
