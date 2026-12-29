---
opened: 2026-12-28
landed: 2026-12-29
---

# F147 · The drag overlay shows from state

## Outcome

The overlay that covers app frames during a window drag shows from one store flag, drawn by its React component, instead of a class toggled from outside React. No visible change; this follows the shell state contract.

## Scope

- One store flag with a show and a hide action that return the same state when unchanged, in `windoes/app-state-reducer.mjs`.
- `windoes/dragging.js` dispatches; `windoes/shell/DragOverlay.jsx` sets the class. Keep the class name.
- `docs/adr-react-shell-state-contract.md` names the flag and actions.

## Out of scope

- Drag behaviour.

## Acceptance

- `grep -n "querySelector\|classList" windoes/dragging.js` finds nothing.
- A test in `tests/node/reducer.test.js` shows a repeated show returns the same state.
- `tests/test-titlebar-double-click.js` and `tests/test-window-manager.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 21.
