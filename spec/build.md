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

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE with our own art and fonts. The shared 98 edges (F011), Windoes Sans (F013) and Windoes Mono (F022) have landed.
- Shell cleanup: every `spec/quality/2026-11.md` finding has landed, last the window chrome stylesheet (F027). `spec/quality/2026-12.md` opened ten more (F045–F054); they run in file-disjoint pairs. The owner kept the random crashes, with 98 wording and longer, more random intervals (F055).
- Icons (owner request): all redraw slices have landed, including program icons. The owner chose our own art for every icon of unknown origin, with product marks kept as logos we draw. Icon tests now drop CSS file mappings; shared build-codec and unused-file cleanup follow, one at a time.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F053-desktop-icon-positions-and-selection-are-store-state` (🟠 ACTIVE): Desktop icon positions and selection are store state
- `F050-the-bios-and-blue-screens-draw-in-our-own-text-mode-pixel-face` (🟠 ACTIVE): The BIOS and blue screens draw in our own text-mode pixel face
- `F047-every-menu-renders-items-from-data-and-closes-the-same-way` (🟠 ACTIVE): Every menu renders items from data and closes the same way

## NEXT

Icons, owner request.

- `F043-unused-icon-files-leave-the-build` (PLANNED): delete unused icon files; after the shared build codec (F049), which edits the icon builder.

Shell cleanup from `spec/quality/2026-12.md`.

- `F045-shell-code-holds-no-dead-state-handles-or-restated-app-labels`: remove dead state, handles and restated labels; run alongside the text-mode face and crash timing changes.
- `F047-every-menu-renders-items-from-data-and-closes-the-same-way`: one item renderer; Start menu closes like other menus; runs beside the desktop slice (F053); no desktop position or selection changes.
- `F049-the-pixel-art-build-tools-share-one-codec-module` (PLANNED): one pixel-sheet module for icon, font and skin builds; after the text-mode face (F050), which edits the font builder, and the icon test cleanup (F054).
- `F050-the-bios-and-blue-screens-draw-in-our-own-text-mode-pixel-face`: draw our own 8 x 16 face; keep font build and styles separate from crash messages and scheduling.
- `F051-window-colours-come-from-the-palette` (PLANNED): `--window` and `--window-text`; after the text-mode face (F050), which edits the same `:root` block.
- `F053-desktop-icon-positions-and-selection-are-store-state`: desktop slice; runs beside the menu renderer (F047); no context-menu item changes.
- `F054-icon-tests-check-size-not-the-css-file-mapping`: preserve natural-size and loading checks; drop repeated CSS file mappings.
- `F055-random-crashes-read-like-windows-98-and-come-less-predictably`: 98 wording, more messages and longer random intervals; keep blue screen font and layout unchanged.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F055-random-crashes-read-like-windows-98-and-come-less-predictably` (🟢 PROVEN): Random crashes read like Windows 98 and come less predictably; landed 2026-12-06
- `F054-icon-tests-check-size-not-the-css-file-mapping` (🟢 PROVEN): Icon tests check size, not the CSS file mapping; landed 2026-12-06
- `F052-boot-and-blue-screen-rules-have-their-own-stylesheet` (🟢 PROVEN): Boot and blue screen rules have their own stylesheet; landed 2026-12-06
- `F048-sizes-shared-with-css-are-read-from-css` (🟢 PROVEN): Sizes shared with CSS are read from CSS; landed 2026-12-06
- `F046-taskbar-behaviour-lives-in-the-taskbar` (🟢 PROVEN): Taskbar behaviour lives in the taskbar; landed 2026-12-06
- `F045-shell-code-holds-no-dead-state-handles-or-restated-app-labels` (🟢 PROVEN): Shell code holds no dead state, handles or restated app labels; landed 2026-12-06
- `F042-program-icons-are-our-own-98-style-art` (🟢 PROVEN): Program icons are our own 98-style art; landed 2026-12-06
- `F040-start-menu-icons-match-windows-98` (🟢 PROVEN): Start menu icons match Windows 98; landed 2026-12-06
- `F039-explorer-and-internet-explorer-toolbars-use-98-style-icons` (🟢 PROVEN): Explorer and Internet Explorer toolbars use 98-style icons; landed 2026-12-06
- `F031-a-built-in-app-is-added-in-one-table` (🟢 PROVEN): A built-in app is added in one table; landed 2026-12-06
- 2026-12: 18 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
