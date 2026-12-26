---
opened: 2026-12-25
landed: 2026-12-26
---

# F109 · The Background tab sets the desktop wallpaper and pattern

## Outcome

In Display Properties, the Background tab works as in Windows 98: the user picks a wallpaper or a pattern, sees it in the monitor preview, and Apply or OK puts it on the desktop. The choice stays after a reload. It builds on the Display Properties sheet that lands first (F108).

## Scope

- A wallpaper list with (None) and a few wallpapers we draw ourselves, and a Display choice of Center, Tile or Stretch.
- A Pattern list with (None) and a few 8x8 two-colour patterns we draw ourselves, drawn in the desktop colour as in 98.
- The preview follows the selection; Apply enables when the choice differs from the desktop, and Cancel drops it.
- The choice is shell store state, kept in local storage, and the desktop draws it.
- New art goes in the PR with 1x and 4x previews on an orphan `previews/wallpapers` branch, for owner approval. No Microsoft wallpaper or pattern, and none traced from one.
- Start at the Background tab page of the Display Properties sheet.
- Fix the review note on the sheet (`F108-…/review-3.md`): a tab also switches on a click event, so screen readers and scripts can select it.

## Out of scope

- Browse for a user's own image.
- The Appearance tab.

## Acceptance

- Choosing a wallpaper and OK shows it on the desktop, and the desktop icons stay readable.
- Center, Tile and Stretch each place the wallpaper as named.
- A pattern draws over the desktop colour when the wallpaper is (None).
- The choice survives a reload.
- Cancel after a change leaves the desktop as it was.
- A new browser test checks these, and fails on the old code.
