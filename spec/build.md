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
- Screen sizes (coordinator, 2026-12-26, after three bot rounds on the Display Properties sheet): a ticket that adds or resizes a dialog or window asks for checks at 800x600, 568x320, 844x390 and 320x568, and the coordinator's own review runs those sizes. A repair handoff names the general rule the finding breaks, not only the sizes the bot tried. A filed review goes to the PR in the same push as its fix, never alone, so the bot does not review unchanged code again.
- Merge conflicts (owner, 2026-12-06): each PR state check also reads `mergeable`. A PR that conflicts with `main` is rebased and its conflicts resolved before anything else is done on it; then its checks run again on the new head.
- PR check budget (owner, 2026-12-06): poll PR state, CI and bot comments with plain `gh` commands, not model jobs. When a PR task needs a model (triage of a bot finding, a small repair), use the cheapest route that can do it: `--engine omp --provider openai-codex --model gpt-6-luna --thinking low`, or `--provider anthropic --model claude-haiku-4-5 --thinking low`. Feature work keeps the Models line.
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Each new spawn prunes every worktree under `.windoes-limen-worktrees/` that no live job owns, so a finished job's worktree and any coordinator worktree there can vanish; the coordinator keeps its own checkouts in `/home/agent/.windoes-coord/`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.
- PR watcher (owner, 2026-12-23): a systemd user timer, `windoes-pr-watch.timer`, runs `~/.windoes-coord/bin/pr-watch.sh` every two minutes and after a restart (linger is on). When a PR's state, conflict, CI result or bot verdict changes, it prompts the Limen coordinator pane in Herdr with the changed lines; the last state is in `~/.windoes-coord/state/`. The coordinator runs no in-session watcher. Candidate checks use `~/.windoes-coord/bin/prep-candidate.sh`.
- Coordinator restart (coordinator, 2026-12-26): after a machine restart, start the coordinator in its Herdr pane with `~/.windoes-coord/bin/coordinator.sh`. It sets `LIMEN_COORDINATOR=1` and resumes this conversation; a plain `omp --resume` leaves the variable unset, and `limen github work` then refuses.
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

- `F115-docs-and-the-fidelity-capture-cover-what-the-shell-has-now` (🟠 ACTIVE): Docs and the fidelity capture cover what the shell has now
- `F114-menu-items-share-one-style-rule` (🟠 ACTIVE): Menu items share one style rule
- `F113-escape-cancels-every-dialog-through-the-shared-frame` (🟠 ACTIVE): Escape cancels every dialog through the shared frame
- `F112-text-fields-and-selected-text-follow-the-colour-scheme` (🟠 ACTIVE): Text fields and selected text follow the colour scheme

## NEXT

From `spec/quality/2026-12-5.md`, wave A, running together on disjoint files:

- GitHub issue #272: My Computer labels lose the desktop-colour box (gap 29); `desktop.css` and a test.
- `F112-text-fields-and-selected-text-follow-the-colour-scheme`: finding 1; `base.css`, `window.css`, `dialogs.css`, `windows-ie.css`, `test-colour-schemes.js`.
- `F113-escape-cancels-every-dialog-through-the-shared-frame`: finding 2; `Dialog.jsx` and the dialogs that carry their own Escape.
- `F114-menu-items-share-one-style-rule`: finding 7; `menus.css`.
- `F115-docs-and-the-fidelity-capture-cover-what-the-shell-has-now`: findings 12 and 14; the two docs and `capture.mjs`.

Then finding 8 (IE address field from the store; waits for F115, which edits the ADR), and waves B to E in the quality file. Gap 31 (scrollbar colours per scheme): the worker picks each scheme's Scrollbar colour unless the owner chooses.

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F111-ci-survives-a-busy-github-file-server-when-it-fetches-the-virtualboks-bios` (🟢 PROVEN): CI survives a busy GitHub file server when it fetches the VirtualBoks BIOS; landed 2026-12-26
- `F110-the-appearance-tab-recolours-the-shell-with-windows-98-schemes` (🟢 PROVEN): The Appearance tab recolours the shell with Windows 98 schemes; landed 2026-12-26
- `F109-the-background-tab-sets-the-desktop-wallpaper-and-pattern` (🟢 PROVEN): The Background tab sets the desktop wallpaper and pattern; landed 2026-12-26
- `F108-desktop-properties-opens-the-windows-98-display-properties-sheet` (🟢 PROVEN): Desktop Properties opens the Windows 98 Display Properties sheet; landed 2026-12-26
- `F107-the-explorer-status-bar-shows-the-location-icon` (🟢 PROVEN): The Explorer status bar shows the location icon; landed 2026-12-26
- `F106-internet-explorer-and-explorer-toolbars-draw-one-toolbarbutton` (🟢 PROVEN): Internet Explorer and Explorer toolbars draw one ToolbarButton; landed 2026-12-26
- `F105-the-run-dialog-opens-through-the-shell-store` (🟢 PROVEN): The Run dialog opens through the shell store; landed 2026-12-26
- `F104-quick-launch-task-caption-and-dialog-buttons-show-the-windows-98-tooltip` (🟢 PROVEN): Quick Launch, task, caption and dialog buttons show the Windows 98 tooltip; landed 2026-12-25
- `F103-run-internet-explorer-and-explorer-share-one-windows-98-combo` (🟢 PROVEN): Run, Internet Explorer and Explorer share one Windows 98 combo; landed 2026-12-25
- `F102-every-internet-explorer-and-explorer-band-has-the-windows-98-grip-and-shared-chrome-lives-in-one-sheet` (🟢 PROVEN): Every Internet Explorer and Explorer band has the Windows 98 grip, and shared chrome lives in one sheet; landed 2026-12-24
- 2026-12: 80 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
