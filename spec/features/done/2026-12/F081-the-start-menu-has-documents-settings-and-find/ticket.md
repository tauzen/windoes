---
opened: 2026-12-18
landed: 2026-12-18
---

# F081 · The Start menu has Documents, Settings and Find

## Outcome

The Start menu lists Documents, Settings and Find between Programs and Help, in the Windows 98 order, each with its 32 px icon and a cascading submenu. The owner chose these three on 2026-12-13. Entries whose Windows 98 target exists in Windoes open it. The others show the same "not available in this version of Windoes" message box that Control Panel in My Computer shows today. So every entry does something, and nothing pretends to work.

## Scope

- Documents: My Documents (opens Explorer at `C:\My Documents`), a separator, and a greyed "(Empty)" row for the recent-documents list, as 98 shows on a fresh system.
- Settings: Control Panel, Printers, Taskbar & Start Menu..., Folder Options.... Each shows the "not available" message box, with the Control Panel text that My Computer uses as the model.
- Find: Files or Folders... (not available), On the Internet... (opens Internet Explorer).
- New pixel sources in our own art in `windoes/icon-src/`: 32 px Documents, Settings and Find root icons and the 16 px submenu icons that do not exist yet; reuse existing frames where they exist (My Documents 16, Internet Explorer 16).
- Start at `ROOT_ITEMS` in `windoes/shell/start-menu-config.js`; a new submenu should be one config entry (the shared placement rule landed for this).
- Stay inside the Start menu files in `windoes/shell/`, `menus.css`, the new icon sources and outputs, `tests/node/start-menu-config.test.js`, `tests/test-start-menu.js` and `tests/test-icons.js`. Do not edit `my-computer-toolbar.jsx`, `fs-explorer.jsx` or `window.css`; another change is open on those.

## Out of scope

- Favorites and Log Off.
- A real Find dialog, a recent-documents list, a Control Panel window.
- Access-key underlines.

## Acceptance

- At 800x600 the Start menu shows Windoes Update, Programs, Documents, Settings, Find, Help, Run..., Shut Down... in that order, and still sits on the taskbar.
- Documents > My Documents opens Explorer at `C:\My Documents`; Find > On the Internet... opens Internet Explorer.
- Each other entry opens a message box with an OK button, and closing it leaves the shell as it was.
- A 1x capture of each submenu shows palette colours only in the menus and crisp 16 px icons.
- `tests/test-start-menu.js` checks the order and the two working targets, and fails on the old code.
- The icon build check passes.
