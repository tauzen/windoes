---
opened: 2026-11-29
landed: 2026-12-05
---

# F035 · Window menu bars open their menus

## Outcome

Clicking File, Edit, View or another menu bar item in My Computer, Explorer folders, Internet Explorer and the app windows opens a Windows 98 dropdown menu. Today only Notepad's File menu opens; every other menu bar item is a button that does nothing (GitHub issue #166). This was never built, so it is not a regression.

## Scope

- Every window menu bar item opens a dropdown with the Windows 98 items for that window.
- Items the shell can already do work: for example Close, Back, Forward, Up, Refresh and About.
- Items the shell cannot do yet show as disabled, embossed 98 items.
- Mouse and keyboard work like the other menus: click to open, hover moves between open menus, arrow keys, Escape and an outside click close.
- Reuse the shared popup-menu behaviour from the context menus change (F028). Starting seam: the menu bar in `windoes/window-manager/window-renderers.jsx`.

## Out of scope

- New shell features behind menu items, such as Find, Map Network Drive or Favorites storage.
- Embedded app menus drawn inside their own iframes.

## Acceptance

- In My Computer, a click on File opens a dropdown, and a click on Close in it closes the window.
- With one menu open, hovering another menu bar item opens that menu instead.
- Escape and a click outside close the open menu.
- Disabled items are embossed and do nothing when clicked.
- A browser test in the integration list covers the My Computer case above.

## Notes

Builds on the shared pop-up menu hook from the context menus change (F028), `windoes/shell/popup-menu.js`. The branch starts on the F028 candidate; its PR is stacked on F028's until that merges.
