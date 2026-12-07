# Outcome

BIOS and blue-screen text now draws in Windoes Text, an original 8 by 16 text-mode pixel face, instead of fonts that differ by OS. Recycle Bin empty text and the IE error page use Windoes Sans at native UI sizes. Production Chromium captures at 1x contain only solid text colours; other browsers and OSes were not tested. The dev and preview servers allow cross-origin font requests for the sandboxed error page; a raw dot-segment path weakness in that rule predates this change and is recorded in review-1.md. The owner merged PR #190 as `f10364f7b901b8c11fb8b513c105d72e5884db63`.
