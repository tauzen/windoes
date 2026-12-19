---
opened: 2026-12-18
landed: 2026-12-19
---

# F083 · Rules stop restating the 11 px body size

## Outcome

The shell's UI text size is set in one place, `body` in `base.css`, and every rule that only restated it is gone. Today `font-size: 11px` is written about 25 more times across eight stylesheets, so a later change to the UI size would have to edit all of them. Nothing a user sees changes.

## Scope

- Delete each `font-size: 11px` whose element already inherits the body size.
- Where an element does not inherit it (a form control without `font: inherit`, an element inside an inline `style` or a different root), give it `font: inherit` instead of a size.
- Leave other sizes alone: the touch layout's sizes in `responsive.css`, the 16 px text-mode font, and sizes that differ from 11 px.
- Start with the ten copies in `windoes/styles/dialogs.css`.
- This job runs alone, so it may edit any stylesheet under `windoes/styles/`; do not edit `windoes/public/applications/`.

## Out of scope

- Other repeated values (colours, line heights, paddings).
- Changing any font, size or layout.

## Acceptance

- `git grep -n "font-size: 11px" -- windoes/styles` finds only the `body` rule in `base.css`.
- The survey capture (`spec/research/windoes-ui-fidelity/capture.mjs`) gives the same font size for every measured element in `metrics.json` before and after.
- The survey's 1x captures are byte-identical before and after, or each difference is named in the PR with its cause.
- `tests/test-touch-layout-text.js` and the full integration lane pass.
