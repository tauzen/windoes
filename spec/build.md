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
- The pixel UI font Windoes Sans landed (F013). Notepad gets its own original fixed-pitch face (F022), and the touch layout moves to on-grid sizes (F033).
- Shell cleanup from `spec/quality/2026-11.md`: dead code, state docs, taskbar height and blue screen landed. Menus and dialogs run now; the palette waits for menus, which edits `menus.css`.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F033-touch-layout-text-stays-crisp-in-the-pixel-font` (🟠 ACTIVE): Touch layout text stays crisp in the pixel font
- `F029-shell-dialogs-share-one-frame-component` (🟠 ACTIVE): Shell dialogs share one frame component
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (🟠 ACTIVE): Context menus open, clamp, dismiss and take arrow keys the same way
- `F022-notepad-text-renders-in-a-crisp-fixed-pitch-pixel-font` (🟠 ACTIVE): Notepad text renders in a crisp fixed-pitch pixel font

## NEXT

Shell cleanup from `spec/quality/2026-11.md`, in order.

- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (PLANNED): one palette and one caption rule; after F028, which edits `menus.css`.
- `F027-window-chrome-has-its-own-stylesheet` (PLANNED): window chrome in its own stylesheet; after F026.
- `F031-a-built-in-app-is-added-in-one-table` (PLANNED): one app table; after F028 and F029, which edit the same shell files.
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (PLANNED): working Arrange and Line Up Icons; after F028, which edits the desktop context menu.

Owner requests.

- `F035-window-menu-bars-open-their-menus` (PLANNED): window menu bars open 98 dropdowns (issue #166); first after F028, which builds the shared menu behaviour.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F034-the-minecraft-new-world-test-passes-for-every-seed` (🟢 PROVEN): The Minecraft New World test passes for every seed; landed 2026-11-29
- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (🟢 PROVEN): The blue screen is store state that the boot screens component renders; landed 2026-11-29
- `F025-the-taskbar-height-is-stated-once` (🟢 PROVEN): The taskbar height is stated once; landed 2026-11-29
- `F024-the-shell-state-adr-names-the-real-state-owners` (🟢 PROVEN): The shell state ADR names the real state owners; landed 2026-11-29
- `F023-dead-shell-code-and-config-fallbacks-are-gone` (🟢 PROVEN): Dead shell code and config fallbacks are gone; landed 2026-11-29
- `F013-ui-text-renders-in-a-crisp-8-pt-pixel-font` (🟢 PROVEN): UI text renders in our own crisp 8 pt pixel font; landed 2026-11-29
- `F021-desktop-icons-can-be-moved` (🟢 PROVEN): Desktop icons can be moved; landed 2026-11-28
- `F020-message-boxes-use-our-own-98-style-icons-and-the-98-layout` (🟢 PROVEN): Message boxes use our own 98-style icons and the 98 layout; landed 2026-11-28
- `F019-the-boot-splash-fills-the-screen-with-a-scrolling-colour-band` (🟢 PROVEN): The boot splash fills the screen with a scrolling colour band; landed 2026-11-28
- `F018-the-blue-screen-is-laid-out-like-a-windows-9x-text-mode-screen` (🟢 PROVEN): The blue screen is laid out like a Windows 9x text-mode screen; landed 2026-11-28
- 2026-11: 26 landed. spec/features/done/2026-11/
