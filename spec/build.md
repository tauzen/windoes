# Build

> Coordinator-maintained narrative board. TRACK, NEXT, PARKED and DROPPED are coordinator prose: keep them true in the change that moves feature state. NOW and PROVEN are generated from the feature lanes by `limen land`, `limen ticket done` and `limen board --write`; edit the tickets, not those lines.

TRACK at most three bullets. NEXT one clause per ticket. PROVEN names the last ten landed features, then one count line per month.

Status marks are prose only: 🟠 ACTIVE · 🔴 PLANNED · 🟢 PROVEN · ⚪ DROPPED. Nothing in `limen` treats them as workflow state.

## POLICY

- Models: every role runs `--engine omp --provider anthropic --model claude-opus-5-5`. The coordinator runs `--thinking high`.
- Thinking: worker jobs run `--thinking medium` by default, and `--thinking high` for a hard ticket or a repair attempt. Reviewers (review, re-review, GitHub doorbell review) run `--thinking high`. Keeper, scout, quality, picture, research and judge run `--thinking high`.
- Quota: if the selected model cannot run, preserve the work and ask the owner. Do not substitute a model.
- Publish: one pull request per feature. Independent changes target `main`; use stacked PRs only for true dependencies, after CI runs for PRs targeting feature branches. The coordinator opens PRs after checks (and review, where required) pass; the owner merges. Workers never push. Planning-only commits (changes only under `spec/`) go straight to `main` from `limen/work` after `prettier --check spec` passes; any commit that touches another path needs a PR. Never push code to `main` directly.
- PR handoff: report a PR as ready to the owner only after its current head passes GitHub CI; fix failures before asking for a merge.
- Worktrees: every job has its own worktree, but all worktrees share one `refs/stash`. Workers never run `git stash`; to set work aside, commit it on the job branch or copy it outside the worktree.

## TRACK

- Shell fidelity stretch: bring the Windoes shell close to Windows 98 SE, using our own art and fonts that are our own or openly licensed. The shared 98 edge rules (F011) have landed; the chrome tickets reuse them.
- The pixel UI font (F013): the owner chose an original proportional face, regular and bold, drawn for Windoes. The Notepad fixed-pitch font (F022) follows it.
- Shell cleanup from `spec/quality/2026-11.md`: dead code, state docs and taskbar height landed (F023–F025). Menus and the blue screen run beside the font; the rest waits on the files they share.

## NOW

<!-- Generated from spec/features/active/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (🟠 ACTIVE): The blue screen is store state that the boot screens component renders
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (🟠 ACTIVE): Context menus open, clamp, dismiss and take arrow keys the same way
- `F013-ui-text-renders-in-a-crisp-8-pt-pixel-font` (🟠 ACTIVE): UI text renders in our own crisp 8 pt pixel font

## NEXT

Shell fidelity backlog from `spec/research/windoes-ui-fidelity/report.md`, ranked by visual gain per unit of work.

- `F022-notepad-text-renders-in-a-crisp-fixed-pitch-pixel-font` (PLANNED): crisp fixed-pitch Notepad font; after F013, owner approves any existing font.

Shell cleanup from `spec/quality/2026-11.md`, in order.

- `F026-shell-chrome-uses-one-palette-and-one-caption-rule` (PLANNED): one palette and one caption rule; after F013.
- `F027-window-chrome-has-its-own-stylesheet` (PLANNED): window chrome in its own stylesheet; after F026.
- `F028-context-menus-open-clamp-dismiss-and-take-arrow-keys-the-same-way` (PLANNED): one popup-menu behaviour for four menus.
- `F029-shell-dialogs-share-one-frame-component` (PLANNED): one dialog frame component; after F013, which edits the Shut Down screen in `StartMenu.jsx`.
- `F030-the-blue-screen-is-store-state-that-the-boot-screens-component-renders` (PLANNED): blue screen as store state with a test.
- `F031-a-built-in-app-is-added-in-one-table` (PLANNED): one app table; after F028 and F029, which edit the same shell files.
- `F032-arrange-icons-and-line-up-icons-rearrange-the-desktop` (PLANNED): working Arrange and Line Up Icons; after F028, which edits the desktop context menu.

## PROVEN

<!-- Generated from spec/features/done/ by limen land, limen ticket done and limen board --write. Edit the tickets, not these lines. -->

- `F025-the-taskbar-height-is-stated-once` (🟢 PROVEN): The taskbar height is stated once; landed 2026-11-29
- `F024-the-shell-state-adr-names-the-real-state-owners` (🟢 PROVEN): The shell state ADR names the real state owners; landed 2026-11-29
- `F023-dead-shell-code-and-config-fallbacks-are-gone` (🟢 PROVEN): Dead shell code and config fallbacks are gone; landed 2026-11-29
- `F021-desktop-icons-can-be-moved` (🟢 PROVEN): Desktop icons can be moved; landed 2026-11-28
- `F020-message-boxes-use-our-own-98-style-icons-and-the-98-layout` (🟢 PROVEN): Message boxes use our own 98-style icons and the 98 layout; landed 2026-11-28
- `F019-the-boot-splash-fills-the-screen-with-a-scrolling-colour-band` (🟢 PROVEN): The boot splash fills the screen with a scrolling colour band; landed 2026-11-28
- `F018-the-blue-screen-is-laid-out-like-a-windows-9x-text-mode-screen` (🟢 PROVEN): The blue screen is laid out like a Windows 9x text-mode screen; landed 2026-11-28
- `F017-the-shut-down-dialog-dims-the-screen-and-uses-98-radio-buttons` (🟢 PROVEN): The Shut Down dialog dims the screen and uses 98 radio buttons; landed 2026-11-28
- `F016-desktop-icons-behave-like-windows-98-desktop-icons` (🟢 PROVEN): Desktop icons behave like Windows 98 desktop icons; landed 2026-11-28
- `F015-the-start-menu-opens-like-the-windows-98-start-menu` (🟢 PROVEN): The Start menu opens like the Windows 98 Start menu; landed 2026-11-28
- 2026-11: 23 landed. spec/features/done/2026-11/
