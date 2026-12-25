# Outcome

Quick Launch, task, caption and file dialog Up and New Folder buttons show the Windows 98 tooltip from one `shell/Tooltip.jsx` instead of the browser's own; the clock uses it too and now stays on screen. In review the coordinator removed a cross-tooltip hide signal that could never act, because anchors never overlap. The owner merged PR #263 as `391a10cf4e66b2e152db7519cb11a94340da5bef` after the review bot approved it with no findings.
