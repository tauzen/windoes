---
opened: 2026-12-08
landed: 2026-12-12
---

# F063 · Desktop Properties names Windoes as a 98 SE desktop

## Outcome

Desktop Properties and the window About boxes describe the product the same way: Windoes, a Windows 98 SE style desktop. Today Desktop Properties says "Millennium Edition, Version 4.90.3000" with a Microsoft copyright line and an OEM product id, while the About boxes say "a Windows 98 style desktop". The vision measures the shell against 98 SE and keeps Microsoft material out. Evidence: `spec/quality/2026-12-2.md`, finding 9.

## Scope

- One product identity in `windoes/simulator.config.js`: the name, the 98 SE version 4.10.2222 A, and no Microsoft copyright or product id.
- Desktop Properties and the About items read it.
- Starting seam: the Properties item in `windoes/shell/DesktopContextMenu.jsx`.

## Out of scope

- A real Display Properties dialog.

## Acceptance

- A grep for `Millennium`, `4.90` and `Microsoft Corp` in `windoes/`, outside `public/applications/`, finds nothing.
- Desktop Properties and a window About box show the same product text.
- `tests/test-popup-menus.js` passes.
