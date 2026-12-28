## Review

- Commit: d967c9e119ea7eef09d8ad713626c5af5b0598db
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/shell/ScreenSaver.jsx:30 — The idle and wake handlers cannot see input in Windoes' own sandboxed apps, not just remote IE pages: their iframes omit allow-same-origin and have opaque origins. Pipes can cover an actively used app, and keys sent to the focused app leave Pipes running.
   Reproduce: Apply Pipes with a one-minute wait, open Minesweeper, and focus its frame (click in the app or run document.querySelector('#minesweeperFrame').focus() in the top-frame console, then return to the page). Move the pointer within Minesweeper for a minute without crossing into the shell. Once Pipes covers it, press Escape without moving the mouse; Pipes stays up until the mouse moves.
   Expected: Activity in bundled apps resets the idle timer, and a wake key dismisses Pipes without reaching the app or losing its prior focus; preserve the iframe sandbox.

### Manual testing

- Served the exact detached head in Vite on a strict localhost port; in Chromium at 800×600 verified the disabled (None) controls, animated monitor, Wait spinner, full-screen Preview, and preserved Preview focus on key dismissal.
- With the two-minute timer shortened to nine seconds only in the browser, confirmed Pipes started despite continuing pointer movement inside focused Minesweeper; Escape did not dismiss it, but a mouse move did.
- With the same browser timer adjustment, confirmed Pipes appeared over idle Notepad and a single wake key preserved its text and focus; reload restored the saved Pipes choice and two-minute wait.
- No local automated test, lint, or type-check suite was run.
