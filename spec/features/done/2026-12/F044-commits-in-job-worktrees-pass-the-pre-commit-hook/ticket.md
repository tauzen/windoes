---
opened: 2026-12-05
landed: 2026-12-05
---

# F044 · Commits in job worktrees pass the pre-commit hook

## Outcome

A commit made in a linked Git worktree, where every Limen job works, runs the pre-commit hook cleanly: prettier formats the staged files and the formatted text is in the commit. Today the hook prints `fatal: .git/index.lock: index file open failed: Not a directory` at lint-staged's "Updating Git index again" step. The commit still completes, but one worker had to amend with `--no-verify` because the formatted file was not re-staged. Turning off the stash backup (PR #163) did not remove the error. The cause is not verified; a guess is that something resolves `.git` as a directory, while in a linked worktree it is a file.

## Scope

- Reproduce the error in a linked worktree with a staged file that prettier changes.
- Find the cause and fix it in the hook or its configuration (`.husky/pre-commit`, the `lint-staged` settings in `package.json`).
- Starting seam: `.husky/pre-commit`.

## Out of scope

- Changing which files the hook formats.
- Limen's own worktree layout.

## Acceptance

- In a linked worktree, committing a staged file that prettier reformats prints no `fatal:` line.
- The commit holds the prettier-formatted content, and `git status` is clean afterwards.
- A commit in the main checkout still formats staged files.
