**Do not approve either font yet.** Neither establishes an independently drawn regular-and-bold pair designed for 11 CSS px and proven crisp in a 1x browser.

Galmuri has a regular and bold pair, but upstream specifies 12 px and says its regular Latin-1 glyphs are not all the author’s own creations. Fusion Pixel has wider documented coverage, but its nearest designs are 10 and 12 px, its bold is algorithmic, and it combines glyphs from several sources. Both use SIL OFL 1.1, which permits bundling with the copyright notice and licence.

Sources: [Galmuri design and provenance](https://github.com/quiple/galmuri/blob/71e1cacf1437a11220307120e63e30bc275312d4/README.md), [Galmuri licence](https://github.com/quiple/galmuri/blob/71e1cacf1437a11220307120e63e30bc275312d4/ofl.md), [Fusion design and source list](https://github.com/TakWolf/fusion-pixel-font/blob/72a8d8ccf0da2d69dfd195dbf3e6952613eb5de2/README.md), [Fusion coverage](https://github.com/TakWolf/fusion-pixel-font/blob/72a8d8ccf0da2d69dfd195dbf3e6952613eb5de2/docs/info-10px-proportional.md), [Fusion licence](https://github.com/TakWolf/fusion-pixel-font/blob/72a8d8ccf0da2d69dfd195dbf3e6952613eb5de2/LICENSE-OFL).

## Note check

- Requirements and fidelity constraints: **proven**. Read `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/ticket.md` and `spec/research/windoes-ui-fidelity/report.md` at HEAD.
- Candidate comparison: **not proven**. Upstream sources and font metadata cover size, weights, coverage, provenance and licence; a 1x browser comparison and a reliable visual-fit judgment remain missing. The managed browser failed to launch, and no local Chromium or Playwright was available.
- Recommendation and gaps: **proven**. The decision and source evidence are in `/tmp/f013-galmuri/README.md`, `/tmp/f013-fusion/README.md`, and their licence files.
- Exclude Microsoft-derived fonts: **followed**. No font is recommended for adoption; the checked provenance is in `/tmp/f013-galmuri/README.md` and `/tmp/f013-fusion/README.md`.
- Product files and push: **proven** for the requested restriction. The work used temporary upstream clones and the job note; no product file was edited or pushed.
- Separate Notepad face: **not proven**. The ticket calls for a Fixedsys-like monospace face; this research did not identify or verify one.
