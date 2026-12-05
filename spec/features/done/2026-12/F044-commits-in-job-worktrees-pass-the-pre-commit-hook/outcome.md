# Outcome

Upgrading lint-staged from 17.0.3 to 17.6.3 removed the `index file open failed: Not a directory` error that the pre-commit hook printed in every linked worktree. Commits in job worktrees now hold the prettier-formatted text. Merged in PR #174 (`b812b12`). Proof logs from a fresh linked worktree and a plain clone are in the job folder; the pre-fix reproduction rests on four job reports from 2026-11-29.
