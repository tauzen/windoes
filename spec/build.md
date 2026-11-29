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
- Shell cleanup from `spec/quality/2026-11.md`: dead code, state docs, taskbar height, blue screen, menus and dialogs landed. Window menu bars (F035, issue #166) run now; palette and app table wait for it, because it edits the window templates and menu styles.
- Icons (owner request): the review (F036) ranked seven slices. The owner chose to replace every icon of unknown origin with our own art and to keep product marks as logos we draw. Slices run one at a time, because they share the icon CSS.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F037-shell-icons-look-like-windows-98-icons` (🟠 ACTIVE): Core shell icons are our own Windows 98-style art
- `F035-window-menu-bars-open-their-menus` (🟠 ACTIVE): Window menu bars open their menus
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (🟠 ACTIVE): Arrange Icons and Line Up Icons rearrange the desktop

## NEXT

Shell cleanup from `spec/quality/2026-11.md`, in order.

- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (PLANNED): one palette and one caption rule; after F035, which edits `utility-windows.jsx` and the menu styles.
- `F027-window-chrome-has-its-own-stylesheet` (PLANNED): window chrome in its own stylesheet; after F026.
- `F031-a-built-in-app-is-added-in-one-table` (PLANNED): one app table; after F035, which edits the window templates.

Icons, owner request.

- `F038-taskbar-and-tray-glyphs-match-windows-98` (PLANNED): 98 taskbar and tray glyphs; after F037.
- `F039-explorer-and-internet-explorer-toolbars-use-98-style-icons` (PLANNED): 98 toolbar icons; after F038.
- `F040-start-menu-icons-match-windows-98` (PLANNED): correct Start menu icons; after F039.
- `F041-explorer-content-icons-match-windows-98` (PLANNED): 98 Explorer item icons; after F040.
- `F042-program-icons-are-our-own-98-style-art` (PLANNED): our own program icons; after F041.
- `F043-unused-icon-files-leave-the-build` (PLANNED): delete unused icon files; after F042.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F036-every-shell-icon-is-reviewed-against-windows-98` (🟢 PROVEN): Every shell icon is reviewed against Windows 98; landed 2026-11-29
- `F034-the-minecraft-new-world-test-passes-for-every-seed` (🟢 PROVEN): The Minecraft New World test passes for every seed; landed 2026-11-29
- `F033-touch-layout-text-stays-crisp-in-the-pixel-font` (🟢 PROVEN): Touch layout text stays crisp in the pixel font; landed 2026-11-29
- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (🟢 PROVEN): The blue screen is store state that the boot screens component renders; landed 2026-11-29
- `F029-shell-dialogs-share-one-frame-component` (🟢 PROVEN): Shell dialogs share one frame component; landed 2026-11-29
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (🟢 PROVEN): Context menus open, clamp, dismiss and take arrow keys the same way; landed 2026-11-29
- `F025-the-taskbar-height-is-stated-once` (🟢 PROVEN): The taskbar height is stated once; landed 2026-11-29
- `F024-the-shell-state-adr-names-the-real-state-owners` (🟢 PROVEN): The shell state ADR names the real state owners; landed 2026-11-29
- `F023-dead-shell-code-and-config-fallbacks-are-gone` (🟢 PROVEN): Dead shell code and config fallbacks are gone; landed 2026-11-29
- `F022-notepad-text-renders-in-a-crisp-fixed-pitch-pixel-font` (🟢 PROVEN): Notepad text renders in a crisp fixed-pitch pixel font; landed 2026-11-29
- 2026-11: 31 landed. spec/features/done/2026-11/
