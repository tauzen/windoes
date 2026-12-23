---
opened: 2026-12-21
landed: 2026-12-23
---

# F097 · Shell text fields show no browser autofill, and IE has a Windows 98 AutoComplete list

## Outcome

Typing in a shell text field no longer opens the host browser's own autofill list. The owner's screenshot in issue #245 shows Chrome's dark rounded list over the Internet Explorer address field, filled from the real browser's history. It breaks the 98 look and shows the visitor's own browsing history inside the shell. Instead, as in Internet Explorer 5 on Windows 98 SE, typing in the IE address field shows an AutoComplete list drawn in the 98 style, with matches from this window's history only.

## Scope

- Every shell text field turns off the host browser's autofill and suggestions: the IE and Explorer address fields, Run's Open field, and the file chooser's file name field. One shared way, not a copy per field.
- IE address field: while the user types, a 98-style list under the field shows this window's visited addresses that start with the typed text (with or without the scheme). Up and Down move through it, Enter opens the chosen one, Escape and an outside click close it, and it closes when nothing matches. Reuse the list look of the address drop-down added earlier (F076).
- Start at the address input in `windoes/ie-window.jsx`.
- This job runs alone: it may edit the shell files these fields live in (`ie-window.jsx`, `my-computer-toolbar.jsx`, `RunDialog.jsx`, `FileChooserDialog.jsx`) and their styles; put the new test in a new file. Do not edit `windoes/public/applications/`.

## Out of scope

- AutoComplete in Run, Explorer or the file chooser (they only lose the browser list).
- Inline completion of the typed text, and history across windows or reloads.

## Acceptance

- In Chromium with saved form history, typing in each listed field shows no browser autofill list; each input reports `autocomplete="off"`.
- After visiting two pages in IE, typing a prefix of one shows a 98-style list with that address, and Enter opens it.
- A 1x capture of the list shows palette colours only.
- A new browser test covers the attribute on every listed field and the IE list, and fails on the old code.
- `tests/test-ie-address-combo.js` passes.
