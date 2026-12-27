## Review

- Commit: 168c5eb41f3ba869c972187fce725bcf3d69d71d
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/styles/window.css:279 — The Notepad menu bar still paints with Button Face and inherited text, even though its File dropdown uses the new Menu colours. The Appearance menu sample has the same gap: .sample-menu inherits the sample window's button colours (display-properties.css:196–232). With distinct Menu values, one menu renders in two palettes and the preview cannot show the new colours.
   Reproduce: Open Notepad; in browser DevTools run `document.documentElement.style.setProperty('--menu','#123456'); document.documentElement.style.setProperty('--menu-text','#fedcba');` and click File. The dropdown is #123456/#fedcba but the bar remains #c0c0c0/#000 in Windows Standard. Open Display Properties → Appearance and set those same properties on `.appearance-preview`: the Normal sample still uses black text over the sample's button face.
   Expected: The menu bar, dropdown and Normal Appearance sample use the scheme's Menu and Menu Text colours; selected and disabled states retain their existing special treatments. Add a distinct-value check for the bar and sample so equal defaults do not hide the omission.

### Manual testing

- Served exact head 168c5eb from a detached checkout on strict port 47193 and exercised Chromium at 800×600, 1×.
- In Windows Standard, live palette overrides reached Start → Documents and Notepad's File dropdown; the empty Start row remained embossed at rest and used Gray Text on hover; Screen Saver disabled fields used Gray Text.
- Verified the live Internet Explorer tooltip responds to Info Window and Info Text overrides; after applying High Contrast Black, Start and the live tooltip displayed white text on black.
- No local automated suites or six-scheme before/after screenshot comparison were run.
