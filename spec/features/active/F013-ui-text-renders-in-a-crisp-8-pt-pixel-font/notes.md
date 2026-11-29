# Font selection notes

- Owner decision (2026-11-29): draw an original proportional pixel face, regular and bold. The existing-font candidates below are background, not options for this ticket.
- Cherry regular and bold rendered without grey pixels in a Linux Chromium 1x sample at 11 px, but are monospaced. Its permissively licensed BDF sources and the tested third-party TTF conversion need provenance and conversion verification before distribution.
- Fusion Pixel is proportional, but its 10 px face showed grey antialiasing at 11 CSS px and its bold is algorithmic. Ark Pixel has 10 px and 12 px designs; no designed bold was established. These findings do not establish that no suitable proportional font exists.
- Departure Mono is an OFL-licensed Notepad lead, not an approved face. It rendered sharply in a Linux Chromium sample; its Fixedsys resemblance and glyph provenance are not established.
- `browser-report.md` records captures and measurement limits; `report-3.md`, `report-4.md` and `judgment-2.md` record the later proportional search. No Windows or macOS browser result or legal clearance was established.
- Capture artifacts are in `.limen/jobs/2026-11-28-f013-pixel-font-browser-evidence-3b243af2/`; job directories are not durable project history. The report records upstream sources and reproduction steps.

## Windoes Sans implementation

- **Source and build.** Glyphs are text grids in `windoes/font-src/windoes-sans-{regular,bold}.txt` (13 rows, `#` ink, width = advance). `scripts/build-ui-font.mjs` writes `windoes/public/fonts/*.woff`; `--check` compares decompressed tables, and `tests/node/ui-font.test.js` runs it. `--preview out.png` draws every glyph at 1x.
- **Metrics.** 100 units per pixel, em 11 px (UPM 1100), ascent 11 px, descent 2 px, cap height 8, x-height 6. Every outline edge sits on the pixel grid at 11 px and 22 px.
- **Why COLR.** Pixel-aligned outlines alone still got LCD colour fringes in Linux Chromium (sub-pixel filtering spreads across edges). Each glyph is therefore also a one-layer COLR v0 glyph in the text colour; browsers draw colour glyphs with greyscale coverage only, so edges stay hard. A control build without COLR/CPAL showed the fringes again. Embedded bitmaps (EBDT/EBLC) were not tried: Chromium's font sanitizer is believed to drop them from web fonts (not checked).
- **Sizes.** Only multiples of 11 px are crisp. The Start banner and the "safe to turn off" screen use 22 px for this reason. The touch layout in `responsive.css` still sets 12–16 px sizes; those render soft.
- **Not covered.** Windows (DirectWrite) and macOS rendering were not run; COLR greyscale drawing there is expected, not observed. The Notepad textarea (its fixed-pitch font is F022), the IE address-bar "e" icon (a Times New Roman glyph) and embedded apps keep their own fonts.
- **Characters.** Printable ASCII, all of Latin-1, – — ‘ ’ “ ” • … and ▶ (menu arrow). Other characters fall back to `sans-serif`.
