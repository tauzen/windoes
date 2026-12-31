---
opened: 2026-12-31
landed: 2026-12-31
---

# F155 · A long press works as a right-click on touch screens

## Outcome

On a phone or tablet, holding a finger still on any surface that has a right-click menu opens that menu at the finger, as a right-click does with a mouse: the desktop, a taskbar button, the taskbar, and the items and background of My Computer and Explorer folders. Today only the folder views do this, with their own code. Requested in issue #322.

## Scope

- One shared long-press rule for the shell: a still finger held about half a second opens the same menu a right-click opens there, at the finger; moving the finger cancels it, so scrolling and dragging keep working.
- Start at `useLongPressContextMenu` in `windoes/my-computer-view.jsx`: it moves to one shared place, and the folder views use it from there.
- The desktop (`windoes/shell/Desktop.jsx`) and the taskbar (`windoes/shell/Taskbar.jsx`) use the same rule. A desktop icon drag by touch still works.
- The tap that follows a long press does not close the menu it opened or open the item under it.

## Out of scope

- Long press inside embedded apps, whose frames are sandboxed.
- Menus that a left click opens (Start, window menu bars).
- A right-click menu for desktop icons, which the shell does not have yet.

## Acceptance

- With touch input at 320x568, a long press on empty desktop opens the desktop menu at the finger.
- A long press on a desktop icon does not open the icon.
- A long press on a taskbar button opens its window menu (Restore, Minimize, Maximize, Close).
- A long press on a folder item in My Computer still opens its menu with that item selected.
- A touch that moves more than a few pixels opens no menu, and a desktop icon drag by touch still moves the icon.
- A browser test drives each case with CDP touch events and fails on the old code for the desktop and taskbar cases.
- `useLongPressContextMenu` exists in one file only.
