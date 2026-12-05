# Outcome

Every shell grey and navy comes from the `base.css` palette, including new `--highlight` and caption variables, and window and dialog captions share one rule with one inactive rule. Inline chrome styles on the Run icon, shutdown screen and empty Recycle Bin view moved to classes; the quick-launch hover and Run icon use the 98 edge rules. Merged in PR #177 (`82f3112`). `MessageBoxIcon.jsx` keeps `#808080` as a fixed pixel colour of the drawn icons, a coordinator decision: it is icon art, not chrome.
