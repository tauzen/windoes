---
opened: 2026-11-28
landed: 2026-11-29
---

# F013 · UI text renders in our own crisp 8 pt pixel font

## Outcome

All shell UI text renders in an original proportional pixel font, regular and bold, drawn for Windoes at the Windows 98 8 pt UI size (11 px). It looks the same on every operating system, with no anti-aliased colour fringes. Today the stack asks for MS Sans Serif, and browsers render Liberation Sans, Microsoft Sans Serif with ClearType, or Tahoma instead. The owner chose an original face because no open font met the licence, weight and crispness needs (research in this folder).

## Scope

- Draw the glyphs as our own design with 98-like metrics: printable ASCII and the Latin-1 letters the shell shows, regular and bold.
- Keep the glyphs in a hand-editable source in the repository, plus a script that builds the web font from it. The built font files and the licence are committed, self-hosted under `windoes/public/`.
- Define the font once in a `--ui-font` variable in `windoes/styles/base.css`. Other rules use `font: inherit`.
- Toolbar labels move from 10 px to the 11 px UI size.
- Starting seam: `windoes/styles/base.css` and the research report `spec/research/windoes-ui-fidelity/report.md`, section "Fonts".

## Out of scope

- Tracing, converting or sampling Microsoft fonts or screenshots of them. The 98 font sets size, cap height and spacing targets only.
- The Notepad fixed-pitch font (F022), and fonts inside embedded apps.

## Acceptance

- `node spec/research/windoes-ui-fidelity/capture.mjs` shows the new font in the taskbar, menus, dialogs and title bars.
- The new captures show no grey or coloured anti-aliased pixels in UI text at 1x.
- The build script regenerates the committed font files from the glyph source without a diff.
- A grep finds the UI font stack in one place only.
- The licence file in the repository allows redistribution.
