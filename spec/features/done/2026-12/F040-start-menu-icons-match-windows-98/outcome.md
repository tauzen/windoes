# Outcome

The Start menu root items (Windoes Update, Programs, Help, Run, Shut Down) and the Windoes Explorer entry show our own pixel icons built from `windoes/icon-src/`, and the Run dialog uses the Run icon. Each shell item has its own file, mapped in one rule in `menus.css`, and no app shares it, so `display.png` now serves only ASCII Runner. Merged in PR #182 (`9b4f75e`). The first job stopped on a provider rate limit before committing; its uncommitted icons survived in the worktree and a resumed job finished them.
