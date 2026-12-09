---
opened: 2026-12-06
landed: 2026-12-09
---

# F049 · The pixel-art build tools share one codec module

## Outcome

The shell icon, UI font and Winamp skin builds each import the shared pixel-sheet parser and PNG encoder from one neutral module. Today the icon and font builds import them from the Winamp skin build, so a Winamp skin change can break the shell icon check, and shell icon errors are named `SkinSourceError`.

## Scope

- Move `parseSheet`, `encodePng`, `pngMatches` and the error class into `scripts/pixel-sheet.mjs`; rename the error `PixelSourceError`.
- All three builds import from it.
- `build-shell-icons.mjs --check` also reports a built PNG whose source frame no longer exists, as the Winamp check already does.
- Evidence: `spec/quality/2026-12.md`, findings 7 and 4. Starting seam: the imports at the top of `scripts/build-shell-icons.mjs`.

## Out of scope

- Changing any built file under `windoes/public/`.
- Deleting unused icons (F043).

## Acceptance

- `node scripts/build-shell-icons.mjs --check`, `node scripts/build-ui-font.mjs --check` and `node scripts/build-winamp-skin.mjs --check` pass, and no file under `windoes/public/` changes.
- No script imports from `scripts/build-winamp-skin.mjs` except the Winamp build and its tests.
- With one icon frame removed from its source, the icon check fails and names the stale PNG.
