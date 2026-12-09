---
opened: 2026-12-06
landed: 2026-12-09
---

# F051 · Window colours come from the palette

## Outcome

The white and black of list, edit and dialog backgrounds and text come from named palette variables, like the greys and navy already do. Today `#fff` and `#000` appear 26 times outside the palette, and three single-use colours in the dialog styles have no name. Nothing a user sees changes, unless one of the three single-use colours turns out not to be a 98 colour.

## Scope

- Add `--window` and `--window-text` to `:root` in `windoes/styles/base.css`, the Windows Standard scheme names, and use them.
- Check `#d9e2f3`, `#a00000` and `#ff8000` in `dialogs.css` against 98; use a palette variable or name each in `:root`.
- Evidence: `spec/quality/2026-12.md`, finding 9.

## Out of scope

- The boot and blue screen rules (F050, F052).
- Embedded apps.

## Acceptance

- A grep for hex colour literals in `windoes/styles` finds them only in `:root` and in the boot and blue screen rules.
- Before and after captures show no change, or each change is a single-use colour moved to its 98 value and named in the PR.
