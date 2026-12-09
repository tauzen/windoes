---
opened: 2026-12-08
landed: 2026-12-09
---

# F057 · BIOS text shows from the first frame on a slow link

## Outcome

On the deployed site the BIOS screen shows its text as soon as the screen appears. Today the browser starts to fetch Windoes Text only when the BIOS screen first draws text, and the fonts use `font-display: block`, so on a 300 ms, 200 KB/s link about 400 ms of the 1.7 s POST shows no text. The local dev server hides this. Evidence: `spec/quality/2026-12-2.md`, finding 2.

## Scope

- Preload Windoes Text and both Windoes Sans faces from `windoes/index.html`, with root-absolute `/fonts/…` paths so the build adds the `/windoes/` base.
- Starting seam: the `<head>` of `windoes/index.html`.

## Out of scope

- Font design or `font-display` values.
- The boot preload of PNGs and app documents (`boot-preload.js`).

## Acceptance

- The built `index.html` has three font preload links under `/windoes/fonts/`.
- With the production build served and the link throttled to 300 ms latency and 200 KB/s, Windoes Text reports `loaded` before the BIOS memory count first shows.
- No browser console warning says a preloaded font went unused.
