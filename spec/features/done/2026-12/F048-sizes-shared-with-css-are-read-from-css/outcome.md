# Outcome

Window dragging now reads the rendered taskbar bounds, and embedded-app sizing reads the view border and padding from computed styles. The window-manager check observed the title bar above the touch taskbar and frame sizes matching the sizes reported by Minesweeper, Solitaire and Paint; it did not directly prove the absence of scrollbars inside cross-origin apps. The owner merged the change through PR #185, merge commit `8ee88eedb203713774eb391f6c322d3b3029d39f`.
