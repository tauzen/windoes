# Outcome

The blue screen is a `bsod` store slice (`BSOD_SHOW`, `BSOD_DISMISS`) that `BootScreens.jsx` renders; `windoes/bsod.js` only picks a message, beeps and runs the random timers. Message-box callers use `WindoesApp.errorDialog.show`. Merged in PR #162 (`82d921a`). `tests/test-bsod.js` covers show, the body and footer split, and dismiss. `WindoesApp.bsod.triggerBSOD` stays because the capture script calls it.
