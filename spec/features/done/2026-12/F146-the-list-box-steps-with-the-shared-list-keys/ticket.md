---
opened: 2026-12-28
landed: 2026-12-29
---

# F146 · The list box steps with the shared list keys

## Outcome

The list box and the drop-down list move their selection with one shared key rule, so Home and End work the same in both, as in Windows 98.

## Scope

- Start at `listKey` in `windoes/shell/drop-list.js`: it returns first and last for Home and End.
- `windoes/shell/ListBox.jsx` and `windoes/shell/DropDownList.jsx` both use it; `STEP_KEYS` goes.

## Out of scope

- Mouse behaviour of either control.

## Acceptance

- `grep -n "STEP_KEYS" windoes` finds nothing.
- A Home and End case in `tests/test-display-properties.js` fails on the old drop-down list.
- `tests/test-desktop-background.js` and `tests/test-dialog-focus.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 20.
