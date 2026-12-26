---
opened: 2026-12-27
landed: 2026-12-26
---

# F126 · The Appearance sample reuses the title bar rule and one sunken well

## Outcome

The Appearance tab's sample captions are drawn by the shell's own title bar rule, and the three sunken desktop-colour wells in Display Properties (the monitor screen, the pattern preview and the Appearance sample) share one rule. Users see no change. A later change to how a caption or a well looks then edits one place. Finding 6 in `spec/quality/2026-12-5.md`.

## Scope

- The sample's active and inactive captions join the active and inactive title bar selector groups in `window.css`; their restated gradients, colours, height, padding and weight in `display-properties.css` go.
- The sample captions do not take the `dialog-titlebar` class, whose `:has()` rules would grey them.
- One rule draws the three wells; each keeps only its own size.
- Start at `.sample-caption` in `windoes/styles/display-properties.css`.
- Stay inside `window.css`, `display-properties.css` and `tests/test-colour-schemes.js`.

## Out of scope

- Moving controls into a controls sheet (finding 4).
- Any visible change.

## Acceptance

- `git grep -c "background-clip: content-box" windoes/styles/display-properties.css` gives 1.
- 1x captures at 800x600 of the Background tab, the Pattern dialog and the Appearance tab with Windows Standard, Spruce and High Contrast Black chosen are byte-identical before and after.
- A real window's title bar captures at 800x600 are byte-identical before and after, active and inactive.
- `tests/test-colour-schemes.js`, `tests/test-appearance-swatches.js` and `tests/test-display-properties.js` pass.
