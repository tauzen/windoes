---
opened: 2026-12-19
landed: 2026-12-21
---

# F087 · The docs name only handles, slices and actions that exist

## Outcome

The state ADR, the architecture notes and the README describe the shell as it is. Today they name a removed `bsod` handle, an old line reference, the old Programs and Games flags, a missing Explorer action, and a second, stale copy of the slice list. A worker who reads them is misled. Nothing a user sees changes.

## Scope

- Finding 9 in `spec/quality/2026-12-4.md` lists each wrong line.
- Correct the ADR and `docs/architecture.md`; in `README.md`, replace the copied slice list with the existing link to the ADR and fix the `Desktop.jsx` path.
- Start at `docs/adr-react-shell-state-contract.md`.
- Edit only `docs/` and `README.md`.

## Out of scope

- Code changes.
- New documentation.

## Acceptance

- `grep -nE "bsod.*browser|app-state.ts:33|Programs and Games" docs README.md` finds nothing.
- Every slice, handle and action the ADR names exists in `windoes/` (a grep per name, saved in the job folder).
- Prettier passes on the edited files.
