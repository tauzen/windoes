---
opened: 2026-12-08
landed: 2026-12-12
---

# F065 · Desktop New opens a submenu

## Outcome

Right-clicking the desktop and pointing at New opens a submenu, as in Windows 98. Text Document opens Notepad, and Folder shows disabled until the desktop can hold files. Today New shows a cascade arrow but opens Notepad when clicked. Evidence: `spec/quality/2026-12-2.md`, finding 8.

## Scope

- New becomes a submenu item in the desktop context menu, using the same submenu branch as Explorer's Open With.
- The `arrow` item field, which exists only for the old New item, leaves the pop-up item renderer.
- Starting seam: the New item in `windoes/shell/DesktopContextMenu.jsx`.

## Out of scope

- Files on the desktop.
- Other New types such as Shortcut or Briefcase.

## Acceptance

- Pointing at New opens a submenu with Folder and Text Document; Folder is disabled.
- Choosing Text Document opens Notepad.
- A grep of `windoes/shell/PopupMenuItems.jsx` finds no `arrow` field.
- `tests/test-popup-menus.js` passes.

## Notes

Owner decision, 2026-12-08: a real submenu, not removal.
