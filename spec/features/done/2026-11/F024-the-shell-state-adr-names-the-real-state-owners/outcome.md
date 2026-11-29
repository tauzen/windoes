# Outcome

Eight store fields that nothing read or wrote are gone, and the shell state ADR now names where state outside the store lives: component `useState`, the `selected` DOM class and `localStorage`. The June quality report is deleted; its one open item, the `WindoesApp.*` burn-down, is a sentence in ADR section 5. Merged in PR #158 (`0f966d2`). Moving that component state into the store remains open work.
