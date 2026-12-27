---
opened: 2026-12-27
landed: 2026-12-27
---

# F128 · Every Windows 98 combo drops the same list

## Outcome

The address bar's drop list, Internet Explorer's AutoComplete list and the drop-down lists in dialogs are drawn by one list style and answer the same list keys, as every Windows 98 combo does. Today the address lists use their own style (a 1 px border, 16 px rows) while dialog drop-downs use another (a sunken frame, 13 px rows), and the F4 and Alt+Down test and the scroll-into-view code are each written twice. Finding 5b in `spec/quality/2026-12-5.md`.

## Scope

- One drop-list rule in `controls.css` draws all three lists; the address lists keep 16 px rows only if their 16 px icons need it.
- One helper for the open-list keys (F4, Alt+Down, Up, Down, Enter, Escape) and one for scrolling the chosen row into view, used by `AddressBar`, `DropDownList`, `ListBox` and IE AutoComplete.
- Start at `.address-list` in `windoes/styles/controls.css`.
- Stay inside `AddressBar.jsx`, `DropDownList.jsx`, `ListBox.jsx`, `ie-window.jsx`, `controls.css`, `responsive.css` and the four tests that cover these lists.

## Out of scope

- A Run command history.
- New list behaviour.

## Acceptance

- `git grep -n "'F4'" windoes/shell` finds one place.
- One rule in `windoes/styles` draws the drop-list frame; `.address-list` and `.drop-down-options` read it.
- 1x captures at 800x600 of the open Explorer address list, IE AutoComplete and the Display Properties Scheme list, before and after, are in the job folder; each difference is named with its cause.
- `tests/test-ie-address-combo.js`, `tests/test-explorer-address-combo.js`, `tests/test-shell-text-fields.js` and `tests/test-display-properties.js` pass.
