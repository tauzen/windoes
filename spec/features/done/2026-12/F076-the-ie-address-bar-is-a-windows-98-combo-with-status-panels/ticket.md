---
opened: 2026-12-15
landed: 2026-12-15
---

# F076 · The IE address bar is a Windows 98 combo with status panels

## Outcome

Internet Explorer's address bar looks and works like the IE5 one in Windows 98: the address field is a combo with a drop button that lists the pages visited in this window, the Go button has its arrow, and the status bar has the IE5 panels. Today the field has no drop button, Go is text only, and the status bar has two panels.

## Scope

- The address field ends in a 16x16 drop button inside its sunken edge, drawn like the Run dialog's drop button. It opens a list of this window's history; choosing an entry navigates to it, and Escape or an outside click closes the list.
- The Go button shows a small arrow drawn in our own art before its label.
- The status bar has four panels in IE5 proportions: text, two small empty panels, and the zone panel with "Internet".
- Start at the `address-row` and `statusBar` in `windoes/ie-window.jsx`, and their rules in `windoes/styles/windows-ie.css`.
- Stay inside `ie-window.jsx`, `windows-ie.css` and the IE rules in `responsive.css`. Do not edit `window.css`, `window-manager/` or menu code; other jobs own those files. Put the new browser test in a new `tests/test-ie-address-combo.js` rather than editing an existing test file.

## Out of scope

- AutoComplete while typing, and the IE throbber.
- History across windows or reloads.

## Acceptance

- After visiting two pages, the drop button lists both, and choosing the first loads it.
- A browser test checks the list, the navigation and the close on Escape; it fails on the old code.
- A 1x capture of the IE window shows the drop button, the Go arrow and four status panels, all in palette colours.
- The touch layout below 700 px keeps the address bar usable.
- `tests/test-html-file-open.js` passes.
