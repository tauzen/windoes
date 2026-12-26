---
opened: 2026-12-26
landed: 2026-12-26
---

# F111 · CI survives a busy GitHub file server when it fetches the VirtualBoks BIOS

## Outcome

A CI run no longer fails when GitHub's raw file server is briefly busy. Today every run downloads the VirtualBoks BIOS files from `raw.githubusercontent.com` once, with no retry; twice on 2026-12-26 the server answered `503 Backend.max_conn reached` and the test job failed in 19 seconds, which made a good PR look broken.

## Scope

- The firmware download in `scripts/fetch-vm-assets.mjs` retries a network error or a 5xx answer a few times with a growing wait, then fails as today. A 4xx answer or a checksum mismatch fails at once.
- CI keeps the staged firmware between runs with `actions/cache`, keyed on the pinned checksums, so most runs make no download. The script already skips a staged file whose checksum matches.
- Start at `downloadFirmware` in `scripts/fetch-vm-assets.mjs`.
- Stay inside that script, `.github/workflows/test.yml` and a unit test.

## Out of scope

- Moving the firmware into the repository or to another host.
- Changing which BIOS files or versions are pinned.

## Acceptance

- A unit test with a stubbed `fetch` shows two 503 answers followed by a good file staging the file, and a 404 failing at once without retry.
- A checksum mismatch still fails at once with today's message.
- On the PR, the CI log shows the cache step; a second run on the same PR logs the firmware as cached and makes no download.
- `npm run assets:vm` still stages the files on a clean checkout.
