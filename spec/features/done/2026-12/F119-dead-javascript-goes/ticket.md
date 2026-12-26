---
opened: 2026-12-27
landed: 2026-12-26
---

# F119 · Dead JavaScript goes

## Outcome

Shell code that nothing reads is removed, so the next reader finds one way to say each thing. Users see no change. Finding 10 in `spec/quality/2026-12-5.md` lists it: a second maximise-button field that only Internet Explorer sets, an action nothing dispatches, three exports and two attributes with no reader, a second hand-built listener set in the store, and a stale comment.

## Scope

- Internet Explorer sets `maximizeBtn: true` like the other windows; `maximizeBtnId` and its readers go.
- `BROWSER_HISTORY_RESET` and its reducer test go.
- The unused exports, the `data-wallpaper` and `data-original-path` attributes, and the stale clause in `constants.js` go.
- `store.mjs` uses `createListenerSet()` from `listener-set.mjs`.
- Start at the maximise fields in `windoes/window-manager/listener-utils.js`.
- Stay inside the files finding 10 lists.

## Out of scope

- The Recycle Bin icon rule and Empty question (finding 9).
- Dead CSS (a separate ticket).

## Acceptance

- `git grep -nE "maximizeBtnId|BROWSER_HISTORY_RESET|data-wallpaper|data-original-path" windoes tests` finds nothing.
- `git grep -n "new Set" windoes/store.mjs` finds nothing.
- Internet Explorer still maximises from its caption button, a title-bar double-click and its taskbar menu.
- `tests/test-window-manager.js`, `tests/test-taskbar-menu.js`, `tests/test-desktop-background.js` and `tests/test-recycle-bin.js` pass.
