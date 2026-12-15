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
- Changelog (owner, 2026-12-15): feature PRs never edit `CHANGELOG.md`. A worker writes its user-visible entry in its job folder as `changelog.md`, and the coordinator puts it in the PR body. After several feature PRs merge, the coordinator opens one changelog-only PR with their entries; the entries wait in `.limen/changelog-pending.md` until then.
- Parallel handout (owner, 2026-12-15): jobs and PRs that are open at the same time touch disjoint files, not only disjoint rules in a shared file. Before each spawn, the coordinator lists the files the ticket's seam will touch and holds back any ticket whose files overlap an open job or open PR; it starts after that PR merges. Once PR #218 merges, the integration lane finds browser tests by name, so a new `tests/test-*.js` does not count as shared.

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE with our own art and fonts. `spec/quality/2026-12-3.md` ranks the twelve remaining visual gaps by gain per unit of work; the small ones run now.
- Shell cleanup: the first two December passes are done (F043–F066). `spec/quality/2026-12-3.md` opened eight code findings; the small file-disjoint ones run beside the visual gaps.
- Owner decisions, 2026-12-13: the boot splash image stays as it is; the IE window title says "Windoes Internet Explorer"; the Start menu gains Documents, Settings and Find.
- Icons (owner request): all redraw slices have landed, production loads them again after the icon URL fix (#193), and the unread icon files are gone (F043). The owner chose our own art for every icon of unknown origin, with product marks kept as logos we draw.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F073-taskbar-bands-have-windows-98-grips` (🟠 ACTIVE): Taskbar bands have Windows 98 grips
- `F072-the-run-dialog-has-windows-98-proportions` (🟠 ACTIVE): The Run dialog has Windows 98 proportions
- `F071-explorer-items-select-on-click-as-in-windows-98` (🟠 ACTIVE): Explorer items select on click as in Windows 98
- `F070-text-lines-use-the-windows-98-line-pitch` (🟠 ACTIVE): Text lines use the Windows 98 line pitch

## NEXT

From `spec/quality/2026-12-3.md`. First wave (F070, F071 and F072 shared stylesheets; later waves are file-disjoint under the Parallel handout policy):

- `F067-crash-timers-start-themselves-when-boot-finishes`: crash timers and boot only.
- `F068-the-busy-cursor-time-has-a-shell-name`: the constant, its users, the busy cursor test and the ADR.
- `F069-text-mode-colours-come-from-the-palette`: `boot.css` and the `:root` block only.
- `F070-text-lines-use-the-windows-98-line-pitch`: line heights in `dialogs.css`, `desktop.css` and the Notepad rule only.
- `F071-explorer-items-select-on-click-as-in-windows-98`: folder views and the `.folder-item` rules only.
- `F072-the-run-dialog-has-windows-98-proportions`: the Run dialog and its width rule only.
- `F073-taskbar-bands-have-windows-98-grips`: `taskbar.css` divider rules only.
- Coordinator PR: the IE window title, the stale product-text comment (finding 5) and the changelog gaps (finding 6).

Later, tickets written when they start: one placement rule and one open-submenu list for every cascading menu (finding 2), then the Start menu items Documents, Settings and Find (finding 12); the message box has one name (finding 3); rules stop restating the 11 px body size (finding 8); a 98 size grip (finding 13); access-key underlines (finding 14); the IE address combo and status panels (finding 16); Explorer toolbar Delete, Properties and Views (finding 18).

## PARKED

- Menu slide and window zoom animations (finding 19): low gain at the 800x600 reference.
- The Explorer Web view left pane (finding 20): the largest change on the list for medium gain.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F069-text-mode-colours-come-from-the-palette` (🟢 PROVEN): Text-mode colours come from the palette; landed 2026-12-15
- `F068-the-busy-cursor-time-has-a-shell-name` (🟢 PROVEN): The busy cursor time has a shell name; landed 2026-12-15
- `F067-crash-timers-start-themselves-when-boot-finishes` (🟢 PROVEN): Crash timers start themselves when boot finishes; landed 2026-12-15
- `F066-message-boxes-keep-their-line-breaks` (🟢 PROVEN): Message boxes keep their line breaks; landed 2026-12-12
- `F065-desktop-new-opens-a-submenu` (🟢 PROVEN): Desktop New opens a submenu; landed 2026-12-12
- `F064-only-a-random-crash-restarts-the-quiet-interval` (🟢 PROVEN): Only a random crash restarts the quiet interval; landed 2026-12-12
- `F063-desktop-properties-names-windoes-as-a-98-se-desktop` (🟢 PROVEN): Desktop Properties names Windoes as a 98 SE desktop; landed 2026-12-12
- `F062-the-ie-plain-text-page-uses-windoes-mono` (🟢 PROVEN): The IE plain-text page uses Windoes Mono; landed 2026-12-12
- `F060-context-submenus-open-with-the-windows-98-hover-delay` (🟢 PROVEN): Context submenus open with the Windows 98 hover delay; landed 2026-12-12
- `F059-the-busy-cursor-is-store-state` (🟢 PROVEN): The busy cursor is store state; landed 2026-12-12
- 2026-12: 38 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
