# Outcome

Notepad text renders in Windoes Mono, an original fixed-pitch pixel font drawn for Windoes (7 px advance, 11 px em, ASCII and Latin-1), MIT licensed. Its glyph grid lives beside Windoes Sans in `windoes/font-src/` and is built by the same script, which now rejects off-width glyphs in a `pitch fixed` font. Notepad uses it through `--mono-font`. Merged in PR #167 (`b222c66`). `tests/test-notepad-font.js` checks the 7 px advance and a black-and-white capture. Windows and macOS rendering were not checked.
