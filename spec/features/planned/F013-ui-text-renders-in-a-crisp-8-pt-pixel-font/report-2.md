**Verdict: Do not approve a font yet.** Departure Mono is a plausible Notepad candidate, but it does not establish the required shell solution. No second candidate was evaluated, so the comparison remains open.

Departure Mono is monospaced and its author recommends 11 px increments for pixel-perfect rendering. That makes it relevant to Notepad, but its technical style does not prove a close Fixedsys match. Its monospacing is also a tradeoff for the shell. The checked upstream assets contain a regular face but no named bold face; the shell ticket requires both. [Upstream README](https://github.com/rektdeckard/departure-mono/blob/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/README.md) · [Asset directory](https://github.com/rektdeckard/departure-mono/tree/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/public/assets)

The author lists 1,186 glyphs in version 1.500, including Basic Latin, Latin-1, Latin Extended-A, Cyrillic, basic Greek and selected box-drawing symbols. The font uses SIL OFL 1.1. The license permits bundling and redistribution with software if each copy includes the copyright notice and license. The font cannot be sold by itself; modified fonts remain under the OFL, with reserved-name and endorsement conditions where applicable. [Font README](https://github.com/rektdeckard/departure-mono/blob/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/public/assets/README.md) · [Font license](https://github.com/rektdeckard/departure-mono/blob/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/public/assets/LICENSE)

Actual 11 px Chromium rendering was not verified because the browser failed to launch. The author’s design description does not explicitly establish that the font has no Microsoft-derived material. The research instruction permitted fetching the named upstream lead but prohibited searching for additional sources.

## Note check

- **Compare shell and Notepad candidates:** not proven. The project requirements were read, but only one candidate was assessed; visual comparison with Fixedsys remains open.
- **Establish rendering, weights, coverage, provenance and redistribution terms:** not proven. The checked source documents coverage, license and 11 px design intent; actual browser rendering, a bold face and conclusive provenance remain unverified.
- **Exclude Microsoft-derived fonts:** not proven. No Microsoft-derived font was recommended, but the checked upstream description does not conclusively establish Departure Mono’s provenance.
- **Do not edit product files or push:** proven. The only writes made in this session were to the job note and `/tmp/f013-font-probe.c`; no push was run.
