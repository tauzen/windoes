# Outcome

Below 700 px, shell text uses only 11 px, and the address bar input 22 px, so Windoes Sans stays on its pixel grid. Touch targets kept their size through padding; before and after measurements are in the PR. Merged in PR #169 (`9e05d78`). `tests/test-touch-layout-text.js` checks at 600x800 that the taskbar, Start menu, a menu and a dialog paint only solid-colour text.
