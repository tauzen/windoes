---
opened: 2026-12-13
landed: 2026-12-15
---

# F069 · Text-mode colours come from the palette

## Outcome

The BIOS, blue screen and shut-down screen colours come from named palette variables, like every other shell colour. Today `windoes/styles/boot.css` writes VGA grey, blue, black and white as hex literals, several of them more than once, against the styleguide rule to add a variable before a colour is used twice. Nothing a user sees changes. Evidence: `spec/quality/2026-12-3.md`, finding 7.

## Scope

- Text-mode black, grey, blue and white variables in the `:root` block of `windoes/styles/base.css`, used by `boot.css`.
- The shut-down screen black reuses the text-mode black.
- The boot splash band colour stops stay as they are; each is used once.
- Starting seam: `windoes/styles/boot.css`.

## Out of scope

- The BIOS and blue-screen font and layout.

## Acceptance

- `grep -nE '#[0-9a-f]{3,6}' windoes/styles/boot.css` lists only the splash band stops.
- 1x captures of the BIOS screen and the blue screen are byte-identical before and after.
- `tests/test-bsod.js` passes.
