## Review

- Commit: f28c21a91cfaf034d6ad4951021bc610f1a8f906
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: abf16859ab8f53089df23132df03c58f238e7364

### Findings

1. [BLOCKING] windoes/styles/window.css:131 — The fixed-size exception also matches responsive apps, so the shrink-first repair still lets them cover the desktop icons unnecessarily.
   Reproduce: Set Chromium to 800x600 and open ASCII Runner: its frame spans x=0–800 and intercepts the center of the My Computer icon. Open Minecraft: its frame starts at x=60, inside the icon column ending at x=81, even though its canvas already adapts to the iframe width.
   Expected: Let responsive apps such as ASCII Runner and Minecraft shrink beside the icons when they fit there, and reserve the move-first exception for apps that actually require fixed dimensions. Update the placement test to distinguish those cases.
2. [NON-BLOCKING] tests/test-window-placement.js:98 — Two equal samples still do not establish that the iframe has finished reporting its size.
   Reproduce: At 800x600, reopen Solitaire with Chromium network throttling enabled: the shell can show the same frame at two samples 250 ms apart and still change its height and top after the iframe report.
   Expected: For apps that report a size, wait for a fresh iframe size report before checking the fitted frame.

### Manual testing

- Served the exact detached head in Chromium on strict port 48431 and manually checked shell bounds and close buttons across 800x600, 760x500, 568x320 and 320x568.
- Confirmed the icon overlap for ASCII Runner, Minecraft and VirtualBoks at 800x600; verified Notepad and IE keep their preferred left positions where they can shrink.
- Maximized and restored IE at 760x500, closed Winamp using its in-player control at 568x320, and observed Solitaire's reported frame size at 320x568 and on a throttled reopen at 800x600.
- Checked that a three-way merge against the exact base preserves main's already-landed Notepad label and wallpaper changes; no local automated suites, lint, or type-checks were run.
