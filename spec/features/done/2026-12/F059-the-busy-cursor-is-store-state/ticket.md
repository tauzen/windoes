---
opened: 2026-12-08
landed: 2026-12-12
---

# F059 · The busy cursor is store state

## Outcome

The busy cursor shown after Refresh or while an app opens comes from a store flag that the shell renders. Today the Internet Explorer module toggles a class on `document.body` from outside React, keeps the timer in a module-level variable and publishes a `WindoesApp.ui.setBodyLoading` handle, so the desktop's Refresh only works once that module has loaded. Nothing a user sees changes. Evidence: `spec/quality/2026-12-2.md`, finding 5.

## Scope

- A `busy` flag in a store slice, set and cleared by actions; the timer lives in the code that dispatches them.
- The shell root renders the busy cursor from the flag; the ADR slice table names it.
- Starting seam: `body_loading` in `windoes/ie-window.jsx`.

## Out of scope

- The busy-cursor image or its duration (`IE_LOADING_INDICATOR_MS`).

## Acceptance

- Desktop Refresh and opening an app show the busy cursor for `IE_LOADING_INDICATOR_MS`, then the normal cursor.
- A grep of `windoes/` for `setBodyLoading` and `classList.add('loading')` finds nothing.
- `npm run typecheck` and `npm test` pass.
