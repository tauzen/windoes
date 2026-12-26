# Outcome

Dead JavaScript is gone: the IE-only `maximizeBtnId` and its readers, the undispatched `BROWSER_HISTORY_RESET` (also from the ADR), three unused exports, two unread attributes, a stale comment, and the store's own listener set, which now uses `createListenerSet()`. While probing, the worker found that a real title-bar double-click maximised no window; the coordinator fixed that separately in PR #283. The owner merged PR #281 as `2f38eecdc07cee3462ed15663ffaa4766496f8d1` after the review bot approved it with no findings.
