# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## POLICY

- Models: every role runs `--engine omp --provider anthropic --model claude-opus-5-5`. The coordinator runs `--thinking high`.
- Thinking: worker jobs run `--thinking medium` by default, and `--thinking high` for a hard ticket or a repair attempt. Reviewers (review, re-review, GitHub doorbell review) run `--thinking high`. Keeper, scout, quality, picture, research and judge run `--thinking high`.
- Quota: if the selected model cannot run, preserve the work and ask the owner. Do not substitute a model.
- Publish: one pull request per feature. Independent changes target `main`; use stacked PRs only for true dependencies, after CI runs for PRs targeting feature branches. The coordinator opens PRs after checks (and review, where required) pass; the owner merges. Workers never push. Planning-only commits (changes only under `spec/`) go straight to `main` from `limen/work` after `prettier --check spec` passes; any commit that touches another path needs a PR. Never push code to `main` directly.
- PR handoff: report a PR as ready to the owner only after its current head passes GitHub CI; fix failures before asking for a merge. Before any reply that names PR state or asks for a merge, read every open and recently merged PR from GitHub (`gh pr list --state all`); the owner merges without telling the coordinator, so close the ticket of each merged PR first.
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE with our own art and fonts. The shared 98 edges (F011), Windoes Sans (F013) and Windoes Mono (F022) have landed.
- Shell cleanup from `spec/quality/2026-11.md`: dead code, state docs, taskbar height, blue screen, menus, dialogs and window menu bars (issue #166) landed. The palette runs now; the app table follows it, before the program icons, because it collapses the per-app icon classes.
- Icons (owner request): the review (F036) ranked seven slices; the core shell icons landed (F037). The owner chose our own art for every icon of unknown origin, with product marks kept as logos we draw. Slices run one at a time, because they share the icon CSS.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F044-commits-in-job-worktrees-pass-the-pre-commit-hook` (🟠 ACTIVE): Commits in job worktrees pass the pre-commit hook
- `F041-explorer-content-icons-match-windows-98` (🟠 ACTIVE): Explorer content icons match Windows 98
- `F038-taskbar-and-tray-glyphs-match-windows-98` (🟠 ACTIVE): Taskbar and tray glyphs match Windows 98
- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (🟠 ACTIVE): Shell chrome uses one palette and one caption rule

## NEXT

Shell cleanup from `spec/quality/2026-11.md`, in order.

- `F027-window-chrome-has-its-own-stylesheet` (PLANNED): window chrome in its own stylesheet; after F026.
- `F031-a-built-in-app-is-added-in-one-table` (PLANNED): one app table; after F026, and before F042, which redraws the per-app icons it collapses.

Icons, owner request.

- `F039-explorer-and-internet-explorer-toolbars-use-98-style-icons` (PLANNED): 98 toolbar icons; after F038 and F041.
- `F040-start-menu-icons-match-windows-98` (PLANNED): correct Start menu icons; after F039.
- `F042-program-icons-are-our-own-98-style-art` (PLANNED): our own program icons; after F040 and the app table (F031).
- `F043-unused-icon-files-leave-the-build` (PLANNED): delete unused icon files; after F042.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F037-shell-icons-look-like-windows-98-icons` (🟢 PROVEN): Core shell icons are our own Windows 98-style art; landed 2026-12-05
- `F035-window-menu-bars-open-their-menus` (🟢 PROVEN): Window menu bars open their menus; landed 2026-12-05
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (🟢 PROVEN): Arrange Icons and Line Up Icons rearrange the desktop; landed 2026-12-05
- `F036-every-shell-icon-is-reviewed-against-windows-98` (🟢 PROVEN): Every shell icon is reviewed against Windows 98; landed 2026-11-29
- `F034-the-minecraft-new-world-test-passes-for-every-seed` (🟢 PROVEN): The Minecraft New World test passes for every seed; landed 2026-11-29
- `F033-touch-layout-text-stays-crisp-in-the-pixel-font` (🟢 PROVEN): Touch layout text stays crisp in the pixel font; landed 2026-11-29
- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (🟢 PROVEN): The blue screen is store state that the boot screens component renders; landed 2026-11-29
- `F029-shell-dialogs-share-one-frame-component` (🟢 PROVEN): Shell dialogs share one frame component; landed 2026-11-29
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (🟢 PROVEN): Context menus open, clamp, dismiss and take arrow keys the same way; landed 2026-11-29
- `F025-the-taskbar-height-is-stated-once` (🟢 PROVEN): The taskbar height is stated once; landed 2026-11-29
- 2026-12: 3 landed. spec/features/done/2026-12/
- 2026-11: 31 landed. spec/features/done/2026-11/
