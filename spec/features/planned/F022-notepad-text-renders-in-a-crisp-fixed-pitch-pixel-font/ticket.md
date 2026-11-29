---
opened: 2026-11-29
---

# F022 · Notepad text renders in a crisp fixed-pitch pixel font

## Outcome

Notepad shows its text in a fixed-pitch bitmap-style font close to Fixedsys, crisp at 1x on every operating system. Today it asks for Courier New or Lucida Console at 13 px, and browsers render it anti-aliased. This was split from the shell UI font (F013), which draws our own proportional face.

## Scope

- Choose one openly licensed fixed-pitch pixel font, or extend the glyph source and build script that F013 adds with an original fixed-pitch face.
- Self-host it under `windoes/public/` with its licence.
- Starting seam: Notepad styles in `windoes/styles/notepad-explorer.css`. Font research is in the F013 feature folder; Departure Mono is the leading open candidate.

## Out of scope

- Microsoft fonts in any form.
- Shell UI text outside the Notepad edit area.

## Acceptance

- A capture of Notepad at 1x shows no grey or coloured anti-aliased pixels in the text.
- Every Notepad character has the same advance width.
- The font files and their licence are in the repository, and the licence allows redistribution.

## Notes

The owner has not approved a specific font for this ticket. Ask before choosing an existing font.
