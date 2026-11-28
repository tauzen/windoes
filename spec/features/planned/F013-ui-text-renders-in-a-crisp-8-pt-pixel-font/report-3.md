**Do not approve a font for F013 yet.** Ark Pixel is proportional and openly licensed, but it has no verified designed bold face or 11 px design. Its glyph provenance and 1x Chromium appearance remain unverified.

The tradeoff is proportional spacing against the required regular-and-bold pair and crisp 11 px rendering. Ark Pixel’s [upstream documentation](https://github.com/TakWolf/ark-pixel-font/blob/31d78fc99f891a8136495ca5880773b70faadf2f/README.md#L43-L68) describes 10 px and 12 px proportional designs. Its [build code](https://github.com/TakWolf/ark-pixel-font/blob/31d78fc99f891a8136495ca5880773b70faadf2f/tools/font/context.py#L128-L132) sets the weight to regular. The [10 px proportional WOFF2 release](https://github.com/TakWolf/ark-pixel-font/releases/tag/2026.11.10) contains a Latin file of approximately 74 KB and no bold file.

The [font licence](https://github.com/TakWolf/ark-pixel-font/blob/31d78fc99f891a8136495ca5880773b70faadf2f/LICENSE-OFL) identifies TakWolf as copyright holder and permits redistribution under SIL OFL 1.1. This attribution does not prove that every glyph is independent of Microsoft-derived sources. The [coverage report](https://github.com/TakWolf/ark-pixel-font/blob/31d78fc99f891a8136495ca5880773b70faadf2f/docs/info-10px-proportional.md#L14-L23) records incomplete character coverage.

No new Chromium capture or advance measurement was made. The research-job instruction prohibits search and limits reads to named sources, so the wider source survey and inspection of the application for a shell capture were not performed. No implementation or push was made.

## Note check

- Candidate regular and bold availability, licence, provenance, size, and proportional advances: **not proven**. Ark Pixel’s upstream files establish the stated licence, available design sizes and regular build weight; glyph provenance and measured advances remain missing.
- Real 1x Chromium at 11 CSS px and shell fit: **not proven**. No browser capture or shell assessment was made.
- Best candidate or reason none qualifies, with links and exact limitations: **not proven**. Ark Pixel is not established as qualifying, but the restricted survey cannot establish whether another candidate qualifies or identify the best one.
- Wider authoritative upstream search: **changed**. The research-job instruction says “Do not search” and permits only named sources.
- Prior survey and feature ticket: **proven**. Read `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/browser-report.md` and `spec/features/planned/F013-ui-text-renders-in-a-crisp-8-pt-pixel-font/ticket.md`.
- No implementation or push: **not proven**. No implementation or push was performed in this session, but the note contains no independent saved evidence of that restriction.
- Easy-to-miss rule, “do not use Microsoft-derived fonts”: **not proven**. No font was adopted, but Ark Pixel’s glyph provenance was not established.
