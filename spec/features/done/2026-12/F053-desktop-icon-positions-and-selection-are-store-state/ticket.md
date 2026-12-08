---
opened: 2026-12-06
landed: 2026-12-08
---

# F053 · Desktop icon positions and selection are store state

## Outcome

Desktop icon positions and the selected icon live in a store slice that the desktop component renders, as the shell state ADR asks for new shell state. Today positions live in an effect closure, `localStorage`, each icon's dataset and inline transform, and the selected icon is a class set from outside React. Arrange and Line Up Icons added more readers of that DOM state. Nothing a user sees changes.

## Scope

- A `desktop` slice with move, arrange, line-up and select actions; positions still persist under `windoes.desktopIconPositions`.
- The ADR rows for desktop selection and positions move into its slice table.
- Evidence: `spec/quality/2026-12.md`, finding 12. Starting seam: the effect in `windoes/shell/Desktop.jsx`.

## Out of scope

- New desktop features such as keyboard selection or Auto Arrange.

## Acceptance

- `tests/test-desktop-drag.js` and `tests/test-desktop-arrange.js` pass unchanged.
- A grep of `Desktop.jsx` finds no `dataset.translate`, no `classList` write for selection and no module or closure `positions` variable.
- Positions saved before the change still load after it.

## Notes

Start after the taskbar behaviour change (F046), which also edits `Desktop.jsx`.
