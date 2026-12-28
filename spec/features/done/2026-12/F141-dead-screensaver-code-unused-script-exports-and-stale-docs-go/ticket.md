---
opened: 2026-12-28
landed: 2026-12-28
---

# F141 · Dead screensaver code, unused script exports and stale docs go

## Outcome

Three clean-ups from the December review (findings 4, 7 and 22), so that the code and docs say what the shell does. The screensaver listens on the shell window only, since no app frame is same-origin; seven unused script exports go; the state ADR and the architecture doc name the screensaver state, its actions, its saved key, the `windoes-activity` message and the seventh app.

## Scope

- `watchInput` in `windoes/shell/ScreenSaver.jsx` listens on `window` only; the frame listeners, the `load` listener, the set and both `try/catch` blocks go.
- `scripts/wallpaper-art.mjs` and `scripts/build-wallpapers.mjs` drop the exports and parameters nothing uses.
- `docs/adr-react-shell-state-contract.md` and `docs/architecture.md` follow the code; the review lists each gap.

## Out of scope

- The wake guard and any other screensaver behaviour.

## Acceptance

- `grep -n "contentWindow\|addEventListener('load'" windoes/shell/ScreenSaver.jsx` finds only the `windoes-activity` frame check, and `tests/test-screensaver.js` passes, its Minesweeper part included.
- `node --test tests/node/wallpapers.test.js` passes and `node scripts/build-wallpapers.mjs --check` reports no change.
- `grep -c SCREEN_SAVER docs/adr-react-shell-state-contract.md` is at least 3; `grep -n "both drafts" docs` finds nothing; `grep -n virtualboks docs/architecture.md` finds the app list.

Detail and evidence: `spec/quality/2026-12-6.md`.
