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

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE, using our own art and fonts that are our own or openly licensed. The shared 98 edge rules (F011) have landed; the chrome tickets reuse them.
- Windoes Sans (F013) and Windoes Mono (F022) landed; the touch layout keeps text on their grid (F033).
- Shell cleanup from `spec/quality/2026-11.md`: dead code, state docs, taskbar height, blue screen, menus and dialogs landed. Window menu bars (F035, issue #166) run now; palette and app table wait for it, because it edits the window templates and menu styles.
- Icons (owner request): a review ranks every shell icon's gap to 98 (F036); our own redrawn icons follow, slice by slice (F037).

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F036-every-shell-icon-is-reviewed-against-windows-98` (🟠 ACTIVE): Every shell icon is reviewed against Windows 98
- `F035-window-menu-bars-open-their-menus` (🟠 ACTIVE): Window menu bars open their menus
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (🟠 ACTIVE): Arrange Icons and Line Up Icons rearrange the desktop

## NEXT

Shell cleanup from `spec/quality/2026-11.md`, in order.

- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (PLANNED): one palette and one caption rule; after F035, which edits `utility-windows.jsx` and the menu styles.
- `F027-window-chrome-has-its-own-stylesheet` (PLANNED): window chrome in its own stylesheet; after F026.
- `F031-a-built-in-app-is-added-in-one-table` (PLANNED): one app table; after F035, which edits the window templates.

Icons, owner request.

- `F037-shell-icons-look-like-windows-98-icons` (PLANNED): our own 98-style icons, in the review's order; after F036.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F034-the-minecraft-new-world-test-passes-for-every-seed` (🟢 PROVEN): The Minecraft New World test passes for every seed; landed 2026-11-29
- `F033-touch-layout-text-stays-crisp-in-the-pixel-font` (🟢 PROVEN): Touch layout text stays crisp in the pixel font; landed 2026-11-29
- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (🟢 PROVEN): The blue screen is store state that the boot screens component renders; landed 2026-11-29
- `F029-shell-dialogs-share-one-frame-component` (🟢 PROVEN): Shell dialogs share one frame component; landed 2026-11-29
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (🟢 PROVEN): Context menus open, clamp, dismiss and take arrow keys the same way; landed 2026-11-29
- `F025-the-taskbar-height-is-stated-once` (🟢 PROVEN): The taskbar height is stated once; landed 2026-11-29
- `F024-the-shell-state-adr-names-the-real-state-owners` (🟢 PROVEN): The shell state ADR names the real state owners; landed 2026-11-29
- `F023-dead-shell-code-and-config-fallbacks-are-gone` (🟢 PROVEN): Dead shell code and config fallbacks are gone; landed 2026-11-29
- `F022-notepad-text-renders-in-a-crisp-fixed-pitch-pixel-font` (🟢 PROVEN): Notepad text renders in a crisp fixed-pitch pixel font; landed 2026-11-29
- `F013-ui-text-renders-in-a-crisp-8-pt-pixel-font` (🟢 PROVEN): UI text renders in our own crisp 8 pt pixel font; landed 2026-11-29
- 2026-11: 30 landed. spec/features/done/2026-11/
