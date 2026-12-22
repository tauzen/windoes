---
opened: 2026-12-21
landed: 2026-12-22
---

# F096 · Explorer sends deleted items to the Recycle Bin

## Outcome

Deleting a file or folder in My Computer or Explorer sends it to the Recycle Bin instead of removing it for good, as in Windows 98, so a mistake can be undone. Before it moves, the 98 question asks "Are you sure you want to send 'name' to the Recycle Bin?". The desktop Recycle Bin icon shows a full bin while it holds items. This is the second half of the owner's request in issue #244 and builds on the recycle module that the first half adds (F095).

## Scope

- Every Explorer delete path (the right-click Delete, the toolbar Delete and the File menu Delete) sends the item through the recycle module after a Yes/No confirm; No changes nothing.
- The Delete key deletes the selected Explorer item the same way.
- The Recycle Bin's storage folder never shows in the `C:\` listing or the file dialogs.
- The desktop and Explorer Recycle Bin icon shows full or empty from the bin's state; the full form is new 32 px and 16 px art in our own style.
- Start at `deleteSelected` in `windoes/fs-explorer.jsx`.
- Stay inside `fs-explorer.jsx`, `FileChooserDialog.jsx`, `recycle-bin.js`, `utility-windows.jsx`, `Desktop.jsx`, `apps.js` (the Recycle Bin icon only), the Recycle Bin rules in `notepad-explorer.css` and `desktop.css`, the new icon sources and outputs, `tests/test-recycle-bin.js`, `tests/test-explorer-toolbar.js` and new tests. Do not edit `taskbar.css`, `Taskbar.jsx`, `ie-window.jsx`, `constants.js`, `responsive.css`, `tests/test-icons.js` or the taskbar tests; another job owns them.

## Out of scope

- Shift+Delete for a permanent delete.
- Deleting desktop icons.

## Acceptance

- Deleting a file in My Documents asks the 98 question; Yes moves it to the Recycle Bin, where Restore brings it back; No leaves it.
- The storage folder is not listed in `C:\` or in the file open dialog.
- The desktop Recycle Bin icon changes to full after a delete and back to empty after Empty Recycle Bin.
- A browser test covers these and fails on the old code; the Explorer toolbar test still passes.

## Notes

- The recycle module (`windoes/recycle-bin.js`, F095) keeps its own `VirtualFS` instance; after `send` and `restore`, refresh the open Explorer view. Storage is `C:\RECYCLED` (a system folder) and appears only after the first send. The F095 job folder's `notes.md` maps the seams.
- Outside path: the remote branch `previews/f096-recycle-bin-full` holds the art preview linked from the PR. Delete it when this ticket closes.
