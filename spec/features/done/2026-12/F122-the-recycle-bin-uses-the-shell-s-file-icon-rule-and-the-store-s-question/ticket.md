---
opened: 2026-12-27
landed: 2026-12-26
---

# F122 · The Recycle Bin uses the shell's file icon rule and the store's question

## Outcome

A deleted image shows its picture icon in the Recycle Bin, as it does in Explorer; today the bin copies Explorer's icon rule without the image case, so a recycled `.png` shows the text icon. The Empty Recycle Bin question opens through the shell store and is drawn by the same confirm component as Explorer's delete question, instead of a module-level store and a near-copy of the dialog. Finding 9 in `spec/quality/2026-12-5.md`.

## Scope

- The bin calls Explorer's icon class rule with the item's original path; `recycledItemIcon` goes.
- The Empty question is state in the dialogs slice with actions, like `deleteQuestion`; `confirmingEmpty` and the bin's own `let state` for it go.
- One confirm component draws both questions.
- The state contract ADR names the new state and actions.
- Start at `recycledItemIcon` in `windoes/utility-windows.jsx`.
- Stay inside `fs-explorer.jsx`, `utility-windows.jsx`, `app-state-reducer.mjs`, `tests/node/reducer.test.js`, `tests/test-recycle-bin.js`, `tests/test-explorer-recycle.js` and the ADR.

## Out of scope

- Moving the bin's item list into the store.
- New Recycle Bin features.

## Acceptance

- A deleted `.png` shows the image document icon in the Recycle Bin; a new case in `tests/test-recycle-bin.js` checks it and fails on the old code.
- `git grep -nE "confirmingEmpty|recycledItemIcon" windoes` finds nothing.
- Reducer tests cover opening and closing the Empty question.
- Empty Recycle Bin asks, Yes empties, No and Escape keep the items; `tests/test-recycle-bin.js` and `tests/test-explorer-recycle.js` pass.
