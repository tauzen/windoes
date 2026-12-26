---
opened: 2026-12-27
landed: 2026-12-26
---

# F121 · The inert Display Properties combos are disabled drop-down lists

## Outcome

The greyed drop-downs on the Screen Saver, Appearance and Settings tabs of Display Properties use the shell's one drop-down list control, disabled, instead of a local look-alike with its own greyed style. Users see no change. Finding 5a in `spec/quality/2026-12-5.md`.

## Scope

- Each use of the local `Combo` in `DisplayProperties.jsx` becomes a disabled `DropDownList` with its one option.
- `Combo` and its greyed rule in `dialogs.css` go.
- Start at `function Combo` in `windoes/shell/DisplayProperties.jsx`.
- Stay inside `DisplayProperties.jsx` and `dialogs.css`.

## Out of scope

- One drop list for the address bar and AutoComplete (finding 5b).
- Making any of these drop-downs work.

## Acceptance

- `git grep -nE "function Combo|combo input:disabled" windoes` finds nothing.
- 1x captures at 800x600 of the Screen Saver, Appearance and Settings tabs, in Windows Standard and High Contrast Black, are byte-identical before and after, or each difference is named with its cause.
- A disabled drop-down takes no click and no focus by Tab.
- `tests/test-display-properties.js`, `tests/test-colour-schemes.js` and `tests/test-dialog-fits-screen.js` pass.
