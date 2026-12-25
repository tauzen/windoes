---
opened: 2026-12-24
landed: 2026-12-25
---

# F103 · Run, Internet Explorer and Explorer share one Windows 98 combo

## Outcome

The My Computer and Explorer address bar becomes the same Windows 98 drop-down field as Internet Explorer's, with a drop button that lists the folders this window has visited; choosing one opens it. Today Explorer's address is a plain field with no drop button, while Run and Internet Explorer each build their own copy of the 98 combo, with the same triangle drawn twice. After this, one combo serves all three, so a later change to its look edits one place.

## Scope

- Finding 3 and gap 22 in `spec/quality/2026-12-4.md`.
- One `.combo` and `.combo-drop` rule in the shared chrome sheet (`window.css`), with the triangle mask once; Run, Internet Explorer and Explorer use them, and the `run-combo`, `run-drop-btn`, `ie-address-combo` and `ie-address-drop` rules and their responsive copies go.
- One `AddressBar` component (grip, label, combo with the shared `TextField`, optional Go) that Internet Explorer and Explorer render.
- Explorer's drop list shows this window's visited folders, newest first, in the look of Internet Explorer's history list; choosing one navigates there. Keyboard and close behaviour match Internet Explorer's list.
- Start at the address row in `windoes/my-computer-toolbar.jsx`.
- This job runs alone, so it may edit any shell file the three fields need. Rename selectors in the existing tests that use them (`test-window-manager.js`, `test-ie-address-combo.js`, `test-shell-text-fields.js`, `test-start-menu.js`, `test-icons.js`, `test-band-grips.js`); do not change what they assert.

## Out of scope

- A Run command history.
- AutoComplete while typing in Explorer.

## Acceptance

- `git grep -nE "run-drop-btn|ie-address-drop|run-combo|ie-address-combo" windoes tests` finds nothing, and the triangle mask occurs once in `windoes/styles`.
- Explorer shows a 16x16 drop button in its address field; after visiting two folders it lists both, and choosing one opens it. A new browser test checks this and fails on the old code.
- 1x captures of the Run dialog and the Internet Explorer address bar are byte-identical before and after, or each difference is named with its cause.
- The Run layout checks in `tests/test-window-manager.js` and all of `tests/test-ie-address-combo.js` pass with renamed selectors only.
