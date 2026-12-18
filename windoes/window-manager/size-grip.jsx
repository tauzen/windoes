// The Windows 98 size grip: a 12x12 square in the bottom-right corner of a
// resizable window's status bar. Each pixel on a diagonal x + y = d has one
// colour: three lines of highlight with two lines of shadow below each, light
// from top-left.
const GRIP_SIZE = 12;
const HILIGHT_DIAGONALS = [11, 15, 19];
const SHADOW_DIAGONALS = [12, 13, 16, 17, 20, 21];

function diagonalPath(diagonals) {
  let d = '';
  for (let y = 0; y < GRIP_SIZE; y++) {
    for (let x = 0; x < GRIP_SIZE; x++) {
      if (diagonals.includes(x + y)) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

const HILIGHT_PATH = diagonalPath(HILIGHT_DIAGONALS);
const SHADOW_PATH = diagonalPath(SHADOW_DIAGONALS);

export function SizeGrip() {
  return (
    <svg
      className="size-grip"
      width={GRIP_SIZE}
      height={GRIP_SIZE}
      viewBox={`0 0 ${GRIP_SIZE} ${GRIP_SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden={true}
    >
      <path className="size-grip-hilight" d={HILIGHT_PATH} />
      <path className="size-grip-shadow" d={SHADOW_PATH} />
    </svg>
  );
}

// A window without a status bar draws no grip; its frame's bottom-right
// corner is an invisible handle that resizes it the same way.
export function FrameResizeCorner() {
  return <div className="frame-resize-corner" aria-hidden={true} />;
}

// Dragging a resize handle sets the window's width and height. The pointer is
// captured, so iframes under the pointer do not take the move events, and
// the window's CSS min-width and min-height still bound the size.
export function makeResizable(gripEl, windowEl, onStart) {
  let start = null;

  function pointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    gripEl.setPointerCapture(e.pointerId);
    start = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: windowEl.offsetWidth,
      height: windowEl.offsetHeight,
    };
    onStart();
  }

  function pointerMove(e) {
    if (!start || e.pointerId !== start.pointerId) return;
    windowEl.style.width = `${start.width + e.clientX - start.x}px`;
    windowEl.style.height = `${start.height + e.clientY - start.y}px`;
  }

  function pointerUp(e) {
    if (!start || e.pointerId !== start.pointerId) return;
    start = null;
  }

  gripEl.addEventListener('pointerdown', pointerDown);
  gripEl.addEventListener('pointermove', pointerMove);
  gripEl.addEventListener('pointerup', pointerUp);
  gripEl.addEventListener('pointercancel', pointerUp);
  return () => {
    gripEl.removeEventListener('pointerdown', pointerDown);
    gripEl.removeEventListener('pointermove', pointerMove);
    gripEl.removeEventListener('pointerup', pointerUp);
    gripEl.removeEventListener('pointercancel', pointerUp);
  };
}
