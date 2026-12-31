# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

### Changed

- Desktop right-click > Properties opens the Windows 98 Display Properties
  sheet instead of a message box, with the Background, Screen Saver,
  Appearance, Effects, Web and Settings tabs; a click, Left and Right on the
  tab strip, or Ctrl+Tab switches tabs. The Background tab sets a wallpaper
  drawn for Windoes, centred, tiled or stretched: small pixel pictures
  (Confetti, Green Hills, Lattice, Night Sky or Pebbles) or full-screen
  1024x768 pictures that open stretched and scale smoothly (Blue Hour, a deep
  blue with a soft light; Fair Weather, clouds in a blue sky; Still Life,
  glossy ray-traced spheres on a checker floor), each listed with a picture
  icon (#299). It also sets a pattern (Chevrons, Diagonals, Dots, Grid or
  Hearts) over the desktop colour. The Appearance tab sets a colour scheme
  (Windows Standard, Desert, High Contrast Black, Lilac, Rainy Day or Spruce)
  for the desktop, windows, captions, menus, dialogs and the taskbar. The
  monitor preview, the scheme sample and its colour swatches follow the
  selection, Apply and OK put it on the shell, Cancel drops it, and the choice
  stays after a reload. Desktop icon labels keep a box of the desktop colour,
  so they stay readable over a wallpaper; item labels in folder windows do not
  (#272).
- Windoes has a screensaver. On the Screen Saver tab of Display Properties,
  choose Pipes and a wait in minutes, then Apply or OK. After that many
  minutes with no mouse or key input, anywhere in the shell or its apps,
  shaded pipes in bright colours grow across a black screen, turn at ball
  joints, and start again when the screen is full. Input in a web page in
  Internet Explorer does not count, since it is not an app. Any mouse move,
  click, tap or key ends it, goes no further, and leaves the desktop as it
  was. Preview shows it at once, and the monitor on the tab shows it small.
  The choice and the wait survive a reload (#296).
- File > Page Setup and File > Print in Notepad and Internet Explorer are no
  longer greyed: each says that no printer is installed, so Windoes cannot
  print. Ctrl+P in Notepad and in Internet Explorer shows the same message
  instead of the browser's print dialog.
- Every colour scheme reaches the shell's text fields, the Go button and
  selected text, so they stay readable in High Contrast Black, and a disabled
  drop-down shows a greyed arrow. In High Contrast Black, Rainy Day and Spruce
  the pressed taskbar button and scroll bar tracks are a solid colour, as in
  Windows 98, so the pressed button's label is easy to read. In High Contrast
  Black, greyed text (disabled buttons, labels and menu items) is green with
  no shadow copy, as in Windows 98. The word "Windoes" on the Start menu's
  side band is drawn in the caption text colour in every scheme, so it reads
  on every caption gradient.
- Every window opens wholly on screen, above the taskbar, at every screen
  size; before, at 800x600, Solitaire, Minecraft, VirtualBoks and ASCII Runner
  opened with their close button off screen. A window keeps its usual place
  and shrinks to fit, beside the desktop icons; an app with content of a fixed
  size (Minesweeper, Solitaire, Winamp) moves instead. On screens 700 px wide
  or narrower, a window that does not fit takes the whole screen width. A
  caption too long for its title bar ends in "..." before the caption buttons.
- Every dialog fits a screen smaller than itself: its title bar and buttons
  stay in view and the content between them scrolls. Escape closes every
  dialog, as Cancel does, including the message box, Shut Down and Log Off.
- Every open menu closes when the screen changes size, as in Windows 98. On a
  short screen the Start menu stays wholly above the taskbar, and its list
  scrolls.
- Notepad's taskbar button shows the whole window title, such as "Untitled -
  Notepad", as the other windows' buttons do.
- Internet Explorer's Back and Forward buttons are greyed when there is no
  page to go back or forward to, as in the View menu.
- Home and End choose the first and last option of a drop-down list, as they
  already did in a list box.
- On a phone or tablet, a long press opens the right-click menu at the finger
  on the desktop, the taskbar and its buttons, and in folder windows, as a
  right-click does (#322). Shell text cannot be selected, as in Windows 98, so
  a long press no longer selects a word or shows the phone's Copy bar; text in
  fields stays selectable (#337).
- Start > Run opens in the bottom-left corner, just above the Start button, as
  in Windows 98. On screens 700 px wide or narrower it stays centred.
- An Explorer window's caption icon and taskbar button show and name the
  folder it is open on, such as C:, instead of always My Computer.
- The Recycle Bin opens as a folder window with the Standard Buttons and
  Address bands, like My Computer; its buttons are greyed, and its Address
  field reads "Recycle Bin".
- The Open and Save As dialogs draw Look in and Files of type as drop-down
  lists with an arrow button.
- A pressed Quick Launch button sinks, as the other flat toolbar buttons do.
- An embedded app can act only on its own window: no app can close, rename or
  resize another app's window.
- VirtualBoks downloads its BIOS from a fixed v86 commit, so a fresh install
  can boot a guest again after upstream rebuilt its firmware.
- Double-clicking a window's title bar maximises it, and a second double-click
  restores it; before, a real double-click did nothing.
- Internet Explorer's Refresh button reloads the page shown, as Internet
  Explorer 5 does, and ignores an address typed but not yet opened.
- The Recycle Bin shows a deleted image with the picture icon, as Explorer
  does.
- My Computer and Explorer have the Windows 98 drop-down address field of
  Internet Explorer: its drop button, F4 or Alt+Down lists the folders the
  window has visited, newest first, and choosing one opens it. Run, Internet
  Explorer and Explorer share one combo, and its lists, Internet Explorer's
  AutoComplete included, draw their lines at the height of a dialog drop-down.
- Internet Explorer has the Windows 98 Links band at the right of the address
  bar: the band grip, the label "Links", and a flat button with the page icon
  for each link (FrogFind, Internet Archive, Wiby, Wikipedia). A link opens in
  the Internet Explorer window. Links that do not fit go to the » menu at the
  end of the band, each with its page icon. On small screens the band is
  hidden, so the address field keeps the row; the same links are on the
  Favorites menu.
- The My Computer and Explorer status bar shows the 16 px My Computer icon
  before "My Computer", laid out like Internet Explorer's zone panel.
- Quick Launch, taskbar, caption (Minimize, Maximize, Restore, Close) and file
  dialog Up One Level and Create New Folder buttons show the Windows 98
  pale-yellow tooltip after a half-second rest instead of the browser's own; a
  click or key hides it. The clock tooltip stays fully on screen.
- Shell text fields (the Internet Explorer and Explorer address bars, Run's
  Open box, and the file dialog's File name box) no longer show the browser's
  own autofill list. Typing in the Internet Explorer address bar drops a
  Windows 98 AutoComplete list of the pages this window has visited; Up and
  Down pick one, Enter opens it, Escape closes the list (#245).
- In Internet Explorer and Explorer every band, the menu bar included, starts
  with the same raised Windows 98 grip as the taskbar bands, lined up in one
  column.
- Internet Explorer's Search button opens Wiby, a search engine for the classic
  web, and the Favorites are Example Domain, FrogFind, Internet Archive, Wiby
  and Wikipedia; each loads in the window. A site that refuses to be shown
  inside another page, such as google.com or github.com, shows a Windows 98
  "The page cannot be displayed" page instead of the browser's own error
  (#246).
- In My Computer and Explorer, a right-click selects the item first, as in
  Windows 98, so it shows the selected look while its menu is open. The menu,
  the toolbar Delete, File > Delete and the Delete key all act on that one
  item.
- A dialog takes keyboard focus as soon as it shows, so a key pressed at once,
  such as Escape, reaches the dialog instead of the window behind it.
- Deleting a file or folder in My Computer or Explorer sends it to the Recycle
  Bin instead of removing it for good. Every delete (right-click Delete, the
  toolbar Delete, File > Delete and the Delete key) first asks "Are you sure
  you want to send 'name' to the Recycle Bin?". The Recycle Bin keeps its
  items across reloads and lists each with the folder it came from; File >
  Restore puts an item back, recreating a missing folder, and File > Empty
  Recycle Bin asks before it deletes everything. The desktop icon shows a full
  bin while items are inside. The bin's storage folder never shows in `C:\` or
  the Open and Save As dialogs (#244).
- Taskbar buttons all have the same width, as in Windows 98: 154 px while they
  fit, then an equal share of the taskbar when many windows are open, so no
  button runs under the clock. Every button shows the whole window title, cut
  only by an ellipsis at its edge, and pointing anywhere on it shows the full
  title. The Recycle Bin window's title bar and taskbar button show a full bin
  while it holds items.
- The Start menu has every Windows 98 SE root entry. Favorites, between
  Programs and Documents, lists the Internet Explorer favorites by site name
  and opens the chosen one in Internet Explorer, whose Favorites menu shows the
  same names. Log Off..., above Shut Down..., asks "Are you sure you want to log
  off?"; Yes restarts Windoes through the boot screen to a fresh desktop.
- Image files (`.png`) show their own picture document icon in My Computer,
  Explorer folders and the file open and save dialogs (#243).
- Internet Explorer and My Computer end their toolbar with a Windows 98 brand
  box showing the Windoes flag. In Internet Explorer the flag waves while a
  page loads and stops once the page has loaded or you press Stop.
- In every menu, Up and Down stop on greyed items, as in Windows 98; a greyed
  item does nothing when chosen. The right-click menus, the taskbar window menu
  and the window menu bars used to skip them.
- Menus and dialogs underline their access letters, as in Windows 98: window
  menu bars (File, Edit, ...) and their menus, the Start menu, the desktop,
  Explorer and taskbar menus, Run's Open:, the file chooser's File name: and
  Files of type:, and the Shut Down choices. In an open menu, pressing an
  item's letter chooses it; with two items on one letter, it moves between
  them. In a dialog, Alt and the letter moves to the field or picks the choice.
- The Start menu has Documents, Settings and Find between Programs and Help, in
  the Windows 98 order, each with its own icon and a cascading submenu.
  Documents > My Documents opens Explorer at `C:\My Documents`, and Find > On
  the Internet... opens Internet Explorer. Control Panel, Printers, Taskbar &
  Start Menu..., Folder Options... and Find Files or Folders... say they are
  not available in this version of Windoes.
- The My Computer and Explorer toolbar has Delete, Properties and Views after
  Undo. Delete deletes the selected file or folder; Properties and Views are
  greyed out.
- A Start submenu opens with its first item level with the item that opens it,
  as in Windows 98, and still stays above the taskbar.
- Internet Explorer's address field has a drop button that lists the pages
  visited in this window; choosing one opens it. The Go button shows an arrow,
  and the status bar has the four IE5 panels.
- Resizable windows no longer use the browser's own resizer. A window with a
  status bar shows the Windows 98 size grip at the bottom-right corner of that
  bar, drawn in the shell palette on every browser; a window without one, such
  as Notepad, draws no grip, and its frame's bottom-right corner resizes it.
  Drag by mouse or touch. Maximised and fixed-size windows cannot be resized.
- A Start menu submenu with no room on the right opens to the left, as
  right-click submenus already did, and every submenu stays above the taskbar.
- In My Computer and Explorer folders a click selects one item as in Windows
  98: its label turns navy and its icon gets the navy tint. A click on empty
  space clears the selection. Hovering no longer paints the whole item navy.
- The Run dialog has Windows 98 proportions: it is 347 px wide instead of
  480 px, and its Open field spans to the right margin, ending in a 16x16 drop
  button. The drop button opens no list yet.
- Quick Launch and the task buttons each start with the Windows 98 raised
  grip, drawn in the shell palette. The etched line before Quick Launch and
  the browser-coloured groove before the task buttons are gone.
- The Internet Explorer window title ends with "Windoes Internet Explorer"
  instead of "Microsoft Internet Explorer".
- On a slow connection, BIOS text shows from the first frame; the fonts load
  before the BIOS screen draws.
- A cascading submenu near the right or bottom edge of the screen opens to the
  left or moves up, as in Windows 98, so it stays on screen.
- Text lines use the Windows 98 line pitch: message box lines and desktop icon
  label lines start 13 px apart, and Notepad lines 15 px apart. Message box
  lines were 15 and 16 px apart, labels 13 and 14 px, and Notepad 13 px.
- Only a random crash starts a new quiet interval. Closing a random error box
  or a random blue screen still restarts both crash timers; closing any other
  message box, such as a Run error, Help, the volume message or an About box,
  no longer does.
- A text file opened in Internet Explorer shows in Windoes Mono at 11 px, the
  same face as Notepad, on every OS. It used the OS monospace font at 13 px.
- Desktop right-click > New opens a submenu, as in Windows 98: pointing at it
  for 400 ms, clicking it or pressing Right opens Folder (disabled until the
  desktop can hold files) and Text Document, which opens Notepad. Clicking New
  no longer opens Notepad directly.
- Message boxes keep the line breaks in their text, as Windows 98 does. The
  two-paragraph random errors, such as the Internet Explorer page fault, show
  each paragraph on its own line instead of running together; long lines still
  wrap.
- Every Help > About box shows one product text: "Windoes, a Windows 98 SE
  style desktop in the browser. Version 4.10.2222 A". The Millennium Edition
  version, the Microsoft copyright line and the OEM product id are gone.
- `windoes/public/icons/` holds only the 92 icon files the shell reads: 61
  unread files are gone, so boot no longer downloads them.
- File chooser list items no longer tint on hover, as in 98, and the inline
  file chooser error is 98 dark red instead of a brighter red.
- Context submenus such as Explorer's Open With open and close after the
  same 400 ms hover delay as the Start menu, and Right and Left open and
  close them from the keyboard; Up and Down stay inside an open submenu.
- Moved desktop icons keep their saved places when the window crosses the 700
  px touch-layout width, and reload where they were left.
- App icons load on the deployed site again. After the move to our own icon
  art, their paths resolved against the stylesheet folder and every app icon
  was missing in production.
- A window dragged toward the bottom keeps its title bar above the taskbar,
  also with the taller touch-layout taskbar.
- The Start menu items Windoes Update, Programs, Help, Run and Shut Down, and
  Windoes Explorer in Programs, show original 98-style pixel icons drawn for
  Windoes.
- Notepad, Paint, WordPad, ASCII Runner, Minesweeper, Solitaire, Winamp and
  Minecraft have original Windows 98-style pixel icons drawn for Windoes, at
  32 px and 16 px with no scaling blur; VirtualBoks gains a 16 px drawing.
  ASCII Runner shows its own icon instead of a display-settings picture.
  Winamp and Minecraft keep their recognisable marks, drawn freehand. An app
  without its own icon shows a plain program-window icon.
- Shell window templates read app names from the app table. Removed unused
  Notepad save-dialog state and unused service handles without changing shell behaviour.
- BIOS and blue screens use Windoes Text, our original 8 by 16 text-mode
  pixel face, instead of OS-dependent fonts. Recycle Bin empty text and the
  Internet Explorer error page use the shell's native UI font sizes.
- The Explorer, My Computer and Internet Explorer toolbars show original 20 px
  pixel icons drawn for Windoes: grey at rest, colour on hover and embossed
  when disabled, in place of a faded greyscale set.
- The drives, Control Panel, folders and documents inside My Computer and
  Explorer, the address bar icons and the Open/Save dialog rows are original
  pixel icons drawn for Windoes. Local Disk (C:) is a flat grey drive.
- The Start button flag, the Quick Launch Show Desktop button, the tray volume
  icon and the Internet zone globe in the browser status bar are original
  16 px pixel glyphs drawn for Windoes, in place of CSS shapes. Status bar
  panels are 18 px tall so the 16 px globe fits inside the sunken edge.
- My Computer, Recycle Bin, Internet Explorer and the closed folder are
  original Windows 98-style pixel icons drawn for Windoes, with a separate
  32 px and 16 px drawing each, 16 colours and hard edges. Every place that
  shows them draws them at natural size with no scaling blur: desktop, Quick
  Launch, task buttons, title bars, Start menu, Explorer, Open/Save dialogs and
  Shut Down. Task button icons are 16 px, as in Windows 98.
- The desktop, Explorer, taskbar and Notepad File menus share one pop-up
  behaviour: they stay on screen, close on a click outside or into an app, and
  move a navy highlight with Down, Up, Home and End; Escape closes them. Their
  submenu arrows and separators match the Start menu's.
- The desktop, Explorer, taskbar and window menu-bar menus draw their items
  from one item list. The Start menu now closes on a press outside it and on a
  click into an embedded app, the same as every other menu; before, a click
  into an app left it open.
- Raised and sunken edges across the shell use one Windows 98 four-colour
  bevel. Default buttons have the black frame, pressed labels move 1 px, menus
  have no drop shadow, and Shut Down uses Windoes' own 98-style radio buttons.
- Desktop icons behave like Windows 98 desktop icons: no label shadow, no
  hover highlight, a navy checkerboard tint on the selected icon, and 75x75 cells.
- Shell text uses Windoes Sans, an original pixel font drawn for Windoes in
  regular and bold at the Windows 98 8 pt size (11 px). Text in the taskbar,
  menus, dialogs and title bars has hard 1-pixel edges with no grey or coloured
  fringes. Toolbar labels use the same 11 px size as other UI text.
- On screens below 700 px wide, shell text stays at the font's 11 px size, so
  it keeps the same hard pixel edges as the desktop layout. The browser address
  bar uses 22 px, twice the grid size. Touch targets keep their size through padding.
- Notepad text uses Windoes Mono, an original fixed-pitch pixel font drawn for
  Windoes at 11 px. Every character has the same 7 px advance and hard
  1-pixel edges with no grey or coloured fringes.
- Window and dialog captions use Windows 98 gradients, compact title bars,
  pixel-drawn controls and raised or pressed edges. Maximized windows have no frame.
- Shell scrollbars use Windows 98-style arrow buttons, checkerboard tracks and
  raised thumbs. Notepad shows both scrollbars and keeps long lines unwrapped.
- Application menu bars use Windows 98 hover and open frames. Dropdown and
  context rows are shorter, disabled labels are embossed, and submenu arrows
  align at the right edge.
- The taskbar uses Windows 98 active and inactive button states and a shared
  height, so maximized windows meet its top edge on desktop and touch layouts.
- The Start menu and its submenus sit exactly on the taskbar in the desktop and
  touch layouts; the taskbar height is stated once, in CSS.
- Error, warning and information boxes show Windoes' own 32x32 pixel icons in
  the Windows 98 style, fit their width to the text up to 480 px, and centre
  short text on the icon. The Run dialog's OK, Cancel and Browse sit at the right.
- The Start menu uses Windows 98 sizes and timing: 32 px icons in 36 px root
  rows, 20 px submenu rows, a navy-to-blue banner and drawn arrows. Submenus open
  after a 400 ms hover or at once on click, and crossing another item keeps them.
- The blue screen is a centred 80-column text page like Windows 9x: a
  highlighted title and a centred footer prompt, grey body text with a white
  prompt, and monospace rows 16 px high.
- Shut Down darkens the whole screen with the Windows 98 black checkerboard
  until the dialog closes. The focused option shows a dotted box around its
  label instead of the browser focus ring.
- The boot splash is the Windows 98 startup screen: the image fills the screen
  with square corners and a thin colour band scrolls along the bottom, standing
  still with reduced motion. The progress bar and status text are gone; the
  splash still stays until the shell assets have loaded.
- The error box, Run, the file chooser, its overwrite prompt and Shut Down draw
  their overlay, caption, close button, focus trap and default button with one
  `Dialog` component (`windoes/shell/Dialog.jsx`). Shut Down and the "safe to
  turn off" screen live in `windoes/shell/ShutDown.jsx`, not the Start menu.
  Nothing on screen changes.
- Random crashes use Windows 98 wording and more messages, without consecutive
  repeats. Blue screens wait 10–40 minutes and error boxes 5–25 minutes; closing
  either starts a new quiet interval for both.

### Added

- Arrange Icons on the desktop menu is a Windows 98 submenu: by Name sorts the
  icons by label, by Type puts system icons first and then programs, and by
  Size, by Date and Auto Arrange are greyed. Line Up Icons snaps each icon to
  the nearest free grid cell. All of them survive a reload.
- Every window menu bar opens a Windows 98 dropdown: My Computer and folders,
  Recycle Bin, Notepad, Internet Explorer and app windows. Close, Back,
  Forward, Up One Level, Refresh, Stop, Home Page, the IE favorites, Notepad's
  file commands and Select All, and About work; the rest show as disabled,
  embossed items. Hovering another bar item switches menus, Left and Right
  move along the bar, and Escape or an outside click closes the menu.
- Taskbar buttons have a window menu with Restore, Minimize, Maximize and Close.
  Open it with right-click, the menu key or Shift+F10, even when an app page fails.
- Desktop icons can be dragged with a mouse or by touch. A drag does not open
  the app, and positions survive a reload.

- Winamp skin tooling, ahead of the classic 2.x reskin. Pixel art lives as
  plain-text grids in `winamp-player/skin-src/`, and
  `scripts/build-winamp-skin.mjs` turns them into PNG sprite sheets and sprite
  CSS in `winamp-player/skin/` with no image library. The first art is three
  fonts drawn for Windoes: a 5x6 text font, 9x13 time digits and a
  proportional playlist font. A diff harness (`npm run test:winamp-skin-diff`)
  reports Winamp's geometry, missing skin frames and differing pixels against a
  reference screenshot fetched at run time. Winamp looks unchanged for now.

- VirtualBoks now reports a guest image it cannot fetch instead of hanging.
  v86 treats every failed download as retryable and backs off forever without
  surfacing anything, so a blocked or missing image left the window stuck on
  "Starting...". The manager now probes the image URL itself before starting
  the emulator and names the likely cause (unreachable host, a missing
  `Access-Control-Allow-Origin` header, or an HTTP error), and a watchdog
  catches a download that stalls part-way through. A start that never reaches a
  running guest is also torn down properly: the machine returns to powered off
  with **Start** and **Remove** usable again, and is flagged in the machine
  list rather than appearing to still be running.

- **VirtualBoks**, a virtual machine manager that boots a real guest operating
  system inside the desktop. It wraps the [v86](https://github.com/copy/v86)
  x86 emulator: an emulated PC runs in the application iframe, executing an
  actual kernel on an emulated CPU rather than replaying a recording. The
  manager lists machines VirtualBox-style with a details pane (memory, attached
  media, guest), and **New**/**Settings**/**Remove** manage machines that
  persist in local storage. **Start**, **Power Off**, **Reset**,
  **Ctrl+Alt+Del** and **Screenshot** drive a running guest, whose output shows
  in a console pane with **Display** (VGA) and **Serial** tabs and a download
  progress bar in the status bar. Built-in machines cover Linux 2.6, Buildroot
  6.8, Tiny Core 11 and FreeDOS; guest images are fetched from the host the v86
  project documents, or a disk image can be attached from your own computer.
  A built-in **Self-Test** machine boots a boot sector assembled in the page, so
  the emulator can be exercised with no download at all. Launches from the
  desktop icon, **Programs > VirtualBoks**, or `virtualboks` in the Run dialog.
  Covered by `tests/test-virtualboks-launch.js` and the application's own suite,
  which boots a guest and asserts it reaches the emulated screen.
- `scripts/fetch-vm-assets.mjs` (run from `postinstall`, or `npm run assets:vm`)
  stages the v86 emulator core from npm and its SeaBIOS/VGABIOS firmware from
  upstream into `windoes/public/applications/virtualboks/vendor/`, which is
  git-ignored. The firmware is pinned by SHA-256. A failure here never breaks
  `npm ci`: VirtualBoks explains how to retry instead of booting.
- HTML file support: files ending in `.html`/`.htm` are treated as web pages
  and open in Internet Explorer, which renders VirtualFS documents in its
  content frame (local documents render sandboxed without `allow-same-origin`).
  The address bar shows the Windows-style path (`C:\My Documents\page.html`),
  which can also be typed directly, and Back/Forward/Refresh work across local
  pages. In the explorer, HTML files get an IE document icon, and their context
  menu — right-click on desktop, long-press on touch devices — offers **Open**
  (Internet Explorer) plus **Open With > Notepad** to view and edit the source.
  Notepad's Open/Save dialogs now accept `.html`/`.htm` alongside `.txt`, and a
  sample `Welcome.html` is seeded into `My Documents` on first boot. Covered by
  `tests/test-html-file-open.js`.
- The file chooser now warns before overwriting in Save mode. When the chosen
  name (or a typed name) matches an existing file, a confirmation dialog appears
  explaining that the file will be replaced, with **Cancel** (return to the
  chooser without resolving) and **Replace** (proceed with the overwrite)
  buttons. Covered by `tests/test-file-chooser-overwrite.js`.
- A shared file chooser dialog (`windoes/shell/FileChooserDialog.jsx`) used for
  opening and saving files. It browses the VirtualFS, lists folders and files
  (filtered by type), lets you navigate into folders and back up a level, type a
  file name at the chosen location, and — in Save mode — create new folders. It
  is driven imperatively via `WindoesApp.fileChooser.open(options)`, which
  resolves to the chosen absolute path (or `null` on cancel). Notepad now uses it
  for Save / Save As and gains an "Open..." menu entry (Ctrl+O); Paint routes its
  Open and Save As through the same dialog via the iframe message bridge (falling
  back to its built-in prompt only when run standalone).
- Access rights for the virtual filesystem: files and directories can be flagged
  as protected "system" entries that cannot be deleted or renamed. `VirtualFS`
  gains a `{ system }` option on `mkdir`/`writeFile`, `setSystem`/`isSystem`
  helpers, a `system` field on `stat`/`readdir` results, and a new
  `PermissionDeniedError` thrown by `rm` (including recursive deletes whose
  subtree contains a protected child) and `rename`. The shipped `/C:`,
  `/C:/My Documents`, and `Hello.txt` paths are now protected on first boot, and
  the explorer context menu disables Rename/Delete for protected items.

### Changed

- Winamp's title-bar buttons work inside Windoes. The shell's drag area no
  longer covers them: options, minimize, shade and close each show their
  pressed frame, minimize sends Winamp to the taskbar, close closes it, and the
  rest of the title bar still drags the window. The shell accepts Winamp's
  minimize and close requests only from the Winamp frame.
- The Winamp main window is our own pixel art at the classic 2.x layout:
  275x116, with every button, slider, indicator and text field at its reference
  size and position, and every state drawn (pressed buttons, lit and unlit
  LEDs, active and inactive title bar, 28 volume and balance levels). Text uses
  the 5x6 font and 9x13 digits; the title scrolls when it does not fit, a click
  on the time switches to remaining time, and the visualizer draws 19 bars with
  peak dots or an oscilloscope. Range inputs stay native for keyboard use.
- The Winamp equalizer is our own pixel art at the classic 2.x layout: 275x116,
  with the title bar (active and inactive), shade and close, ON and AUTO with
  LEDs, PRESETS, the curve graph and the preamp and ten band sliders at their
  reference size and position, and every state drawn (pressed buttons, 28
  slider levels from green to red). The graph draws a smooth curve through the
  bands, coloured by height, over the preamp line. The band labels now match
  the filters (60 Hz to 16 kHz). ON now really switches the equalizer off and
  on during playback, the band values apply from the first play, arrow keys on
  a focused slider no longer also change the volume or seek, and the close
  button hides the equalizer as the EQ toggle does.
- The Winamp playlist is our own pixel art at the classic 2.x layout: 275x116,
  with a 20 px title bar (active and inactive), side frames, a scroll handle
  (normal and pressed), and the bottom bar with ADD, REM, SEL, MISC and LIST
  OPTS (each with a pressed frame), the running time, a six-button mini
  transport and a resize grip. Rows use the playlist pixel font at a 13 px
  pitch: green, white for the current track, blue behind the selected row.
  The list is a keyboard listbox (arrows, Home and End select, Enter plays,
  Delete removes), and the close button turns the playlist off. The shell
  window now shows the player's last pixel row, which it used to cut off.
- CI now gates pull requests and deploys. The test workflow runs on pull
  requests to `main` as well as branch pushes, and runs `npm run lint`,
  `npm run typecheck`, `npx prettier --check .` and `npm run test:all`, in that
  order. The GitHub Pages deploy calls the same workflow and deploys only after
  it passes on that commit. The tool-owned Limen loaders under `.omp/` and
  `.pi/` are excluded from Prettier.
- Code-quality Phase 4 (item 10): decomposed the 629-line `StartMenu.jsx` into a
  data-driven menu model (`windoes/shell/start-menu-config.js`) plus small
  presentational components (`windoes/shell/MenuItems.jsx` — `MenuItem`,
  `Submenu`). The cascading submenus and their items now render by mapping over
  config, and the family of near-duplicate `onXEnter`/`onXLeave` hover handlers
  collapses into a single rule derived from each panel's `chain` of ancestor
  submenus. DOM ids, classes, ARIA attributes, and hover/leave behaviour are
  unchanged; added `tests/node/start-menu-config.test.js` to lock the model's
  structural invariants.
- Code-quality Phase 3 (item 8): the Internet Explorer and generic app windows
  now render their title, status-bar text, and task-button label reactively from
  new `browser`/`app` reducer state (`BROWSER_SET_PAGE`/`BROWSER_SET_STATUS`,
  `APP_SET_PAGE`/`APP_SET_STATUS`), removing the imperative `textContent`
  writes in `ie-window.jsx` and `app-windows.jsx`.
- Code-quality Phase 3 (item 8): the window maximize-button glyph (`□`/`⧉`) is
  now rendered reactively from the reducer's `maximized` flag in the React
  titlebar, removing the imperative `updateMaxBtn` DOM writer. The button also
  exposes `aria-label="Restore"` while maximized.
- Code-quality Phase 3: migrated Start-menu and submenu open state into the
  canonical `menus` reducer slice (`START_MENU_TOGGLE`/`START_MENU_CLOSE`/
  `MENU_SUBMENUS_KEEP`), removing the `startMenuOpen` prop-drilling, the
  `submenuOpen` local component state, and the entire `WindoesApp.startMenu.*`
  imperative bridge (consumed by the taskbar, Run dialog, and launch helpers).
- Code-quality Phase 3: unified the paint/explorer/notepad VirtualFS-init
  guards behind a single tested single-flight memoizer (`windoes/once.mjs`),
  removing three module-level `let` flags (`paintFsInitPromise`,
  `fsInitialized`, `fsReady`) and fixing a latent concurrent-init race in the
  explorer's `initFS`.
- Code-quality Phase 3: migrated Notepad's current-document path off the
  `textarea.dataset.filePath` DOM-as-state into a `notepad.currentFilePath`
  reducer field (`NOTEPAD_SET_FILE_PATH`). The titlebar now renders from state
  via a `NotepadTitleText` component instead of `#notepadTitle.textContent`
  mutations, and the window menubar `aria-label` no longer breaks when a window
  uses a reactive (non-string) title.
- Code-quality Phase 3: migrated Internet Explorer history off module-level
  `historyStack`/`historyIndex` variables into a canonical `browser` reducer
  slice (`BROWSER_NAVIGATE`/`BROWSER_BACK`/`BROWSER_FORWARD`/
  `BROWSER_HISTORY_RESET`), with unit tests. `ie-window.jsx` now reads/writes
  history through `WindoesApp.state`, the first imperative subsystem retired
  per the migration roadmap.
- Code-quality Phase 2: brought the embedded apps under ESLint (removed the
  `windoes/public/applications/**` ignore) and cleared the dead code it
  surfaced (`game.js` unused effect/touch state, an unused test binding).
- Code-quality Phase 2: enabled TypeScript `strict` mode for the checked
  modules, adding `@types/react`/`@types/react-dom` and tightening
  `virtual-fs.ts`, `listener-set.mjs`, and `app-state.ts` to satisfy it.
- Code-quality Phase 2: replaced the loose reducer action `@typedef` with a
  discriminated `WindoesAction` union plus explicit `State` typedefs in
  `app-state-reducer.mjs`, and removed the `as never` dispatch cast in
  `app-state.ts`.
- Code-quality Phase 1: promoted `no-unused-vars`, `react/jsx-key`, and
  `no-implicit-globals` ESLint rules from `warn` to `error`, and added
  `eslint-plugin-react-hooks` (`rules-of-hooks: error`, `exhaustive-deps: warn`).
- Code-quality Phase 1: extracted magic constants (boot delay, IE loading
  timeout, taskbar-label truncation budgets, default Notepad save path) into
  `windoes/constants.js`.
- Phase 6 H5: split `windoes/styles.css` into feature partials under `windoes/styles/*.css`.
- Phase 6 H1: added TypeScript bootstrap (`tsconfig.json`) and migrated core modules to `.ts`:
  - `windoes/app-state.ts`
  - `windoes/virtual-fs.ts`
- Phase 6 G4: adopted npm workspaces for embedded apps and removed per-app install workflow.
- Added root `typecheck` script and included typecheck in `npm run test:all`.

### Fixed

- Winamp keeps the equalizer preamp when the volume changes. The volume slider
  and the volume keys set the output gain to the volume alone, so a preamp
  boost or cut was lost until the preamp moved again. One function now computes
  the gain from the volume, the preamp and EQ ON, and every control calls it.

### Added

- `CONTRIBUTING.md`
- `docs/architecture.md`
- `docs/adr-react-shell-state-contract.md` (the state contract referenced by the README)
