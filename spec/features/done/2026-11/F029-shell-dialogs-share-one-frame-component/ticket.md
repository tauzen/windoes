---
opened: 2026-11-29
landed: 2026-11-29
---

# F029 · Shell dialogs share one frame component

## Outcome

Every shell dialog uses one frame: overlay, caption, close button, focus trap and default button. Today the error box, Run, the file chooser, its overwrite prompt and Shut Down each build that frame by hand, five times. Shut Down and the "safe to turn off" screen also live inside the Start menu file. Nothing a user sees changes.

## Scope

- One `Dialog` component that the five dialogs use.
- Shut Down and the "safe to turn off" screen move out of `windoes/shell/StartMenu.jsx` into their own file.
- Evidence: `spec/quality/2026-11.md`, finding 11.

## Out of scope

- New dialogs or new dialog behaviour.
- Dialog state in the store.

## Acceptance

- The existing dialog tests pass unchanged.
- Captures of each of the five dialogs look as they do now.
- `StartMenu.jsx` renders no dialog and no full-screen view.
