# Outcome

My Computer and Explorer have Internet Explorer's Windows 98 drop-down address field; its drop button, F4 or Alt+Down lists the folders the window visited, newest first, and choosing one opens it. Run, Internet Explorer and Explorer share `.combo` and `.combo-drop` in `window.css`, and `shell/AddressBar.jsx` renders both address bars. Run and IE address captures were byte-identical before and after. The owner merged PR #262 as `0c049335e2713e5c842323fe1f6ee11a2d1138f1` after the review bot approved it with no findings.
