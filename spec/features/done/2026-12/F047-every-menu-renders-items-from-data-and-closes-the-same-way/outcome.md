# Outcome

The desktop and Explorer context menus, the taskbar window menu and the window menu-bar dropdowns build their items from one list renderer. The Start menu now closes on the same outside press and app-iframe focus as the other menus, so a click into an embedded app closes it; a browser test covers that click. The old outside-click helper is deleted. The owner merged PR #191 as `0b57ef9fa441c1ddad720048ce7c11bbdfbc1158`.
