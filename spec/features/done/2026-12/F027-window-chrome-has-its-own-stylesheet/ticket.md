---
opened: 2026-11-29
landed: 2026-12-06
---

# F027 · Window chrome has its own stylesheet

## Outcome

The frame, caption, caption buttons, menu bar and toolbar shared by every window live in their own stylesheet. Today they sit in the Internet Explorer stylesheet, so every chrome change edits an app file. Nothing a user sees changes.

## Scope

- Move the generic window chrome from `windoes/styles/windows-ie.css` into `windoes/styles/window.css` without editing any rule. Import it before the app sheets.
- Evidence: `spec/quality/2026-11.md`, finding 16.

## Out of scope

- Any rule edit.
- Splitting `notepad-explorer.css`.

## Acceptance

- A diff of the moved rules shows no edits.
- Captures from `spec/research/windoes-ui-fidelity/capture.mjs` show no changes.

## Notes

Start after the app table change (F031) lands. It edits the caption icon rules in `windows-ie.css` that this change moves.
