# Outcome

Every window menu bar item opens a Windows 98 dropdown: My Computer and folders, Recycle Bin, Notepad, Internet Explorer and the app windows. Menus are data in each window template, built on the shared pop-up hook; items without an action show disabled. A `windowMenu` store slice holds the one open menu, and the old Notepad-only menu code is gone. Merged in PR #171 (`d7bbaf2`), which closed GitHub issue #166. `tests/test-window-menus.js` covers every bar in every window type.
