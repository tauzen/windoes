---
opened: 2026-12-31
landed: 2026-12-31
---

# F156 · VirtualBoks firmware downloads from a pinned address

## Outcome

A fresh install and a CI run with no cached firmware get VirtualBoks's BIOS images again, so VirtualBoks can boot a guest and its test suite passes. Today `scripts/fetch-vm-assets.mjs` downloads `seabios.bin` and `vgabios.bin` from the v86 default branch, upstream has rebuilt both, and the download is refused because the checksums no longer match. CI passes only while its firmware cache lasts.

## Scope

- Start at `BIOS_BASE_URL` in `scripts/fetch-vm-assets.mjs`: fetch from a v86 commit whose files match the pinned checksums, not from the default branch.
- Keep the checksum check: a file that does not match is still refused.
- Update the comment that explains the pin.

## Out of scope

- Moving to the new upstream firmware.
- The v86 npm package version.

## Acceptance

- With `windoes/public/applications/virtualboks/vendor/seabios.bin` and `vgabios.bin` deleted, `npm run assets:vm` downloads both and they match the pinned checksums.
- `npm run test:virtualboks` then passes.
- The URL in the script names a commit, not a branch.
