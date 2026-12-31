# Outcome

scripts/fetch-vm-assets.mjs downloads the VirtualBoks BIOS from v86 commit b8a39b11, whose files match the pinned checksums, instead of the master branch that upstream rebuilt on 2026-12-29; fresh installs and uncached CI runs get the firmware again. Merged as PR #328 (`912108d`).
