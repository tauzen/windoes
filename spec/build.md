# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## POLICY

- Models: every role runs `--engine omp --provider anthropic --model claude-opus-5-5`.
- Thinking (owner, 2026-12-06): every role runs `--thinking medium`: coordinator, workers including hard tickets and repairs, reviewers, keeper, scout, quality, picture, research and judge.
- Quota: if the selected model cannot run, preserve the work and ask the owner. Do not substitute a model.
- Publish: one pull request per feature. Independent changes target `main`; use stacked PRs only for true dependencies, after CI runs for PRs targeting feature branches. The coordinator opens PRs after checks (and review, where required) pass; the owner merges. Workers never push. Planning-only commits (changes only under `spec/`) go straight to `main` from `limen/work` after `prettier --check spec` passes; any commit that touches another path needs a PR. Never push code to `main` directly.
- PR handoff: report a PR as ready to the owner only after its current head passes GitHub CI; fix failures before asking for a merge. Before any reply that names PR state or asks for a merge, read every open and recently merged PR from GitHub (`gh pr list --state all`); the owner merges without telling the coordinator, so close the ticket of each merged PR first.
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE with our own art and fonts. The shared 98 edges (F011), Windoes Sans (F013) and Windoes Mono (F022) have landed.
- Shell cleanup: every `spec/quality/2026-11.md` finding has landed except the window chrome stylesheet (F027, PR open). `spec/quality/2026-12.md` opened ten more (F045–F054); they run in file-disjoint pairs. The owner kept the random crashes, with 98 wording and longer, more random intervals (F055).
- Icons (owner request): core icons, taskbar glyphs, Explorer items and toolbars landed. The owner chose our own art for every icon of unknown origin, with product marks kept as logos we draw. Start menu icons run now; program icons and the unused-file cleanup follow, one at a time, because they share the icon CSS.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F048-sizes-shared-with-css-are-read-from-css` (🟠 ACTIVE): Sizes shared with CSS are read from CSS
- `F046-taskbar-behaviour-lives-in-the-taskbar` (🟠 ACTIVE): Taskbar behaviour lives in the taskbar
- `F040-start-menu-icons-match-windows-98` (🟠 ACTIVE): Start menu icons match Windows 98
- `F027-window-chrome-has-its-own-stylesheet` (🟠 ACTIVE): Window chrome has its own stylesheet

## NEXT

Icons, owner request.

- `F042-program-icons-are-our-own-98-style-art` (PLANNED): our own program icons, one per app table entry; after F040.
- `F043-unused-icon-files-leave-the-build` (PLANNED): delete unused icon files; after F042.

Shell cleanup from `spec/quality/2026-12.md`.

- `F045-shell-code-holds-no-dead-state-handles-or-restated-app-labels` (PLANNED): dead state, handles and restated labels; after F048, which edits `app-windows.jsx`.
- `F047-every-menu-renders-items-from-data-and-closes-the-same-way` (PLANNED): one item renderer; Start menu closes like other menus; after F040 and F046.
- `F049-the-pixel-art-build-tools-share-one-codec-module` (PLANNED): one pixel-sheet module for icon, font and skin builds; after F040, which edits the icon build script.
- `F050-the-bios-and-blue-screens-draw-in-our-own-text-mode-pixel-face` (PLANNED): our own 8 x 16 face; after F052.
- `F051-window-colours-come-from-the-palette` (PLANNED): `--window` and `--window-text`; after F027.
- `F052-boot-and-blue-screen-rules-have-their-own-stylesheet` (PLANNED): `boot.css`; after F027.
- `F053-desktop-icon-positions-and-selection-are-store-state` (PLANNED): desktop slice; after F046.
- `F054-icon-tests-check-size-not-the-css-file-mapping` (PLANNED): icon test checks size only; after F040.
- `F055-random-crashes-read-like-windows-98-and-come-less-predictably` (PLANNED): 98 wording, more messages, longer random intervals; after F046.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F039-explorer-and-internet-explorer-toolbars-use-98-style-icons` (🟢 PROVEN): Explorer and Internet Explorer toolbars use 98-style icons; landed 2026-12-06
- `F031-a-built-in-app-is-added-in-one-table` (🟢 PROVEN): A built-in app is added in one table; landed 2026-12-06
- `F044-commits-in-job-worktrees-pass-the-pre-commit-hook` (🟢 PROVEN): Commits in job worktrees pass the pre-commit hook; landed 2026-12-05
- `F041-explorer-content-icons-match-windows-98` (🟢 PROVEN): Explorer content icons match Windows 98; landed 2026-12-05
- `F038-taskbar-and-tray-glyphs-match-windows-98` (🟢 PROVEN): Taskbar and tray glyphs match Windows 98; landed 2026-12-05
- `F037-shell-icons-look-like-windows-98-icons` (🟢 PROVEN): Core shell icons are our own Windows 98-style art; landed 2026-12-05
- `F035-window-menu-bars-open-their-menus` (🟢 PROVEN): Window menu bars open their menus; landed 2026-12-05
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (🟢 PROVEN): Arrange Icons and Line Up Icons rearrange the desktop; landed 2026-12-05
- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (🟢 PROVEN): Shell chrome uses one palette and one caption rule; landed 2026-12-05
- `F036-every-shell-icon-is-reviewed-against-windows-98` (🟢 PROVEN): Every shell icon is reviewed against Windows 98; landed 2026-11-29
- 2026-12: 9 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
