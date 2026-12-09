# Outcome

One module next to the store loads desktop icon positions once at start and saves them whenever they change; the desktop component no longer saves or restores, and the context menu dispatches Arrange directly. A drag now saves on each move, not only on drop. Nothing on screen changed. The owner merged PR #199 as `3ec7736d0b2d7a8570d4c540697bcc8a12940d28`.
