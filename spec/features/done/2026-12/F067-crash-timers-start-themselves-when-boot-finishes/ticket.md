---
opened: 2026-12-13
landed: 2026-12-15
---

# F067 · Crash timers start themselves when boot finishes

## Outcome

The random crash timers start on their own when boot finishes, and the `WindoesApp.bsod` handle goes. Today the boot code calls two schedule functions through that handle, and one test calls a third. The timers already watch the store, so they can start the same way they restart. Nothing a user sees changes. Evidence: `spec/quality/2026-12-3.md`, finding 1.

## Scope

- The crash timers start both quiet intervals when the store reports boot finished.
- The schedule calls in the boot code and the `WindoesApp.bsod` handle and its typed slot go.
- `tests/test-bsod.js` raises a blue screen through the store.
- Starting seam: the store subscription in `windoes/crash-timers.mjs`.

## Out of scope

- Timer intervals and message texts.

## Acceptance

- With a fixed random source, the first random crash comes one quiet interval after boot finishes, and none before it.
- A grep of `windoes/` and `tests/` for `WindoesApp.bsod` finds nothing.
- `tests/test-bsod.js` and `tests/node/crash-timing.test.js` pass.
