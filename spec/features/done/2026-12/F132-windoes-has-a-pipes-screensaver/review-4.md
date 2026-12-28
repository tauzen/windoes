## Review

- Commit: 59217c509a9d2bee3190a80fd8345afe87092116
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: efdf1b6c3f04a5fbf5e42eac93e72e32e794d66d

### Findings

1. [BLOCKING] windoes/shell/ScreenSaver.jsx:182 — A cancelled wake touch leaves an invisible cover intercepting desktop input. The press guard finishes on mouseup or touchend but ignores cancellation; Escape and movement cannot dismiss it once waking has begun.
   Reproduce: In Chromium, start Pipes using Preview, then send CDP Input.dispatchTouchEvent with {type:'touchStart',touchPoints:[{x:700,y:450}]} followed by {type:'touchCancel',touchPoints:[]}. Chromium emits a trusted pointercancel. Press Escape and move the mouse: #screenSaver.waking still covers the desktop. A later completed tap clears it.
   Expected: End the cancelled wake gesture and restore focus and desktop interaction without requiring another tap; consume any remaining events from the original gesture. Cover the cancellation path in the regression test.

### Manual testing

- Served the exact detached head on strict localhost port 43137 and checked in Chromium that None disables Wait, Pipes renders a monitor canvas, Apply saves the spinner value, and Escape dismisses Preview and restores focus.
- Verified that the wake right-click opens no desktop context menu, the next right-click opens it, and one mouse move after keyboard-only Preview dismisses Pipes after the settle interval even with zero reported movement deltas.
- Verified the canvas backing bitmap follows an 800×600 to 1000×500 resize.
- Shortened the one-minute timeout to four seconds in the browser only; continuous input inside sandboxed Minesweeper kept Pipes off, idle started it, and Escape returned focus to the frame.
- Reproduced the stuck transparent cover after a trusted Chromium touch cancellation; Escape and pointer movement did not clear it, but a later completed tap did.
- No local automated test, lint, or type-check suite was run.
