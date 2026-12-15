# Styleguide

> Project-owned coding practice for every coordinator, worker, and reviewer turn. Keep this file at or below 1000 lines. The injected copy is capped at 1000 lines. Edit this file to change how agents write and organize code here. It is not product scope and not speech.

## Shape

- Shell code lives in `windoes/`; embedded apps in `windoes/public/applications/*` change only when the ticket says so.
- One concern per stylesheet: shared chrome rules in one sheet, app rules in that app's sheet.
- A shared decision has one home and every user reads it: palette and edges in `base.css` `:root`, the UI font in `--ui-font`, the taskbar height in `--taskbar-height`.
- A size that JS and CSS both need is read from CSS (computed style or the element's box), never copied into `constants.js`.

## Prefer

- Colours from the `base.css` palette variables; add a variable to `:root` before you use a new colour twice.
- Edges from the `--edge-*` rules, never hand-drawn `border-*` bevels.
- `font: inherit` on controls; the font comes from `--ui-font` on `body`. Text sizes that are multiples of 11 px. The one exception is Windoes Text (`--text-mode-font`) at 16 px, its native 8 by 16 cell, on the BIOS and blue screens.
- New shell state as a reducer slice with actions, drawn by a React component (`docs/adr-react-shell-state-contract.md`).
- Classes for chrome styles; inline `style` only for values computed at run time, such as positions.
- Delete code, CSS and tests that a change makes dead, in the same change.
- A test that fails on the old code and passes on the new; a browser test is a `tests/test-*.js` script, which the integration lane runs by name.
- Feature changes leave `CHANGELOG.md` alone; the coordinator writes the changelog after several land.

## Avoid

- Hex colour, font-family or pixel literals that restate a shared variable.
- Module-level `let` state, new `WindoesApp.*` handles, and DOM-as-state writes (`textContent`, `classList` toggles from outside React, cached `querySelector`).
- Fallback copies of config values; `simulator.config.js` is always merged.
- Microsoft assets, fonts or traced glyphs (see the vision).
- `git stash` in job worktrees; all worktrees share one stash.
