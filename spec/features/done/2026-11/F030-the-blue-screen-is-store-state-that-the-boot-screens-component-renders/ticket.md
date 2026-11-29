---
opened: 2026-11-29
landed: 2026-11-29
---

# F030 · The blue screen is store state that the boot screens component renders

## Outcome

The blue screen follows the shell state contract: the store holds it, and the boot screens component draws it. Today `windoes/bsod.jsx` writes into React's nodes through `querySelector` and keeps its state in a module variable. The contract forbids both. No test covers the blue screen. The same file also hosts the message-box API under the wrong name.

## Scope

- A `bsod` slice with show and dismiss actions. `windoes/shell/BootScreens.jsx` renders the body and the footer.
- Callers use the message-box API under its own name, not `WindoesApp.bsod.showErrorDialog`.
- One browser test covers show, the layout and dismiss.
- Evidence: `spec/quality/2026-11.md`, finding 12.

## Out of scope

- Blue screen text or layout changes.
- Other `WindoesApp.*` globals.

## Acceptance

- A grep finds no `querySelector` in the blue screen code and no `WindoesApp.bsod.showErrorDialog` callers.
- The new browser test shows the blue screen, checks its layout, and dismisses it.
- A capture of the blue screen looks as it does now.
