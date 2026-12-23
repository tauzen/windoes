---
opened: 2026-12-22
landed: 2026-12-23
---

# F100 · Explorer has one selection, and right-click selects as in Windows 98

## Outcome

In My Computer and Explorer folders, a right-click selects the item first, as in Windows 98, so it shows the navy selected look while its menu is open. The right-click menu, the toolbar Delete, File > Delete and the Delete key all act on that one selection. Today a click selects through the store, but a right-click keeps a second, hidden target read from the page, without the selected look, and the rule for whether an item can be deleted is written twice.

## Scope

- Finding 7 in `spec/quality/2026-12-4.md` names the second target, the duplicate delete rule and the extra menu z-index.
- Right-click and touch long-press on an item dispatch `EXPLORER_ITEM_SELECT`, then open the menu; a right-click on empty space clears the selection.
- The menu reads its target and enabled state from the selected item, through `deletablePath`.
- Remove `selectedPath`, `selectedIsSystem` and `selectedType` from the `explorerContextMenu` store state and its open action, and the `.explorer-ctx` z-index rule.
- Start at `openExplorerContextMenuAt` in `windoes/fs-explorer.jsx`.
- Stay inside `app-state-reducer.mjs`, `fs-explorer.jsx`, `ExplorerContextMenu.jsx`, `my-computer-view.jsx`, `my-computer-toolbar.jsx`, `notepad-explorer.css`, `tests/node/reducer.test.js`, `tests/test-explorer-toolbar.js`, `tests/test-icons.js`, `tests/test-explorer-recycle.js` and a new test. Do not edit `ie-window.jsx`, `favorites.js`, `windows-ie.css` or `tests/test-start-menu.js`; another job owns them.

## Out of scope

- Moving the folder view state into the store.
- Multiple selection.

## Acceptance

- `git grep -nE "selectedIsSystem|selectedType|explorer-ctx" windoes` finds nothing, and the reducer's `explorerContextMenu` state has no `selectedPath`.
- Right-clicking a file shows the navy selected label and icon tint while the menu is open; a test checks this and fails on the old code.
- Right-click Delete, toolbar Delete and the Delete key all ask about the same item after a right-click on it.
- The right-click menu shows Delete greyed for a protected system item.
- `tests/test-explorer-recycle.js`, `tests/test-explorer-toolbar.js` and `tests/test-html-file-open.js` pass.
