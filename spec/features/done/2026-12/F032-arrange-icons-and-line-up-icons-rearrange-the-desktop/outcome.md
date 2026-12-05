# Outcome

Line Up Icons moves each desktop icon to the nearest free grid cell, and Arrange Icons returns the default column order; both save through the icon-drag storage key, so they survive a reload. The grid cell is read from the rendered icon box and the icon area padding. Merged in PR #172 (`d5fbe39`). `tests/test-desktop-arrange.js` failed on the old code. The worker stopped on a provider rate limit after its commit; the coordinator ran the full test lane before the PR.
