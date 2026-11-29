# Outcome

The error box, Run, file chooser, overwrite prompt and Shut Down render through one `Dialog` component (`windoes/shell/Dialog.jsx`): overlay, caption, close button, focus trap and default button. Shut Down and the safe-to-turn-off screen moved out of `StartMenu.jsx` into `ShutDown.jsx`. Merged in PR #168 (`49a4c44`). Before and after screenshots of all six views were byte-identical, and the existing tests passed unchanged.
