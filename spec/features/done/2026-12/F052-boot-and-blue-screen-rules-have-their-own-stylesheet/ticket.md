---
opened: 2026-12-06
landed: 2026-12-06
---

# F052 · Boot and blue screen rules have their own stylesheet

## Outcome

The boot screen, BIOS screen, splash band and blue screen rules live in their own stylesheet, so `base.css` holds only the fonts, palette, edges and scrollbars every surface uses. Today about half of `base.css` is boot and blue screen rules, so each of those changes edits the palette file. Nothing a user sees changes.

## Scope

- Move the boot, BIOS, splash, blue screen and drag overlay rules from `windoes/styles/base.css` into `windoes/styles/boot.css` without editing any rule; import it after `base.css`.
- Evidence: `spec/quality/2026-12.md`, finding 10.

## Out of scope

- Any rule edit, including fonts (F050).

## Acceptance

- The removed and added lines are the same, apart from section comments.
- Captures of the BIOS, splash and blue screens show no change.
- `tests/test-bsod.js` and `tests/test-boot-splash.js` pass.

## Notes

Start after the window chrome stylesheet split (F027) lands.
