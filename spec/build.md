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

- `F155-a-long-press-works-as-a-right-click-on-touch-screens` (🟠 ACTIVE): A long press works as a right-click on touch screens
- `F154-the-combo-box-and-the-spin-field-share-one-field-rule` (🟠 ACTIVE): The combo box and the spin field share one field rule
- `F153-three-tests-check-the-rule-they-name` (🟠 ACTIVE): Three tests check the rule they name
- `F152-one-rule-decides-that-a-message-comes-from-an-app-frame` (🟠 ACTIVE): One rule decides that a message comes from an app frame
- `F151-the-start-menu-fits-a-short-screen` (🟠 ACTIVE): The Start menu fits a short screen

## NEXT

The December quality pass (`spec/quality/2026-12-6.md`) is on main. Waves A and B are merged except F134, the window placement (PR #311). The owner merges #311 as it is after its second bot block. Its follow-up, F148 (Paint reopens at its normal size; touch windows take the whole screen width), is merged. Wave B's last two items are PRs #320 (F149, gap 31) and #321 (F150, gap 33). Wave C runs as F151 to F153; F154 (finding 10) shares `window.css` with #320 and starts when it merges. F153 bundles findings 6 and 8 (tests only). Issue #322 (long press as right-click on touch) runs as F155, a hosted doorbell job. Then waves D and E in the file's wave table, then the "Later" items one at a time.

Owner choices from 2026-12-28:

- High Contrast Black Gray Text is green `#00ff00` (gap 28, wave B).
- The Start rail word is `--caption-text` in every scheme (F140).
- Display Properties must fit 320 px with no sideways scroll (gap 38). It runs after wave E.

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F150-run-opens-at-the-bottom-left-above-the-start-button` (🟢 PROVEN): Run opens at the bottom left above the Start button; landed 2026-12-31
- `F149-a-window-caption-that-does-not-fit-ends-in-an-ellipsis` (🟢 PROVEN): A window caption that does not fit ends in an ellipsis; landed 2026-12-31
- `F148-paint-reopens-at-its-normal-size-after-a-narrow-launch` (🟢 PROVEN): Paint reopens at its normal size after a narrow launch; landed 2026-12-31
- `F147-the-drag-overlay-shows-from-state` (🟢 PROVEN): The drag overlay shows from state; landed 2026-12-29
- `F146-the-list-box-steps-with-the-shared-list-keys` (🟢 PROVEN): The list box steps with the shared list keys; landed 2026-12-29
- `F145-the-internet-explorer-tests-share-one-fake-web` (🟢 PROVEN): The Internet Explorer tests share one fake web; landed 2026-12-29
- `F144-one-helper-turns-a-favorite-into-a-menu-label` (🟢 PROVEN): One helper turns a favorite into a menu label; landed 2026-12-29
- `F143-the-screensaver-wake-guard-ends-when-every-waking-input-is-released` (🟢 PROVEN): The screensaver wake guard ends when every waking input is released; landed 2026-12-29
- `F142-greyed-text-looks-greyed-in-high-contrast-black` (🟢 PROVEN): Greyed text looks greyed in High Contrast Black; landed 2026-12-29
- `F134-every-window-opens-wholly-on-screen-above-the-taskbar` (🟢 PROVEN): Every window opens wholly on screen above the taskbar; landed 2026-12-29
- 2026-12: 119 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
