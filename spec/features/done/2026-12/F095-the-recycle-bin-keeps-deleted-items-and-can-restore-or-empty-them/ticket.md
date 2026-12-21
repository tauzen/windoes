---
opened: 2026-12-21
landed: 2026-12-21
---

# F095 · The Recycle Bin keeps deleted items and can restore or empty them

## Outcome

The Recycle Bin becomes a real place, as in Windows 98: an item sent to it keeps its original location and deletion date, survives a reload, and can be restored to where it was or deleted for good. The Recycle Bin window lists its items with their name and original location, and its File menu's Restore and Empty Recycle Bin work. This is the first half of the owner's request in issue #244; making Explorer's Delete use it is the second half, which starts after the open image-icon change, because both edit `fs-explorer.jsx`.

## Scope

- One recycle module over the VirtualFS with four operations: send an item to the Recycle Bin, list the items, restore one, and empty the bin. A sent item moves into one storage folder under `C:\` that only this module uses; its record keeps the original path and the date. A system item cannot be sent.
- Restore puts the item back at its original path and recreates a missing parent folder. If that path is now taken, restore refuses with a 98-style message box and leaves both items as they are.
- Empty Recycle Bin asks the 98 question with Yes and No and deletes every item on Yes.
- The Recycle Bin window lists items as Explorer lists files, with the original location shown, its status bar counts the items, and "Recycle Bin is empty." shows only when it is.
- Start at the `recycleBin` window in `windoes/utility-windows.jsx`.
- Stay inside `utility-windows.jsx`, a new recycle module, `virtual-fs.ts` only if a needed operation is missing, the Recycle Bin rules in `notepad-explorer.css`, and new tests (`tests/test-recycle-bin.js`, and a unit test if the module runs in node). Do not edit `fs-explorer.jsx`, `FileChooserDialog.jsx`, `ie-window.jsx`, `Desktop.jsx`, `DesktopContextMenu.jsx`, the Start menu files, `dialogs.css`, the reducer or any existing test; other jobs own them.

## Out of scope

- Explorer's Delete, the Delete key and the desktop Recycle Bin icon state (the next ticket).
- A bin size limit and Properties.

## Acceptance

- A test sends a file and a folder to the Recycle Bin through the module, reloads the page, and the Recycle Bin window lists both with their original locations.
- Restore puts each back at its original path; restoring onto a taken path shows a message box and changes nothing.
- Empty Recycle Bin > Yes removes everything and shows the empty text; No keeps every item.
- `tests/test-recycle-bin.js` covers this and fails on the old code.
- `tests/test-window-manager.js` and `tests/test-window-menus.js` pass unchanged.
