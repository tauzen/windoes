# Outcome

The IE page, Links and text-field tests share one fake web and helpers in tests/helpers/test-harness.js; ieFrameUrl waits on framenavigated because a cross-origin frame URL cannot be polled from the page. test-ie-address-combo.js and test-app-sandbox.js still hold copies (noted in .limen/quality-notes.md). From the December quality review, finding 19. Merged as PR #317 (`95fad66`).
