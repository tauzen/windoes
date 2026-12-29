---
opened: 2026-12-28
landed: 2026-12-29
---

# F143 · The screensaver wake guard ends when every waking input is released

## Outcome

When a mouse press wakes the screensaver and a touch starts and is cancelled while the button is still held, the clear wake cover stays until the button is released, so that release reaches nothing. Today the cancelled touch ends the guard early and the button's release reaches the desktop. Found by the review bot on the touch-cancel fix (F133).

## Scope

- Start at `swallowPressUntilRelease` in `windoes/shell/ScreenSaver.jsx`: track the held mouse buttons and touches; release when none is held.
- A browser-cancelled touch ends through `touchcancel`; the bare `pointercancel` release goes.

## Out of scope

- Other wake-input changes.

## Acceptance

- A new case in `tests/test-screensaver.js` (mouse down to wake, touch start and cancel, cover still present; mouse up, cover gone, no desktop `mouseup`) fails on the old code.
- The existing touch-cancel case in `tests/test-screensaver.js` still passes.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 5.
