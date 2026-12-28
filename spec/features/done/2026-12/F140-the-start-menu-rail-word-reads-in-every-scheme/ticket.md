---
opened: 2026-12-28
landed: 2026-12-28
---

# F140 · The Start menu rail word reads in every scheme

## Outcome

The word "Windoes" on the Start menu's side band is drawn in the caption text colour (white) in every colour scheme. Today it is light grey and nearly disappears in Rainy Day; the owner chose white everywhere (December review, gap 29).

## Scope

- Start at the rail word rule in `windoes/styles/menus.css`; "XD" already uses `--caption-text`.
- The two parts of the word differ by weight alone.

## Out of scope

- The rail gradient and the menu items.

## Acceptance

- In every scheme the rail word's colour is the scheme's `--caption-text`; `tests/test-colour-schemes.js` checks it and fails on the old code.
- At 800x600 in Windows Standard the rail still reads "Windoes" with the bold part as before (capture in the job folder).

Detail and evidence: `spec/quality/2026-12-6.md`.
