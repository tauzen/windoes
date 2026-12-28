# Outcome

A waking touch that the browser cancels (`touchcancel` with no touches left, or `pointercancel`) now ends the Pipes screensaver and removes its clear cover, so the desktop takes the next input. `tests/test-screensaver.js` covers it with CDP touch events. Open note: a cancelled second touch while the waking mouse button is still held clears the guard early (in `.limen/quality-notes.md`). The owner merged PR #302 as `c9246277c8cc982ffe293a0d64f8e427cb05c801` after the review bot approved it.
