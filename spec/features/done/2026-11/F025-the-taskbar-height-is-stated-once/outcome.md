# Outcome

The Start menu sits on `--taskbar-height` in both layouts, and the cascading submenu clamp reads the rendered taskbar, so menus meet the taskbar's top edge on desktop and below 700 px. `TASKBAR_HEIGHT_PX` is gone. Merged in PR #160 (`272241a`). `tests/test-start-menu.js` checks the geometry at four viewports and failed with the fix reverted. Known limit: the fixed 36 px window-drag reserve still lets the 44 px touch taskbar cover part of a title bar dragged to the bottom.
