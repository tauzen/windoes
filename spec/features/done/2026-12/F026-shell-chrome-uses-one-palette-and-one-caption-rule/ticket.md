---
opened: 2026-11-29
landed: 2026-12-05
---

# F026 · Shell chrome uses one palette and one caption rule

## Outcome

Every shell colour comes from the `base.css` palette, and window and dialog captions share one rule. Today about 40 grey and navy literals sit outside the palette. The window caption and the dialog caption repeat the same styles and decide the inactive state in two different ways. Nothing a user sees changes, except one hover edge and one icon border that become true 98 bevels.

## Scope

- One caption rule and caption palette variables: `spec/quality/2026-11.md`, finding 6.
- Palette literals, `--highlight`, the quick-launch hover bevel and inline chrome styles in shell JSX: finding 7.
- Starting seam: the `:root` palette in `windoes/styles/base.css`.

## Out of scope

- Embedded apps under `windoes/public/applications/`.
- The UI font, which the pixel font change (F013) owns.

## Acceptance

- A grep for `#c0c0c0`, `#808080` and `#000080` in `windoes/styles` and `windoes/shell` finds only the `:root` block.
- A focused window, a window behind an open dialog, and a dialog behind an overwrite prompt look as they do now in captures.
- The quick-launch hover and the Run dialog icon use the 98 edge rules.

## Notes

Start after the window menu bars change (F035) lands. Both edit `utility-windows.jsx` and the menu styles.
