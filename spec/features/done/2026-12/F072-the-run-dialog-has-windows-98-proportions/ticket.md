---
opened: 2026-12-13
landed: 2026-12-15
---

# F072 · The Run dialog has Windows 98 proportions

## Outcome

The Run dialog is about 347 px wide, as in Windows 98, and its Open field spans to the right margin with a drop button at its end. Today every dialog shares a 340 to 480 px width rule, so Run renders 480 px wide with a 124 px field. Evidence: `spec/quality/2026-12-3.md`, finding 11.

## Scope

- The Run dialog gets its own width; the Open field fills its row.
- A 16 by 16 drop button at the field's end, drawn with the shared edges; it opens nothing yet.
- Starting seam: `windoes/shell/RunDialog.jsx` and the dialog width rule in `windoes/styles/dialogs.css`.

## Out of scope

- Other dialogs' widths.
- A command history list.

## Acceptance

- A 1x capture shows the Run dialog between 340 and 355 px wide, with the Open field reaching the right margin and the drop button at its end.
- Typing a command and pressing OK or Enter still runs it; `tests/test-window-manager.js` passes.
- Other dialogs are unchanged in 1x captures.
