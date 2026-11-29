# Outcome

The desktop, Explorer, taskbar window and Notepad File menus share one hook, `windoes/shell/popup-menu.js`: each stays on screen, closes on an outside press or a click into an embedded app, and takes Down, Up, Home, End and Escape. Pointer and keyboard share one focus highlight, and context-menu arrows and separators use the Start menu rules. Merged in PR #170 (`a7d1e47`). `tests/test-popup-menus.js` covers all four menus. The job's finish wake never reached the coordinator, so the candidate sat for about an hour before it was found through `limen jobs`.
