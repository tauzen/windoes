# Outcome

Dead shell CSS, duplicate config fallbacks, dead exports, two dead files and the experiment-apps path are gone; `desktop.css` fell from 57.6 KB to 2.3 KB, and ASCII Runner opens through its own handler. Merged in PR #159 (`2e97e2b`). Before and after captures matched except the tray clock, the animated boot band and the random blue screen message (`pixel-compare.txt` in the job folder, not durable). `WindoesApp.bsod.triggerBSOD` stays: the capture script calls it, so quality finding 4 was wrong about it. `tests/test-notepad-open-fresh.js` now runs in the integration suite.
