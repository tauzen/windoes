---
opened: 2026-12-28
landed: 2026-12-28
---

# F133 · A cancelled touch never leaves the screensaver's cover in place

## Outcome

When a touch that wakes the Pipes screensaver is cancelled by the browser (a `touchcancel` or `pointercancel`, for example when the system takes over the gesture), the screensaver ends and the desktop takes input again at once. Today the clear wake cover stays until a later completed tap, so the next key, move or click does nothing. Found by the review bot on the Pipes PR (#301, review 4); left out of that PR by the owner's choice to stop its fix rounds.

## Scope

- The wake-press guard in `windoes/shell/ScreenSaver.jsx` also ends on `touchcancel` and `pointercancel`, consuming any remaining events of that gesture, and restores focus.
- Start at `swallowPressUntilRelease` in `windoes/shell/ScreenSaver.jsx`.
- Stay inside `ScreenSaver.jsx` and `tests/test-screensaver.js`.

## Out of scope

- Other wake-input changes.

## Acceptance

- In Chromium, a touch start then a touch cancel over a running Pipes leaves no cover; a following key or mouse move reaches the desktop; `tests/test-screensaver.js` checks this with CDP touch events and fails on the old code.
- `tests/test-screensaver.js` still passes its other checks.
