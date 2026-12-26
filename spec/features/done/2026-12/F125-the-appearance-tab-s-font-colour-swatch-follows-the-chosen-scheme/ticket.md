---
opened: 2026-12-27
landed: 2026-12-26
---

# F125 · The Appearance tab's font colour swatch follows the chosen scheme

## Outcome

On the Appearance tab of Display Properties, the font Color swatch shows the chosen scheme's text colour, like the sample above it. Today it paints the applied desktop colour: with Spruce chosen on a Windows Standard desktop, the item swatch is green and the font swatch is teal, which matches nothing on the tab. Gap 33 in `spec/quality/2026-12-5.md`.

## Scope

- The font swatch reads the chosen (draft) scheme, as the item swatch and the sample do, and shows that scheme's window text colour.
- The item swatch keeps showing the draft's desktop colour.
- The font row stays disabled; only the swatch colour changes.
- Start at the second `color-swatch` in `windoes/shell/DisplayProperties.jsx`.
- Stay inside `DisplayProperties.jsx`, `display-properties.css` and a new browser test.

## Out of scope

- Making the Item, Font, Size or Color controls work.
- Other tabs.

## Acceptance

- With each scheme chosen and not yet applied, the font swatch's colour equals that scheme's window text colour; a new browser test checks this and fails on the old code.
- The item swatch still equals the chosen scheme's desktop colour.
- 1x captures at 800x600 of the Appearance tab with Windows Standard, Spruce and High Contrast Black chosen are in the job folder.
- `tests/test-display-properties.js` and `tests/test-colour-schemes.js` pass.
