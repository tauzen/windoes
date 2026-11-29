# Windoes Mono notes

- **Source.** `windoes/font-src/windoes-mono-regular.txt`, 199 glyphs (printable ASCII, Latin-1, – — ‘ ’ “ ” • …), each 7 × 13 on the Windoes Sans grid: em 11 px, caps 8 px, x-height 6 px, descent 2 px. Letters sit in columns 1-5; columns 0 and 6 are the gap. Zero has a centre dot. No other font was read or traced.
- **Build.** `scripts/build-ui-font.mjs` now checks family consistency per family, not across all files, and takes an optional `pitch fixed` directive: every glyph must have one width, `.notdef` is drawn in that width, `post.isFixedPitch` is 1 and panose proportion is 9. Windoes Sans output is byte-identical.
- **CSS.** `--mono-font` in `base.css` `:root`; `.notepad-textarea` uses it at 11 px. Line height resolves to 13 px from the font metrics.
- **Check.** `tests/test-notepad-font.js` (integration list) measures each sample character's advance and counts colours in a 1x capture of the text area; it fails on the old Courier New rule.
- **Open.** Notepad opens at `left: clamp(120px, 14vw, 200px)`, so at 1024 px its text area starts at x = 149.36. Linux Chromium still draws the glyphs on whole pixels; Windows and macOS were not run, and a renderer with sub-pixel glyph positioning may soften text at that offset. That placement is window-manager work, outside this ticket.
