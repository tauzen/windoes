## Review

- Commit: 16b789ce4be121d4515368298619dca5aec8401f
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/app-windows.jsx:450 — Adding Minecraft for idle tracking also grants it access to unrelated shell bridge actions. The old bridge excluded Minecraft; the new bridge admits it, and the Paint close/title and several resize branches lack per-app authorization.
   Reproduce: Trace the added Minecraft frame at line 450 through appFrameOfMessage and onAppMessage, then compare the frame-guarded Winamp close branch with the unguarded Paint close/title and resize branches at lines 590–605.
   Expected: Minecraft input can reset the screensaver, but the refactor must not grant Minecraft authority to close, rename, or resize another app. Keep source identification shared and enforce authorization for each bridge action.

### Manual testing

- Served the exact detached head with Vite strict port 19324; trusted pointer movement inside Minecraft and Minesweeper produced opaque-origin activity from the expected frames and reset the one-minute idle timer in Chromium.
- Compared the exact base and a clean merge preview; confirmed the bridge permission expansion by source inspection without sending cross-app control messages. No local automated suites were run.
