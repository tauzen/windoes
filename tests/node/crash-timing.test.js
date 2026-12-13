// The random blue screen and random message box start themselves when the
// store reports boot finished, and wait a random quiet interval. Closing a random crash starts a new full interval for both
// timers; closing any other message box leaves both deadlines alone. The
// timers run against the real shell store with a fake clock and a fixed
// random source.
const test = require('node:test');
const assert = require('node:assert/strict');

const RUN_ERROR = { type: 'MESSAGE_BOX_SHOW', title: 'Run', text: 'Not found.', icon: 'error' };
const NEVER = { quietMs: 1e12, spreadMs: 0 };

async function simulator(t, draw, timing = {}) {
  const [{ default: defaults }, { createStore }, { createCrashTimers }] = await Promise.all([
    import('../../windoes/simulator.config.js'),
    import('../../windoes/store.mjs'),
    import('../../windoes/crash-timers.mjs'),
  ]);
  // A fake clock that runs each due timer at its own deadline, so a timer set
  // inside a callback counts from that callback, not from the end of the step.
  // (node:test's mock timers count from the end of the tick.)
  const pending = new Map();
  let now = 0;
  let lastId = 0;
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    pending.set(++lastId, { callback, at: now + delay });
    return lastId;
  });
  t.mock.method(globalThis, 'clearTimeout', (id) => pending.delete(id));
  let current = draw;
  t.mock.method(Math, 'random', () => current);
  const config = { ...defaults, ...timing };
  const store = createStore();
  const shown = { bsod: [], errors: [] };
  store.subscribe(() => {
    const { bsod, messageBox } = store.get();
    if (bsod.active && shown.bsod.at(-1) !== bsod) shown.bsod.push(bsod);
    if (messageBox.open && messageBox.random && shown.errors.at(-1) !== messageBox) {
      shown.errors.push(messageBox);
    }
  });
  const timers = createCrashTimers({ store, config, beep() {} });
  t.after(timers.stop);
  return {
    config,
    shown,
    dispatch: store.dispatch,
    boot: () => store.dispatch({ type: 'BOOT_FINISH' }),
    setDraw(value) {
      current = value;
    },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const [id, next] = [...pending].sort((a, b) => a[1].at - b[1].at)[0] ?? [];
        if (!next || next.at > end) break;
        now = next.at;
        pending.delete(id);
        next.callback();
      }
      now = end;
    },
  };
}

const kinds = [
  {
    kind: 'bsod',
    timingKey: 'bsodTiming',
    isolate: { errorTiming: NEVER },
    dismiss: { type: 'BSOD_DISMISS' },
  },
  {
    kind: 'errors',
    timingKey: 'errorTiming',
    isolate: { bsodTiming: NEVER },
    dismiss: { type: 'MESSAGE_BOX_DISMISS' },
  },
];

for (const { kind, timingKey, isolate, dismiss } of kinds) {
  for (const draw of [0, 0.25, 0.5, 0.999999]) {
    test(`${kind} draw=${draw}: boot and dismissal quiet times span the random range`, async (t) => {
      const sim = await simulator(t, draw, isolate);
      const { quietMs, spreadMs } = sim.config[timingKey];
      const delay = quietMs + draw * spreadMs;
      sim.advance(3 * delay);
      assert.equal(sim.shown[kind].length, 0, 'nothing before boot finishes');
      sim.boot();
      sim.advance(quietMs - 1);
      assert.equal(sim.shown[kind].length, 0, 'boot quiet period');
      sim.advance(delay - quietMs);
      assert.equal(sim.shown[kind].length, 0, 'not before the sampled deadline');
      sim.advance(1);
      assert.equal(sim.shown[kind].length, 1, 'fires at sampled deadline');
      // Leave the crash up past the next deadline, then dismiss it.
      sim.advance(delay + 1000);
      sim.dispatch(dismiss);
      sim.advance(delay - 1);
      assert.equal(sim.shown[kind].length, 1, 'full quiet period after dismissal');
      sim.advance(1);
      assert.equal(sim.shown[kind].length, 2);
    });

    test(`${kind} draw=${draw}: closing a Run error leaves the deadline alone`, async (t) => {
      const sim = await simulator(t, draw, isolate);
      const { quietMs, spreadMs } = sim.config[timingKey];
      const delay = quietMs + draw * spreadMs;
      sim.boot();
      sim.advance(quietMs / 2);
      sim.dispatch(RUN_ERROR);
      sim.advance(1000);
      sim.dispatch({ type: 'MESSAGE_BOX_DISMISS' });
      sim.advance(delay - quietMs / 2 - 1001);
      assert.equal(sim.shown[kind].length, 0, 'not before the boot deadline');
      sim.advance(1);
      assert.equal(sim.shown[kind].length, 1, 'fires at the boot deadline');
    });
  }

  test(`${kind}: even a constant random source cannot repeat adjacent messages`, async (t) => {
    for (const draw of [0, 0.5, 0.999999]) {
      await t.test(`draw=${draw}`, async (t) => {
        const sim = await simulator(t, draw, isolate);
        sim.boot();
        const { quietMs, spreadMs } = sim.config[timingKey];
        for (let i = 0; i < 20; i++) {
          sim.advance(quietMs + draw * spreadMs);
          assert.equal(sim.shown[kind].length, i + 1);
          // A blue screen shows its body; a message box its text.
          const message = (shown) => shown.body ?? shown.text;
          if (i) assert.notEqual(message(sim.shown[kind][i]), message(sim.shown[kind][i - 1]));
          sim.dispatch(dismiss);
        }
      });
    }
  });
}

// Both timers start at boot and the error box comes up first. Closing it must
// push the blue screen a full interval out; the next error box waits longer,
// so it cannot block the blue screen.
test('closing a random error box starts a full blue screen interval', async (t) => {
  const bsodTiming = { quietMs: 2500, spreadMs: 0 };
  const errorTiming = { quietMs: 2000, spreadMs: 2000 };
  const sim = await simulator(t, 0, { bsodTiming, errorTiming });
  sim.boot(); // The blue screen is due at 2500.
  sim.advance(2000);
  assert.equal(sim.shown.errors.length, 1, 'the random error box is up at 2000');
  sim.advance(100);
  sim.setDraw(0.5); // The next error box waits 3000.
  sim.dispatch({ type: 'MESSAGE_BOX_DISMISS' }); // At 2100.
  sim.advance(bsodTiming.quietMs - 1);
  assert.equal(sim.shown.bsod.length, 0, 'no blue screen at the old 2500 deadline');
  sim.advance(1);
  assert.equal(sim.shown.bsod.length, 1, 'blue screen a full interval after the close');
});
