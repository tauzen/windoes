# Outcome

One function, appFrameOfMessage in app-windows.jsx, decides that a message comes from an app frame; the app bridge and the screensaver both use it. Each bridge action now runs only for its own app frame, so no app can close, rename or resize another app window. Input in Minecraft now restarts the screensaver wait; input in Internet Explorer no longer does. From the December quality review, finding 24. Merged as PR #324 (`4374ea0`).
