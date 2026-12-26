---
opened: 2026-12-26
landed: 2026-12-26
---

# F112 · Text fields and selected text follow the colour scheme

## Outcome

Under any colour scheme from Display Properties > Appearance, text in the shell's fields and selected text are readable in that scheme's colours. Today four fields and the IE Go button set no text colour and fall back to the browser's black, so in High Contrast Black the address fields are black on black; selected text is the browser's blue in every scheme; and a disabled combo keeps a black arrow. Finding 1 and gap 30 in `spec/quality/2026-12-5.md`.

## Scope

- Fields read `--window-text` (and the new-folder field `--window`), the Go button `--button-text`.
- Selected text uses Selected Items (`--highlight`, `--highlight-text`) in every scheme.
- A disabled combo or drop-down list draws its arrow in the embossed grey pair the disabled toolbar arrow uses.
- Start at `.combo input` in `windoes/styles/window.css`.
- Stay inside `base.css`, `window.css`, `dialogs.css`, `windows-ie.css` and `tests/test-colour-schemes.js`.

## Out of scope

- Scrollbar track and pressed task button colours (gap 31).
- Disabled, tooltip and menu text colours (gap 32).

## Acceptance

- In High Contrast Black, the computed text colour of the IE and Explorer address fields, Run's Open field, the file dialog's File name field and the Go button is white.
- Selected text in Notepad has the scheme's Selected Items background in each scheme.
- The disabled combos on the Appearance and Screen Saver tabs draw an embossed grey arrow.
- `tests/test-colour-schemes.js` checks the three lines above, fails on the old code, and still passes its byte-identical Windows Standard capture.
