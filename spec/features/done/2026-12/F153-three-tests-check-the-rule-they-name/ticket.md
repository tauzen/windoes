---
opened: 2026-12-31
landed: 2026-12-31
---

# F153 · Three tests check the rule they name

## Outcome

Three browser tests check the behaviour their names promise instead of a side detail, so they fail when that behaviour breaks and keep passing when an unrelated value changes. Tests only.

## Scope

- `tests/test-colour-schemes.js` compares the Start menu background with the scheme's Menu colour (the sample menu bar), not with Button Face.
- `tests/test-print-no-printer.js` checks that Ctrl+P in Notepad is a trusted key whose default is prevented, so the browser's own print dialog cannot open.
- `tests/test-screensaver.js` quiets the crash timers through `window.WIN_ME_SIMULATOR_CONFIG` instead of stubbing `Math.random`, runs the page clock instead of real-time sleeps, and reads the saver list from `screen-savers.mjs`.

## Out of scope

- Product code.
- Other tests' copies of the same patterns.

## Acceptance

- `grep -n "sample.face" tests/test-colour-schemes.js` shows only the dialog and taskbar comparisons.
- With the `preventDefault` call in `windoes/shell/NotepadShortcuts.jsx` removed by hand, `tests/test-print-no-printer.js` fails; with it, the test passes.
- `grep -n "Math.random\|waitForTimeout" tests/test-screensaver.js` finds nothing, and the test passes three runs in a row.
- The three tests pass on main.

Detail and evidence: `spec/quality/2026-12-6.md`, findings 6 and 8.
