---
opened: 2026-12-28
landed: 2026-12-28
---

# F137 · Re-choosing the current rendered wallpaper keeps its Display

## Outcome

Clicking the full-screen wallpaper that is already chosen no longer resets Display to Stretch. Display changes to Stretch only when the user picks a different full-screen wallpaper (December review, finding 3).

## Scope

- Start at `changedBackground` in `windoes/desktop-backgrounds.mjs`: stretch only when the wallpaper changes. Fix its doc comment.

## Out of scope

- The wallpaper list itself.

## Acceptance

- In `tests/node/reducer.test.js`, after Still Life with Tile, choosing Still Life again keeps Tile; the check fails on the old code.
- Choosing Blue Hour after Still Life with Tile still sets Stretch.

Detail and evidence: `spec/quality/2026-12-6.md`.
