---
opened: 2026-12-06
landed: 2026-12-07
---

# F050 · The BIOS and blue screens draw in our own text-mode pixel face

## Outcome

The BIOS screen and the blue screen show their text in an original 8 x 16 text-mode pixel face, drawn for Windoes in the style of a VGA text screen, the same on every OS. Today they ask for Courier New or a DOS font that Windoes does not ship, so each OS shows something else, at 14 px. The vision asks for our own fonts and the same look everywhere.

## Scope

- Draw the face with the font build that makes Windoes Sans and Windoes Mono (`windoes/font-src/`, `scripts/build-ui-font.mjs`): printable ASCII at 8 x 16.
- The BIOS and blue screen rules use it at its native size.
- The Recycle Bin empty text and the Internet Explorer error page use the UI font sizes.
- Evidence: `spec/quality/2026-12.md`, finding 8. Starting seam: the `.bios` and `.bsod` rules in `windoes/styles/base.css`.

## Out of scope

- Blue screen layout or message text.
- Notepad's font.

## Acceptance

- 1x captures of the BIOS and blue screens show the new face with only solid-colour text pixels.
- A grep of `windoes/styles` finds no `Courier New`, `Perfect DOS VGA`, `Px437`, `Lucida Console`, `Tahoma` or `Arial`.
- The font build regenerates the committed files with no diff.

## Notes

Coordinator decision, 2026-12-06: draw an 8 x 16 face rather than reuse Windoes Mono. Windows 98 text-mode screens use 8 x 16 VGA glyphs, and Windoes Mono's 7 px advance and 11 px height would look visibly different; closeness to 98 is the measure. Start after the boot stylesheet split (F052).
