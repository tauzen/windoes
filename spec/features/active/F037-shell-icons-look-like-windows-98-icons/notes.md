# F037 notes · core shell icons

## How the icons were made

- Source: `windoes/icon-src/<subject>.txt`, one file per subject, frames `32` and `16`, the Winamp skin's text pixel format. `scripts/build-shell-icons.mjs` writes `windoes/public/icons/<subject>-32.png` and `-16.png`; it rejects any size other than 32 and 16, any colour outside the 16 VGA colours, and the format allows only fully opaque or fully transparent pixels.
- The grids were laid out with a throwaway script of rectangles, lines, ellipses and typed pixel rows, then checked at 1x and 8x. No image was an input: nothing was traced, extracted or converted. Windows 98 screenshots set only size, palette and style targets.
- Internet Explorer is our own drawing of the logo: a blue lower-case "e" lit from the top left, in a tilted gold orbit that passes behind the letter at the top and in front at the bottom.

## Decisions

- Every place that showed the old `my-computer.png`, `recycle-bin.png`, `ie.png` or `folder.png` (including the inline base64 copy of `folder.png` on Explorer folder items) now reads the new file of the right size. That includes stand-ins for other subjects: Windoes Update (IE), Programs and Windoes Explorer (folder), HTML file (IE). Their own art belongs to later icon slices. The four old files are now unused; deleting them belongs to the unused-icon clean-up (F043).
- Task button icons are 16 px (were 14 px), because a 16 px icon in a 14 px box is scaled. The icon review listed this box change with the taskbar glyphs; it is done here because the acceptance needs it.
- `image-rendering: pixelated` now applies only to the six desktop icons still drawn at 48 px. The Shut Down icon inherits `pixelated` from the checkerboard overlay; at 1x it draws 1:1, so it has no effect.
- At browser zoom or a device pixel ratio above 1 the new icons scale smoothly, because the ticket removes `pixelated` for these subjects. Before, the three desktop icons scaled with `pixelated` at every ratio; every other place scaled smoothly. Whether all pixel icons should scale with `pixelated` above 1x is an open question for the owner.

## Checks

- `tests/test-icons.js` (integration list): every slice 1 place draws the new file at its natural size.
- `tests/node/shell-icons.test.js` (unit): committed PNGs match a fresh build of `icon-src/`.
