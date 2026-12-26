---
opened: 2026-12-27
landed: 2026-12-26
---

# F117 · The Internet Explorer address field shows store state

## Outcome

The Internet Explorer address field is drawn from the browser's store state, and Refresh reloads the current page from that state, as the Explorer address field already does. Users see no change. Today the field is a cached element that three places write and read directly, which the styleguide forbids and which makes the next IE change edit hidden DOM state. Finding 8 in `spec/quality/2026-12-5.md`.

## Scope

- The browser slice holds the address field's text; navigating, the AutoComplete list and Back and Forward update it through actions.
- The field is a controlled input; typing updates the store.
- Refresh reads the current page from state, not from the field.
- The module-level cached `#addressInput` goes; the cached frame stays, because the frame load listener needs it.
- Start at the cached `addressInput` in `windoes/ie-window.jsx`.
- Stay inside `ie-window.jsx`, `app-state-reducer.mjs`, `tests/node/reducer.test.js`, `tests/test-ie-address-combo.js` and the state contract ADR.

## Out of scope

- Other IE handlers and the frame listener.
- New address bar behaviour.

## Acceptance

- `git grep -n "addressInput\." windoes/ie-window.jsx` finds nothing.
- Reducer tests cover the address actions.
- Typing an address and pressing Enter, choosing an AutoComplete entry, Back, Forward and Refresh each show the right address in the field.
- `tests/test-ie-address-combo.js`, `tests/test-ie-pages.js` and `tests/test-html-file-open.js` pass.
