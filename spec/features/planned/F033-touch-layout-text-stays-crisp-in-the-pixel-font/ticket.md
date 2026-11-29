---
opened: 2026-11-29
---

# F033 · Touch layout text stays crisp in the pixel font

## Outcome

On screens below 700 px wide, shell text in Windoes Sans, our own pixel font, has the same hard 1-pixel edges as on the desktop layout. Today the touch layout sets text to 12, 13, 14 and 16 px. The font is drawn on an 11 px grid, so at those sizes its pixels are uneven and soft.

## Scope

- Touch-layout text sizes use only sizes where the font stays on the pixel grid (11 px or 22 px). Larger touch targets come from padding, not from text size.
- Starting seam: the `font-size` rules in `windoes/styles/responsive.css`.

## Out of scope

- The desktop layout.
- Notepad text (F022) and embedded apps.

## Acceptance

- At 600x800, captures of the taskbar, Start menu, a menu and a dialog show only solid colours in UI text pixels.
- Touch targets in the touch layout are no smaller than they are today.
- A grep of `windoes/styles/responsive.css` finds no `font-size` other than 11 px or 22 px.

## Notes

Start after the pixel font change (F013) lands.
