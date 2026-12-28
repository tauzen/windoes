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

- `F141-dead-screensaver-code-unused-script-exports-and-stale-docs-go` (🟠 ACTIVE): Dead screensaver code, unused script exports and stale docs go
- `F140-the-start-menu-rail-word-reads-in-every-scheme` (🟠 ACTIVE): The Start menu rail word reads in every scheme
- `F139-internet-explorer-s-back-and-forward-are-greyed-when-there-is-no-page-to-go-to` (🟠 ACTIVE): Internet Explorer's Back and Forward are greyed when there is no page to go to
- `F138-notepad-s-task-button-shows-its-window-title` (🟠 ACTIVE): Notepad's task button shows its window title
- `F137-re-choosing-the-current-rendered-wallpaper-keeps-its-display` (🟠 ACTIVE): Re-choosing the current rendered wallpaper keeps its Display
- `F136-every-open-menu-closes-when-the-screen-resizes` (🟠 ACTIVE): Every open menu closes when the screen resizes
- `F135-the-screen-saver-tab-s-wait-label-follows-the-wait-field` (🟠 ACTIVE): The Screen Saver tab's Wait label follows the Wait field
- `F134-every-window-opens-wholly-on-screen-above-the-taskbar` (🟠 ACTIVE): Every window opens wholly on screen above the taskbar

## NEXT

The December quality pass (`spec/quality/2026-12-6.md`) is on main. Its first wave runs as F134 to F141, one PR each, on disjoint files. F141 bundles findings 4, 7 and 22. Next come waves B to E in the file's wave table, then the "Later" items one at a time.

Owner choices from 2026-12-28:

- High Contrast Black Gray Text is green `#00ff00` (gap 28, wave B).
- The Start rail word is `--caption-text` in every scheme (F140).
- Display Properties must fit 320 px with no sideways scroll (gap 38). It runs after wave E.

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F133-a-cancelled-touch-never-leaves-the-screensaver-s-cover-in-place` (🟢 PROVEN): A cancelled touch never leaves the screensaver's cover in place; landed 2026-12-28
- `F132-windoes-has-a-pipes-screensaver` (🟢 PROVEN): Windoes has a Pipes screensaver; landed 2026-12-28
- `F131-page-setup-and-print-answer-instead-of-staying-greyed` (🟢 PROVEN): Page Setup and Print answer instead of staying greyed; landed 2026-12-28
- `F130-internet-explorer-has-the-windows-98-links-band` (🟢 PROVEN): Internet Explorer has the Windows 98 Links band; landed 2026-12-28
- `F129-greyed-tooltip-and-menu-text-take-their-own-scheme-colours` (🟢 PROVEN): Greyed, tooltip and menu text take their own scheme colours; landed 2026-12-27
- `F128-every-windows-98-combo-drops-the-same-list` (🟢 PROVEN): Every Windows 98 combo drops the same list; landed 2026-12-27
- `F127-the-shell-s-windows-98-controls-are-styled-in-one-controls-sheet` (🟢 PROVEN): The shell's Windows 98 controls are styled in one controls sheet; landed 2026-12-26
- `F126-the-appearance-sample-reuses-the-title-bar-rule-and-one-sunken-well` (🟢 PROVEN): The Appearance sample reuses the title bar rule and one sunken well; landed 2026-12-26
- `F125-the-appearance-tab-s-font-colour-swatch-follows-the-chosen-scheme` (🟢 PROVEN): The Appearance tab's font colour swatch follows the chosen scheme; landed 2026-12-26
- `F124-the-wallpaper-list-shows-an-icon-on-each-line` (🟢 PROVEN): The wallpaper list shows an icon on each line; landed 2026-12-26
- 2026-12: 102 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
