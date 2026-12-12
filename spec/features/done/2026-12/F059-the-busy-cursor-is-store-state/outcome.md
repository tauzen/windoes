# Outcome

The busy cursor after desktop Refresh, an IE navigation or an app launch comes from a `cursor` store slice drawn by one component, which clears it after `IE_LOADING_INDICATOR_MS`. The IE-only `WindoesApp.ui.setBodyLoading` handle and its module-level timer are gone, so Refresh no longer depends on the IE module. Nothing on screen changed. The review bot recommended merge with no findings. The owner merged PR #203 as `f832ba7b28b310cf5a3c0fd903d4aead85ce509b`.
