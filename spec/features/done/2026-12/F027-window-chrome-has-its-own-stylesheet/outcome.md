# Outcome

The frame, caption, caption buttons, menu bar, toolbar and status bar rules shared by every window moved from `windows-ie.css` into `windoes/styles/window.css`, imported before the app sheets; no rule changed. Merged in PR #180. This closes the last finding of `spec/quality/2026-11.md`. The worker stopped on a provider rate limit after its commit; the coordinator verified the move line by line, compared 34 captures and ran the full tests.
