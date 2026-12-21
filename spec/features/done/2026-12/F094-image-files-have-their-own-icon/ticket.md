---
opened: 2026-12-21
landed: 2026-12-21
---

# F094 · Image files have their own icon

## Outcome

In My Computer, Explorer folders and the file open and save dialogs, an image file (`.png`, which Paint saves and opens) shows its own icon instead of the text document icon, as Windows 98 shows a picture icon for bitmap files. Today every file that is not HTML draws the text page icon, so a user cannot tell a picture from a note. Requested by the owner in issue #243.

## Scope

- New pixel art in our own style in `windoes/icon-src/`: an image document icon at 32 px and 16 px, a page with a small picture on it, in the style of `text-document.txt`. Nothing traced or converted.
- One function decides a file's icon kind (folder, HTML, image, text) and both views use it; today `fs-explorer.jsx` and `FileChooserDialog.jsx` each repeat the HTML-or-text choice.
- The image kind covers the image types Windoes can open; today that is `.png` (`isPngFile` in `fs-explorer.jsx`).
- Start at the `icon:` choice in `windoes/fs-explorer.jsx`.
- Stay inside `fs-explorer.jsx`, `FileChooserDialog.jsx`, the file icon rules in `notepad-explorer.css` and `dialogs.css`, the new icon sources and outputs, and a new `tests/test-file-icons.js`. Do not edit `tests/test-icons.js`, `ie-window.jsx`, the Start menu files, `menus.css`, `DesktopContextMenu.jsx` or `Desktop.jsx`; other jobs own them.

## Out of scope

- Icons for file types Windoes cannot open.
- Thumbnails of the image content.

## Acceptance

- With a `.png` and a `.txt` in My Documents, My Computer shows the new image icon for the `.png` and the text icon for the `.txt`, at 32 px; the file open dialog shows the same at 16 px.
- Double-clicking the `.png` still opens it in Paint.
- `tests/test-file-icons.js` checks both views and natural icon sizes, and fails on the old code.
- A 1x capture shows the new icon in palette and art colours only; 1x and 4x previews of the art are in the PR for the owner.
- The icon build check passes.

## Notes

- Outside path: the remote branch `previews/f094-image-icon` holds the art previews linked from the PR. Delete it when this ticket closes.
