---
opened: 2026-12-26
landed: 2026-12-26
---

# F115 · Docs and the fidelity capture cover what the shell has now

## Outcome

The state contract and architecture docs name only state, actions and handles that exist, and the fidelity capture script shoots every 98 surface the shell now draws, so the next quality pass needs no separate probes. Today the docs name a removed Run handle and a removed clock tooltip state and miss recent actions, and the capture has no Display Properties, tooltip, address list or non-standard scheme. Findings 12 and 14 in `spec/quality/2026-12-5.md`.

## Scope

- `docs/adr-react-shell-state-contract.md` and `docs/architecture.md` match the code: the slices, actions, pre-store state and handles listed in finding 12.
- `spec/research/windoes-ui-fidelity/capture.mjs` adds numbered shots of each Display Properties tab, the Pattern dialog, an open address list, a tooltip, the Favorites submenu, Log Off and Arrange Icons, and one full-screen shot per colour scheme.
- Start at finding 12's list in the quality file.
- Stay inside those three files.

## Out of scope

- Changing shell code to match the docs.
- Comparing the captures with Windows 98.

## Acceptance

- `git grep -nE "clockTip|runDialog|truncation budgets" docs` finds nothing.
- Every action type in `windoes/app-state-reducer.mjs` appears in the ADR's action list, checked by a script whose output is in the job folder.
- One run of the capture at 800x600 writes a shot for each surface above and one per scheme; their file list is in the job folder.
