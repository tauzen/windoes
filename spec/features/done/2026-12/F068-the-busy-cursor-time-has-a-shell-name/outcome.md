# Outcome

The busy cursor duration is named `BUSY_CURSOR_MS` (was `IE_LOADING_INDICATOR_MS`), and `tests/test-busy-cursor.js` imports it instead of copying 2000. Nothing a user sees changed. The owner merged PR #212 as `499a31688e0422edd1fc3336369eb7f310e1cb6c`.
