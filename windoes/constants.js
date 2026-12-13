// Shared numeric constants pulled out of various modules so the magic numbers
// live in one place.

// Minimum visible portion of a window when dragged near a viewport edge.
export const DRAG_MIN_VISIBLE_PX = 60;

// Base z-index for stacked windows; live z-index is BASE + stack position.
export const WINDOW_Z_BASE = 10;

// Target memory amount used by the BIOS POST animation, in KB (256 MB).
export const BOOT_MEMORY_TARGET_KB = 262144;

// Delay before the boot sequence starts after the React shell mounts, in ms.
// Gives the initial paint a beat before the BIOS animation kicks in.
export const BOOT_SEQUENCE_DELAY_MS = 300;

// Shortest time the boot splash stays on screen, in ms. Boot ends when this has
// passed and the asset preload has settled, whichever comes last, so a warm
// cache still shows the splash and its colour band for a moment.
export const BOOT_SPLASH_MIN_MS = 2000;

// How long the shell busy cursor shows after Refresh, an app launch or an
// Internet Explorer navigation before it clears automatically, in ms.
export const BUSY_CURSOR_MS = 2000;

// Default path proposed in the Notepad "Save As" flow (and the reducer's
// initial save-dialog state). Lives in the sandboxed VirtualFS.
export const DEFAULT_NOTEPAD_SAVE_PATH = '/C:/My Documents/Untitled.txt';

// Taskbar button labels are truncated so they fit the button chrome. When a
// title exceeds the MAX length it is cut to the TRUNCATE length and suffixed
// with an ellipsis. App windows and IE use slightly different budgets.
export const APP_TASK_LABEL_MAX_LEN = 22;
export const APP_TASK_LABEL_TRUNCATE_LEN = 20;
export const IE_TASK_LABEL_MAX_LEN = 30;
export const IE_TASK_LABEL_TRUNCATE_LEN = 28;
