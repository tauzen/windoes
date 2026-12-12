---
opened: 2026-12-08
landed: 2026-12-12
---

# F064 · Only a random crash restarts the quiet interval

## Outcome

Closing a random error box or a random blue screen starts a new quiet interval; closing any other message box, such as a Run error, Help or the volume message, does not. Today every message box restarts both crash timers, because the restart is wired into the message box itself. Message boxes become store state, so the timers can tell a random crash from any other box. Evidence: `spec/quality/2026-12-2.md`, finding 3.

## Scope

- A message box store slice with show and dismiss actions, drawn by `ErrorDialog`; the `WindoesApp.errorDialog` handle goes, and its callers dispatch.
- `bsod.js` restarts its timers from a store subscription, only when a random error box or blue screen is dismissed.
- The crash-timing test drives the store instead of copying the dismissal wiring, and loads `bsod.js` without string-replacing its import line.
- Starting seam: `hide` in `windoes/shell/ErrorDialog.jsx`.

## Out of scope

- Message texts and timer intervals.

## Acceptance

- With a fixed random source, closing a Run error box leaves the crash deadlines unchanged.
- With a fixed random source, closing a random error box starts a full new quiet interval for both timers.
- A grep of `windoes/` for `errorDialog.show` and `errorDialog.isOpen` finds nothing.
- The ADR slice table has a message box row; `tests/test-bsod.js` passes.

## Notes

Owner decision, 2026-12-08: only random crashes restart the quiet interval.
