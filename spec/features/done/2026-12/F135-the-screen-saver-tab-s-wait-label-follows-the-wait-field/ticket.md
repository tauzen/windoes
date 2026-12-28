---
opened: 2026-12-28
landed: 2026-12-28
---

# F135 · The Screen Saver tab's Wait label follows the Wait field

## Outcome

With Pipes chosen, the Wait field works but its label still looks greyed, because one rule greys every label on Display Properties pages other than Background and Appearance. The label must be black when the field is enabled and greyed only under (None). Greyed text also gets one class name instead of two (December review, finding 1).

## Scope

- Start at the greyed-text rule in `windoes/styles/controls.css` and its `.display-page` selectors.
- `DisplayProperties.jsx` sets one greyed class on the labels it greys, including the always-disabled check boxes.

## Out of scope

- The High Contrast Black greyed colour (a later ticket).

## Acceptance

- With Pipes chosen, `label[for=displayWait]` is black with no text shadow; under (None) it is grey and embossed; "Password protected" is grey in both. A case in `tests/test-screensaver.js` checks it and fails on the old code.
- `grep -n "display-page" windoes/styles/controls.css` finds nothing.
- One class name draws greyed text.

Detail and evidence: `spec/quality/2026-12-6.md`.
