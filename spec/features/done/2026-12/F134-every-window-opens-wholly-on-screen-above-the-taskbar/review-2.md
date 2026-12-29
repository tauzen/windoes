## Review

- Commit: 54f8e34d83015f825bf976352f7786ea8b35faae
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: f28c21a91cfaf034d6ad4951021bc610f1a8f906

### Findings

1. [BLOCKING] windoes/app-windows.jsx:591 — Paint's embedded layout fills its iframe, but its resize report is saved as a fixed preference; a narrow launch permanently shrinks subsequent desktop launches in the same session.
   Reproduce: In a fresh Chromium tab at 320x568, open Paint, wait for its paint-resize report, and close it. Without reloading, change the viewport to 800x600 and reopen Paint. The frame stays 291 px wide; a fresh 800x600 launch is 620 px wide, and the same reopen sequence on the exact base also restores a 620 px frame.
   Expected: Keep Paint's preferred box independent of its viewport-dependent report so it can shrink on mobile and reopen at its normal size on desktop; cover the narrow-to-wide reopen in the placement test.

### Manual testing

- Served the exact detached head in Chromium on strict port 49311; verified ASCII Runner, Minecraft and VirtualBoks preserve their preferred left positions at 800x600 and their close controls work.
- Checked reported sizes and frame bounds for Solitaire, Paint, Minesweeper and Winamp; confirmed Winamp's in-player close at 568x320 and IE maximize and restore at 320x568.
- Verified Notepad, IE and Paint close controls were hit-testable at 844x390; reproduced the Paint sizing regression and compared it with the exact base served on strict port 49310.
- No local automated suites, lint, or type-checks were run.
