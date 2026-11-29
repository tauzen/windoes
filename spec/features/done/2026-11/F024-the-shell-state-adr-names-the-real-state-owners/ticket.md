---
opened: 2026-11-29
landed: 2026-11-29
---

# F024 · The shell state ADR names the real state owners

## Outcome

A worker who reads the shell state contract (`docs/adr-react-shell-state-contract.md`) learns where each piece of state really lives. Today the ADR and the store declare a `selection` slice and context-menu flags that nothing writes or reads. The real owners are component state, a DOM class and `localStorage`. A retired June quality report also still claims to be the quality record.

## Scope

- Delete the eight unused `initialState` fields and their types: `spec/quality/2026-11.md`, finding 2.
- Correct the ADR slice table to name the component-local owners.
- Delete `docs/code-quality-report.md`. Move its one open item into the ADR as one sentence: finding 9.
- Starting seam: `windoes/app-state-reducer.mjs`.

## Out of scope

- Moving component state into the store.
- The blue screen state (F030).

## Acceptance

- A grep for each deleted field name finds nothing.
- A grep for `code-quality-report` finds nothing.
- Each state owner the ADR table names exists in the code at the place it cites.
- `npm run typecheck` and `npm run test:unit` pass.
