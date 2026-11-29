# Outcome

The embedded Minecraft New World test now checks that grass plus sand equals the column count (64 x 64) instead of requiring more than 100 grass blocks. The cause of the random CI failures was the seed: some seeds make a mostly-water world with little or no grass, and world generation runs synchronously, so timing was not involved. Merged in PR #165 (`e477cf4`). The game itself is unchanged.
