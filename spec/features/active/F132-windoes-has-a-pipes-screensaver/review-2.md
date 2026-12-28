## Review

- Commit: 3fa6278c49351862047ed5c47bb13e5567f21a62
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: d967c9e119ea7eef09d8ad713626c5af5b0598db

### Findings

1. [BLOCKING] windoes/shell/ScreenSaver.jsx:155 — Holding a wake key sends its auto-repeat to the restored app, so one wake press can edit the user's document.
   Reproduce: Apply Pipes with a one-minute wait. Open Notepad, type hello, leave the editor focused and wait for Pipes. Press and hold X until the keyboard starts repeating, then release it. In Chromium the initial keydown dismissed Pipes without editing, but the repeat from the same press changed hello to hellox.
   Expected: Consume the entire wake keystroke through key release, including repeats, and allow the next independent press to reach the restored app.
2. [NON-BLOCKING] windoes/shell/ScreenSaver.jsx:149 — The first real mouse move is discarded when the shell has not seen a prior mouse position.
   Reproduce: Save Pipes, reload without moving the mouse, use the keyboard to focus Preview in Display Properties and press Space. In Chromium, send one mouseMoved event to a new coordinate, then stop; Pipes stays up. Send a second move to a different coordinate; it dismisses.
   Expected: A real first mouse move dismisses Pipes even if the shell had no prior pointer position; a stationary pointer does not.
3. [NON-BLOCKING] windoes/shell/ScreenSaver.jsx:101 — The canvas bitmap keeps its original size when the cover resizes, stretching the pixel art and turning round joints into ovals.
   Reproduce: Start Pipes at 800×600, then resize the viewport to 1000×500 without sending input to the page. Chromium reports a 1000×500 CSS canvas with the original 800×600 backing bitmap.
   Expected: Update the backing bitmap and pipe grid when the canvas size changes so the drawing stays one canvas pixel per CSS pixel.

### Manual testing

- Served the exact detached head on strict localhost port 43181; in Chromium verified the (None) controls, animated monitor, keyboard and mouse Preview paths, and persisted Pipes and one-minute wait after a reload.
- Shortened the idle delay only in Chromium and confirmed repeated real key events inside sandboxed Minesweeper kept Pipes away, inactivity started it, and Escape returned focus to the frame.
- Reproduced Notepad modification from a held wake key, the ignored first movement after keyboard-only Preview, and a stale canvas bitmap after resizing.
- Did not run local automated tests, lint, or type-check suites.
