---
opened: 2026-11-29
landed: 2026-11-29
---

# F022 · Notepad text renders in a crisp fixed-pitch pixel font

## Outcome

Notepad shows its text in a fixed-pitch bitmap-style font close to Fixedsys, crisp at 1x on every operating system. Today it asks for Courier New or Lucida Console at 13 px, and browsers render it anti-aliased. This was split from the shell UI font (F013), which draws our own proportional face.

## Scope

- Draw an original fixed-pitch face, Windoes Mono, in the glyph source format that Windoes Sans uses (`windoes/font-src/`), and build it with the same script (`scripts/build-ui-font.mjs`).
- Size it for crisp rendering on the pixel grid, with Fixedsys-like proportions as a target only.
- Starting seam: `.notepad-textarea` in `windoes/styles/notepad-explorer.css`.

## Out of scope

- Microsoft fonts in any form.
- Shell UI text outside the Notepad edit area.

## Acceptance

- A capture of Notepad at 1x shows no grey or coloured anti-aliased pixels in the text.
- Every Notepad character has the same advance width.
- The font files and their licence are in the repository, and the licence allows redistribution.
- The build script rebuilds the committed Windoes Mono files from the glyph source without a diff.

## Notes

The vision allows our own fonts without approval and needs owner approval for third-party ones, so this ticket draws an original face. The F013 folder holds the research on existing fonts.
