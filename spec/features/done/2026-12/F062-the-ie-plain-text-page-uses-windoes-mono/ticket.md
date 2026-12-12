---
opened: 2026-12-08
landed: 2026-12-12
---

# F062 · The IE plain-text page uses Windoes Mono

## Outcome

A text file opened in Internet Explorer shows in Windoes Mono at 11 px, the same face as Notepad, on every OS. Today it uses the OS `monospace` font at 13 px, off the 11 px grid, against the vision's rule of our own fonts only. Evidence: `spec/quality/2026-12-2.md`, finding 10.

## Scope

- The plain-text page links the shared font stylesheet, as the error page next to it already does.
- Starting seam: `plainTextPage` in `windoes/ie-window.jsx`.

## Out of scope

- The HTML page view and the error page.

## Acceptance

- Opening a `.txt` file in IE shows Windoes Mono at 11 px; `document.fonts` in the frame reports it `loaded`.
- A 1x capture of the page shows only solid-colour text pixels.
- `tests/test-html-file-open.js` passes.
