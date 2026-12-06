# Outcome

BIOS, splash, blue-screen and drag-overlay rules now live in a separate boot stylesheet, imported immediately after the base stylesheet. The rules moved unchanged, and the worker's six BIOS, splash and blue-screen captures were byte-identical before and after the move. The owner merged the change through PR #184, merge commit `2e7beec53cff3e8d00ace7fa3f9538fd1898edc5`.
