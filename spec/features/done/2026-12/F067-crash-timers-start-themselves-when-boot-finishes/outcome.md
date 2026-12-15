# Outcome

The random crash timers start on their own when the store reports boot finished, and the old `WindoesApp.bsod` handle is gone. Nothing a user sees changed. The survey capture script (`spec/research/windoes-ui-fidelity/capture.mjs`) now shows the blue screen through the store; it is the one caller cleanups keep missing, so search it when removing a handle. The owner merged PR #211 as `0f3a28f8103094769e74974575716b3ec9625d6d`.
