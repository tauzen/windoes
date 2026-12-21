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
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Each new spawn prunes every worktree under `.windoes-limen-worktrees/` that no live job owns, so a finished job's worktree and any coordinator worktree there can vanish; the coordinator keeps its own checkouts in `/home/agent/.windoes-coord/`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.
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

- `F095-the-recycle-bin-keeps-deleted-items-and-can-restore-or-empty-them` (🟠 ACTIVE): The Recycle Bin keeps deleted items and can restore or empty them
- `F094-image-files-have-their-own-icon` (🟠 ACTIVE): Image files have their own icon
- `F093-arrange-icons-on-the-desktop-is-a-windows-98-submenu` (🟠 ACTIVE): Arrange Icons on the desktop is a Windows 98 submenu
- `F092-the-start-menu-has-favorites-and-log-off` (🟠 ACTIVE): The Start menu has Favorites and Log Off

## NEXT

File-disjoint wave:

- `F092-the-start-menu-has-favorites-and-log-off`: owner decision 2026-12-19; Start menu files, `ie-window.jsx`, a favorites module, a Log Off dialog, the reducer's `dialogs` slice, new icons, and the Start menu, access-key and icon tests.
- `F093-arrange-icons-on-the-desktop-is-a-windows-98-submenu`: gap 24; `DesktopContextMenu.jsx`, `Desktop.jsx` and their two tests.
- `F094-image-files-have-their-own-icon`: owner request, issue #243; `fs-explorer.jsx`, `FileChooserDialog.jsx`, file icon rules in `notepad-explorer.css` and `dialogs.css`, new icons and a new test.
- `F095-the-recycle-bin-keeps-deleted-items-and-can-restore-or-empty-them`: owner request, issue #244, first half; `utility-windows.jsx`, a new recycle module, Recycle Bin rules in `notepad-explorer.css` and new tests.

Waiting for files:

- `F096-explorer-sends-deleted-items-to-the-recycle-bin` (PLANNED): issue #244, second half; after F094 and F095, because it edits `fs-explorer.jsx` and needs the recycle module.
- `F097-shell-text-fields-show-no-browser-autofill-and-ie-has-a-windows-98-autocomplete-list` (PLANNED): issue #245; after F092 and F094, which edit `ie-window.jsx` and `FileChooserDialog.jsx`.

Then, from `spec/quality/2026-12-4.md`: equal-width task buttons (gap 21) after F092, because both edit `ie-window.jsx`; then the 98 combo for Explorer (finding 3), band grips and one chrome sheet (finding 4), one Explorer selection (finding 7), and wave E. Display Properties (gap 28) comes last.

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F091-dialog-and-desktop-rules-state-each-size-once` (🟢 PROVEN): Dialog and desktop rules state each size once; landed 2026-12-21
- `F090-every-shell-menu-takes-keys-through-one-handler` (🟢 PROVEN): Every shell menu takes keys through one handler; landed 2026-12-21
- `F089-internet-explorer-and-explorer-show-the-windoes-brand-box` (🟢 PROVEN): Internet Explorer and Explorer show the Windoes brand box; landed 2026-12-21
- `F088-tests-share-one-pixel-reader-and-do-not-copy-icon-file-names` (🟢 PROVEN): Tests share one pixel reader and do not copy icon file names; landed 2026-12-21
- `F087-the-docs-name-only-handles-slices-and-actions-that-exist` (🟢 PROVEN): The docs name only handles, slices and actions that exist; landed 2026-12-21
- `F086-the-shell-has-one-listener-set-and-no-unread-refs` (🟢 PROVEN): The shell has one listener set and no unread refs; landed 2026-12-21
- `F085-window-templates-carry-only-what-the-window-manager-reads` (🟢 PROVEN): Window templates carry only what the window manager reads; landed 2026-12-21
- `F084-the-start-menu-config-states-each-fact-once` (🟢 PROVEN): The Start menu config states each fact once; landed 2026-12-21
- `F083-rules-stop-restating-the-11-px-body-size` (🟢 PROVEN): Rules stop restating the 11 px body size; landed 2026-12-19
- `F082-menus-and-dialog-labels-underline-their-access-keys` (🟢 PROVEN): Menus and dialog labels underline their access keys; landed 2026-12-18
- 2026-12: 60 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
