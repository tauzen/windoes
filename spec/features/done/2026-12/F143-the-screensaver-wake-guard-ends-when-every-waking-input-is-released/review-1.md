## Review

- Commit: e662c30292346bcb4a61b8b56f556b8737c3368a
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/shell/ScreenSaver.jsx:168 — If touch wakes Pipes first, a mouse button pressed during the guard is not counted: cancelling mouse pointerdown suppresses the compatibility mousedown that updates the button mask. Releasing the touch removes the cover early and the desktop receives the held button's pointerup.
   Reproduce: In Chromium at 1000x700, park the mouse at (640,380) over the desktop, start Pipes, and hold a touch at (650,390) until the clear cover appears. Press and hold the left mouse button, release the touch, then release the mouse. The cover is already gone after touch release, and a pointerup listener on #desktopIcons sees the mouse release.
   Expected: The clear cover stays until the mouse button is also released, and that release does not reach the desktop. Add regression coverage for the touch-first input order.

### Manual testing

- In Chromium on the exact PR checkout, mouse wake followed by a cancelled touch held the cover until mouse release, with no desktop release event.
- A touch-only wake followed by touch cancellation cleared the cover. With touch first and mouse held second, the cover cleared early and the desktop received pointerup; a subsequent independent click worked.
