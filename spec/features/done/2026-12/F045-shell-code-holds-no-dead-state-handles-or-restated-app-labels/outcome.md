# Outcome

The shell no longer holds the unused Notepad save-dialog state, the unused Run and error dialog handles, or the debug-log branch in the sound code. Window titles and labels that the app table owns are read from it. The review bot found that the survey capture script still called the removed error dialog handle; the script now closes message boxes with the OK button. The owner merged PR #187.
