# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## POLICY

- Models (owner, 2026-12-06): every role runs `--engine omp --provider anthropic --model claude-opus-5-5`.
- Thinking (owner, 2026-12-06): every role runs `--thinking medium`: coordinator, workers including hard tickets and repairs, reviewers, keeper, scout, quality, picture, research and judge.
- Quota: if the selected model cannot run, preserve the work and ask the owner. Do not substitute a model.
- Publish: one pull request per feature. Independent changes target `main`; use stacked PRs only for true dependencies, after CI runs for PRs targeting feature branches. The coordinator opens PRs after checks (and review, where required) pass; the owner merges. Workers never push. Planning-only commits (changes only under `spec/`) go straight to `main` from `limen/work` after `prettier --check spec` passes; any commit that touches another path needs a PR. Never push code to `main` directly.
- PR handoff: report a PR as ready to the owner only after its current head passes GitHub CI; fix failures before asking for a merge. Before any reply that names PR state or asks for a merge, read every open and recently merged PR from GitHub (`gh pr list --state all`); the owner merges without telling the coordinator, so close the ticket of each merged PR first.
- Merge monitoring (owner, 2026-12-06): the owner merges after CI passes and the automated review is positive. While accepted work waits on a PR merge, check its state about every five minutes and before selecting dependent work. On merge, close its ticket and advance without waiting for an owner message; do not send repeated merge reminders.
- Review bot (owner, 2026-12-06): when the automated review on a PR does not recommend merge, fix the PR or reply on the PR with a justification, then let CI rerun. Do not report the PR as ready until each blocking finding has a fix or a reply.
- Merge conflicts (owner, 2026-12-06): each PR state check also reads `mergeable`. A PR that conflicts with `main` is rebased and its conflicts resolved before anything else is done on it; then its checks run again on the new head.
- PR check budget (owner, 2026-12-06): poll PR state, CI and bot comments with plain `gh` commands, not model jobs. When a PR task needs a model (triage of a bot finding, a small repair), use the cheapest route that can do it: `--engine omp --provider openai-codex --model gpt-6-luna --thinking low`, or `--provider anthropic --model claude-haiku-4-5 --thinking low`. Feature work keeps the Models line.
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.
- Evidence (coordinator, 2026-12-12): workers save logs, captures and probe scripts in their job folder (`.limen/jobs/<id>/`), never in the ticket folder or the commit. Every handoff names the job folder.
- Changelog (owner, 2026-12-15): feature PRs never edit `CHANGELOG.md`. A worker writes its user-visible entry in its job folder as `changelog.md`, and the coordinator puts it in the PR body. After several feature PRs merge, the coordinator opens one changelog-only PR with their entries; the entries wait in `.limen/changelog-pending.md` until then. Before that PR, the coordinator reads the unreleased section and rewrites any entry a newer change supersedes, so the section describes current behaviour once.
- Parallel handout (owner, 2026-12-15): jobs and PRs that are open at the same time touch disjoint files, not only disjoint rules in a shared file. Before each spawn, the coordinator lists the files the ticket's seam will touch, including existing tests that assert the behaviour it changes: a grep for the selectors, classes or state names it replaces, and for the containers it adds elements to (tests that count or measure their children). It holds back any ticket whose files overlap an open job or open PR; it starts after that PR merges. The integration lane finds browser tests by name, so a new `tests/test-*.js` does not count as shared.

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE with our own art and fonts. `spec/quality/2026-12-3.md` ranks the twelve remaining visual gaps by gain per unit of work; the small ones run now.
- Shell cleanup: the first two December passes are done (F043–F066). `spec/quality/2026-12-3.md` opened eight code findings; the small file-disjoint ones run beside the visual gaps.
- Owner decisions, 2026-12-13: the boot splash image stays as it is; the IE window title says "Windoes Internet Explorer"; the Start menu gains Documents, Settings and Find.
- Icons (owner request): all redraw slices have landed, production loads them again after the icon URL fix (#193), and the unread icon files are gone (F043). The owner chose our own art for every icon of unknown origin, with product marks kept as logos we draw.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F088-tests-share-one-pixel-reader-and-do-not-copy-icon-file-names` (🟠 ACTIVE): Tests share one pixel reader and do not copy icon file names
- `F087-the-docs-name-only-handles-slices-and-actions-that-exist` (🟠 ACTIVE): The docs name only handles, slices and actions that exist
- `F086-the-shell-has-one-listener-set-and-no-unread-refs` (🟠 ACTIVE): The shell has one listener set and no unread refs
- `F085-window-templates-carry-only-what-the-window-manager-reads` (🟠 ACTIVE): Window templates carry only what the window manager reads
- `F084-the-start-menu-config-states-each-fact-once` (🟠 ACTIVE): The Start menu config states each fact once

## NEXT

From `spec/quality/2026-12-4.md`, its wave A, file-disjoint:

- `F084-the-start-menu-config-states-each-fact-once`: finding 1's files.
- `F085-window-templates-carry-only-what-the-window-manager-reads`: finding 2's files.
- `F086-the-shell-has-one-listener-set-and-no-unread-refs`: finding 8's files.
- `F087-the-docs-name-only-handles-slices-and-actions-that-exist`: `docs/` and `README.md` only.
- `F088-tests-share-one-pixel-reader-and-do-not-copy-icon-file-names`: finding 11's test files only.
- Coordinator PR: changelog entry for access-key underlines (#233).

Later, by the file's waves: B (findings 5, 10 and gap 21, equal-width task buttons), C (the 98 combo for Explorer, gap 24), D, E. Gaps 27 and 28 wait. Owner decisions, 2026-12-19: add Start menu Favorites (lists the IE favorites) and Log Off (returns to the boot screen), after F084; IE and Explorer get a brand box with our own Windoes flag, after F085, and the owner sees the art in the PR.

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F083-rules-stop-restating-the-11-px-body-size` (🟢 PROVEN): Rules stop restating the 11 px body size; landed 2026-12-19
- `F082-menus-and-dialog-labels-underline-their-access-keys` (🟢 PROVEN): Menus and dialog labels underline their access keys; landed 2026-12-18
- `F081-the-start-menu-has-documents-settings-and-find` (🟢 PROVEN): The Start menu has Documents, Settings and Find; landed 2026-12-18
- `F080-the-explorer-toolbar-has-delete-properties-and-views` (🟢 PROVEN): The Explorer toolbar has Delete, Properties and Views; landed 2026-12-18
- `F079-the-message-box-has-one-name` (🟢 PROVEN): The message box has one name; landed 2026-12-18
- `F078-the-size-grip-sits-only-in-a-status-bar-corner` (🟢 PROVEN): The size grip sits only in a status bar corner; landed 2026-12-18
- `F077-a-start-submenu-opens-level-with-the-item-that-opens-it` (🟢 PROVEN): A Start submenu opens level with the item that opens it; landed 2026-12-18
- `F076-the-ie-address-bar-is-a-windows-98-combo-with-status-panels` (🟢 PROVEN): The IE address bar is a Windows 98 combo with status panels; landed 2026-12-15
- `F075-resizable-windows-show-a-windows-98-size-grip` (🟢 PROVEN): Resizable windows show a Windows 98 size grip; landed 2026-12-15
- `F074-every-cascading-submenu-is-placed-by-one-rule` (🟢 PROVEN): Every cascading submenu is placed by one rule; landed 2026-12-15
- 2026-12: 52 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
