## Review

- Commit: efdf1b6c3f04a5fbf5e42eac93e72e32e794d66d
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: 3fa6278c49351862047ed5c47bb13e5567f21a62

### Findings

1. [BLOCKING] windoes/shell/ScreenSaver.jsx:204 — A right-click that wakes Pipes opens the desktop context menu because the cover disappears on mousedown before Chromium dispatches contextmenu.
   Reproduce: Apply Pipes with Wait set to 1 minute. Close Display Properties, park the pointer on empty desktop space, and wait for Pipes. Without moving the pointer, right-click once. In Chromium, Pipes disappears and the desktop context menu opens. To trigger the same cover without waiting, run WindoesApp.state.dispatch({type:'SCREEN_SAVER_START',saver:'pipes'}) from the top-frame console.
   Expected: The complete wake click is consumed: it dismisses Pipes without opening a menu or sending a derived click or contextmenu event to the restored desktop or app.
2. [NON-BLOCKING] windoes/shell/ScreenSaver.jsx:197 — An initial Chromium mouse move can report zero movement deltas even when entering a new viewport coordinate, so this still misses the first move after keyboard-only Preview.
   Reproduce: Save Pipes, reload without moving the mouse, then open Display Properties > Screen Saver and activate Preview using the keyboard. In Chromium send one CDP Input.dispatchMouseEvent with type mouseMoved, x 111, y 121; the event reports movementX=0 and movementY=0 and Pipes stays up. Send another mouseMoved at x 130, y 140; it dismisses.
   Expected: The first real pointer motion should dismiss Pipes even when there is no prior pointer position, without dismissing it for a stationary pointer.

### Manual testing

- Served the exact detached head with Vite on strict localhost port 43101 and used Chromium; checked the disabled None controls, Pipes monitor, full-screen Preview, and persistence of Pipes with a one-minute wait after reload.
- Verified that the held wake key and its repeats leave Notepad unchanged and restore focus on release, and that the next independent key types normally.
- Verified that the drawing resizes from an 800×600 to a 1000×500 backing bitmap and continues drawing.
- With the real one-minute timer, mouse activity inside focused Minesweeper kept Pipes off past one minute; inactivity started it, and Escape returned focus to the frame.
- Reproduced the right-click opening a desktop context menu and the ignored first CDP mouse move after keyboard-only Preview.
- Did not run local automated tests, lint, or type-check suites.
