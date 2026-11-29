---
opened: 2026-11-29
landed: 2026-11-29
---

# F034 · The Minecraft New World test passes for every seed

## Outcome

CI on every pull request stops failing at random on the embedded Minecraft app's "New World" check. On 2026-11-29 it failed twice on PRs that changed only a hook file and a docs file. It counted 51 and 99 grass blocks against a fixed limit of more than 100. Game > New World picks a random seed, so the grass count depends on the seed.

## Scope

- Find out whether some seeds really make a world with little grass, or whether the test reads the world before generation finishes.
- Make the check hold for every seed: either check a property every generated world has, or make the generation step finish before the read.
- Starting seam: Test 9 in `windoes/public/applications/minecraft/tests/test-minecraft.js`.

## Out of scope

- World generation changes that a player would notice.
- Other Minecraft tests.

## Acceptance

- The New World check passes for at least 200 random seeds in a row, run in a loop by a throwaway script.
- The check still fails when New World leaves the world empty.
- `npm run test:minecraft` passes.
