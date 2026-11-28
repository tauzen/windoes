The reports diverge in candidate scope: the first examines shell fonts; the second identifies a possible Notepad font.

Both reports agree that **no font is ready for approval**. Neither verified browser rendering.

- **Shell: Galmuri versus Fusion Pixel.** Galmuri has regular and bold faces, but upstream specifies 12 px, not the ticket’s 11 px. Its author says some regular glyphs, including Latin-1, are not original creations; the bold glyphs are described as original. Fusion offers proportional and monospaced designs at 10 and 12 px, with broad coverage, but combines glyphs from named sources and has an algorithmic bold. Its source list documents composition, not conclusive proof that every included glyph is free of Microsoft derivation. Neither candidate has a proven 11 px fit. Sources: [Galmuri](https://github.com/quiple/galmuri/blob/71e1cacf1437a11220307120e63e30bc275312d4/README.md), [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font/blob/72a8d8ccf0da2d69dfd195dbf3e6952613eb5de2/README.md).
- **Notepad: Departure Mono.** Its author recommends 11 px increments, and its monospacing makes it worth comparing with Fixedsys. That is design intent, not proof of a close match or crisp browser output. The checked assets have a regular face but no named bold face, so it does not establish the required shell pair. Its checked description does not establish that it is free of Microsoft-derived material. Sources: [Departure Mono](https://github.com/rektdeckard/departure-mono/blob/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/README.md), [assets](https://github.com/rektdeckard/departure-mono/tree/75152a3f1e6dacdd248a6c397c97dbf27e33eea0/public/assets).

All three are documented as SIL OFL 1.1 fonts. That permits redistribution with the required copyright notice and licence; it does not settle provenance or visual suitability.

**Next evidence:** find a shell candidate with documented non-Microsoft provenance and regular and bold faces designed for 11 px. Compare it in a 1x browser capture across taskbar, menus, dialogs and title bars, including colour-fringe inspection. Separately compare a provenance-cleared monospace candidate with Fixedsys in Notepad. Present the captures and licence terms for owner approval before the ticket starts. Do not relax the 11 px requirement or select a font on these reports alone.

## Note check

- Report and ticket comparison: proven. Sources are `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-1.md`, `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-2.md` and `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/ticket.md`.
- Licence, provenance, visual fit and size: proven. The distinction is supported by the two report files named above and their cited upstream sources.
- Recommendation follows from the findings: proven. The findings and requirements are in `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-1.md`, `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-2.md` and `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/ticket.md`.
- Product code must not change or be pushed: not proven. The job used no product-code edits or push commands, but no saved tool transcript is available as file evidence.
