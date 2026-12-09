# Outcome

The shell icon, UI font and Winamp skin builds share one pixel-sheet parser and PNG codec in `scripts/pixel-sheet.mjs`, so a Winamp skin change no longer touches the other builds. The icon check now fails on a built PNG whose source frame is gone; hand-made files such as SVGs are ignored. No built file under `windoes/public/` changed. The owner merged PR #194 as `b54dd26ce4ad1b79697c4ee7a90c7b94624cb627`.
