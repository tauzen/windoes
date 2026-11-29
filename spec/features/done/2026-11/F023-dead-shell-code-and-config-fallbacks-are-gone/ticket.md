---
opened: 2026-11-29
landed: 2026-11-29
---

# F023 · Dead shell code and config fallbacks are gone

## Outcome

The shell ships only code and CSS that something uses, and each config value has one owner. Today `desktop.css` is about 58 KB, mostly inline art for apps no longer on the desktop. Several files keep second copies of config text, so editing one copy does nothing. Nothing a user sees changes.

## Scope

- Dead and duplicated shell CSS: `spec/quality/2026-11.md`, finding 1. Live desktop icons use `url('/icons/…')`.
- Config fallbacks, dead exports and dead files: finding 4.
- The experiment-apps mechanism: finding 8. ASCII Runner gets a dedicated handler like every other icon.
- Starting seam: `windoes/styles/desktop.css`.

## Out of scope

- One app table for desktop, Start menu and Run (F031).
- Palette and font literals (F026, and the pixel font F013).

## Acceptance

- `windoes/styles/desktop.css` is under 5 KB.
- Captures from `spec/research/windoes-ui-fidelity/capture.mjs` show the desktop, the Start menu and the selected-icon tint unchanged.
- Opening ASCII Runner from the desktop and from Programs > Games each gives one window.
- A grep finds no `experimentApps` and no `|| [` fallback next to `WindoesApp.config`.
- `npm run test:all` passes. `tests/test-notepad-open-fresh.js` either runs in the integration list or is deleted with the reason in the PR.
