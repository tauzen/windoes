# Outcome

The IE address field is a controlled input drawn from `browser.address`, and the cached `#addressInput` is gone. Refresh reloads the current history entry through `navigate()` and ignores typed text, as Internet Explorer 5 does; `tests/test-app-sandbox.js` now proves Refresh keeps the sandbox rule and fails if it opens typed text or skips `navigate()`. The owner merged PR #280 as `9379bdfdd1e092d84b135bac476d62644ae41d12` after the review bot approved it with no findings.
