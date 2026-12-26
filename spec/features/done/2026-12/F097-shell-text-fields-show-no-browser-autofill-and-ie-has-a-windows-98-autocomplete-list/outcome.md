# Outcome

All five shell text inputs use `shell/TextField.jsx`, which turns off browser autocomplete, autocorrect, autocapitalize and spellcheck, and the Internet Explorer address bar shows a Windows 98 AutoComplete list of this window's history while typing. Fixes issue #245. Headless tests prove the attributes only; the owner confirmed in desktop Chrome on 2026-12-26 that no native list appears. The owner merged PR #258 as `a903ed26339d5ed49b5675a842d170b6a777f981`.
