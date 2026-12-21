---
opened: 2026-12-19
landed: 2026-12-21
---

# F086 · The shell has one listener set and no unread refs

## Outcome

The shell has one listener-set helper, and React refs exist only where code reads them. Today a one-line event bus wraps the helper, Explorer hand-rolls a third copy, and the shell creates desktop and taskbar refs that nothing reads. Nothing a user sees changes.

## Scope

- Finding 8 in `spec/quality/2026-12-4.md` names each copy and ref.
- Delete `windoes/event-bus.js`; `app-state.ts` and `fs-explorer.jsx` use `createListenerSet()`.
- Delete `desktopRef` and `taskbarRef` and their props.
- Start at `windoes/event-bus.js`.
- Edit only the Touches list of finding 8. Other jobs own the window templates, the Start menu files, the docs and the test files.

## Out of scope

- Other listener or event changes.
- Any change to Explorer navigation behaviour.

## Acceptance

- `grep -rn "event-bus\|createEventBus\|explorerViewListeners\|desktopRef\|taskbarRef" windoes` finds nothing.
- `npm run typecheck` passes.
- `tests/test-window-manager.js`, `tests/test-popup-menus.js` and `tests/test-html-file-open.js` pass.
