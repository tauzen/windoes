# Outcome

Right-clicking the desktop and pointing at New opens a Windows 98 submenu with Folder (disabled) and Text Document, which opens Notepad. The review bot found the submenu could open off-screen near the right and bottom edges; the shared submenu branch now opens to the left and moves up as 98 does, which also fixes Explorer Open With, and a test covers the corner. The owner merged PR #207 as `b5f6b7996696442a5a5a6f049380394c08041cb9`.
