---
opened: 2026-12-13
landed: 2026-12-15
---

# F068 · The busy cursor time has a shell name

## Outcome

The busy cursor duration has a name that matches what it does, and its test reads the value instead of copying it. Today `IE_LOADING_INDICATOR_MS` times the busy cursor for Refresh, app windows and Internet Explorer, and `tests/test-busy-cursor.js` copies its value with a "must match" comment. Nothing a user sees changes. Evidence: `spec/quality/2026-12-3.md`, finding 4.

## Scope

- Rename the constant to `BUSY_CURSOR_MS` and update every user and the state ADR.
- The busy cursor test imports the value from `windoes/constants.js`.
- Starting seam: `windoes/constants.js`.

## Out of scope

- The duration value and the cursor image.

## Acceptance

- A grep for `IE_LOADING_INDICATOR_MS` finds nothing.
- `tests/test-busy-cursor.js` holds no copied duration value and passes.
