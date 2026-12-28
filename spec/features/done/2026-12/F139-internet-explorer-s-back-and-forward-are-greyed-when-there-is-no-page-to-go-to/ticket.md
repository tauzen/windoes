---
opened: 2026-12-28
landed: 2026-12-28
---

# F139 · Internet Explorer's Back and Forward are greyed when there is no page to go to

## Outcome

In a fresh Internet Explorer window, Back and Forward are greyed, as in Windows 98 and as the Explorer toolbar already does. They come alive when the history allows (December review, gap 27).

## Scope

- Start at the toolbar in `windoes/ie-window.jsx`: the View menu already knows the answer.
- Two selectors over the browser state that the View menu and the toolbar both read.

## Out of scope

- Back and Forward drop arrows; IE toolbar art.

## Acceptance

- In a fresh IE window `#backBtn` and `#forwardBtn` are disabled; after following one link Back is enabled; after Back, Forward is enabled. A browser test checks it and fails on the old code.
- `tests/test-ie-address-combo.js` and `tests/test-ie-pages.js` still pass.

Detail and evidence: `spec/quality/2026-12-6.md`.
