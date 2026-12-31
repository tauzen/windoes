---
opened: 2026-12-31
landed: 2026-12-31
---

# F152 · One rule decides that a message comes from an app frame

## Outcome

The shell trusts a message from an embedded app by one rule, in one place. Today the app bridge trusts six listed frames and the screensaver trusts any opaque-origin frame, Internet Explorer's included, so the two disagree about which frames may speak. No visible change.

## Scope

- Start at the message checks in `windoes/app-windows.jsx` and `windoes/shell/ScreenSaver.jsx`: one exported function decides whether a message comes from an app frame; both listeners use it.
- The comments in `windoes/public/applications/shared/activity.js` and the message section of `docs/architecture.md` state that one rule.

## Out of scope

- The bridge's replies or the rights it grants.
- Which apps send activity messages.

## Acceptance

- `grep -n "origin !== 'null'\|origin === 'null'" windoes/*.jsx windoes/shell/*.jsx` finds one line.
- A sandboxed app's input still restarts the screensaver wait: `tests/test-screensaver.js` passes, its Minesweeper part included.
- `tests/test-app-sandbox.js` passes.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 24.
