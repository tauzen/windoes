// Tells the Windoes shell that the user is busy in this app, so the shell's
// screensaver keeps waiting.
//
// The shell frames every app in an opaque-origin sandbox, so it cannot listen
// to input inside the app. A framed app therefore posts `windoes-activity` to
// the shell on each mouse move, click, wheel turn, touch or key. The message
// carries nothing else. The shell accepts it, like every app message, only
// from the frame of an app it loaded (`appFrameOfMessage` in
// `app-windows.jsx`); Internet Explorer's frame is not one.
// An app opened on its own (top level, as the app suites do) sends nothing.
(function () {
  if (window.self === window.top) return;
  function onInput() {
    // An opaque-origin document still has the shell's URL, so this targets the
    // shell's origin and the message never goes to another embedder.
    window.parent.postMessage({ type: 'windoes-activity' }, window.location.origin);
  }
  ['mousemove', 'mousedown', 'wheel', 'touchstart', 'keydown'].forEach(function (type) {
    window.addEventListener(type, onInput, { capture: true, passive: true });
  });
})();
