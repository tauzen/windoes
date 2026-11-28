The reports diverge on the strongest unproven lead: Ark Pixel is proportional but unrendered; Cherry is crisp in the browser but monospaced.

All three reports agree that **no shell font is ready for approval**. None establishes the ticket’s combination of an openly licensed 11 px regular-and-bold design, a close Windows 98 appearance, crisp rendering, and acceptable provenance.

- **Proportional shell candidates:** Report 3 identifies Ark Pixel’s 10 px and 12 px proportional designs, OFL licence and regular build, but finds no designed bold face or browser capture. Report 4 measured Fusion Pixel at 11 CSS px: `iiii` was 16 px wide and `WWWW` 36 px, confirming proportional spacing; the sample also had substantial gray antialiasing. Fusion has an algorithmic bold, not a native 11 px pair. Mem is proportional by source metrics, but has no established 11 px regular-and-bold pair or browser capture; its package and README also disagree on AGPL version terms.
- **Crisp shell comparator:** The browser report shows Cherry’s regular and bold samples with no gray pixels at 11 px in Linux Chromium. Its author sources are native 11 px and permissively licensed, but Cherry is fixed-width. The tested browser files are third-party conversions whose exact identity remains unresolved. Gohufont also rendered crisply but is monospaced, with partly undocumented origins.
- **Notepad:** Departure Mono is an OFL-licensed fixed-pitch lead. The browser report found it readable at 11 px and black-and-white in its canvas sample. That is not proof of a Fixedsys match or full provenance clearance.

The ticket asks for a font **close to** the Windows 98 UI font; it does not explicitly require proportional spacing. The decision is whether that visual requirement permits a monospaced shell face such as Cherry. Accepting it trades proportional fidelity for a demonstrated crisp regular-and-bold pair; requiring proportional spacing leaves the named candidates unqualified and calls for further research.

OFL, permissive grants and author attribution state distribution terms; they do not establish every glyph’s origin or a conversion chain. **Missing Microsoft-free provenance is not evidence that any glyph was copied from Microsoft.** The captures cover Linux headless Chromium at 1×, not all operating systems or glyphs.

## Note check

- Compare browser evidence, proportionality, weights, licences and provenance: **proven**. Evidence: `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-3.md`, `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/report-4.md`, and `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/browser-report.md`.
- State ticket compliance or the design decision required: **proven**. Evidence: `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/ticket.md` and the three reports above.
- Distinguish missing evidence from proof of copied glyphs: **followed**. Evidence: `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/browser-report.md`, lines 27–39.
- Do not modify product code or push: **not proven**. No product edit or push was performed in this session; no independent saved check establishes that restriction.
