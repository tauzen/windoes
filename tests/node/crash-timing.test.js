const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function simulator(draw = 0, kind) {
  const { default: defaults } = await import('../../windoes/simulator.config.js');
  const config = { ...defaults };
  // Isolate each timer's full range from the other kind of interruption.
  config[kind === 'bsod' ? 'errorTiming' : 'bsodTiming'] = {
    quietMs: 1e12,
    spreadMs: 0,
  };
  const timers = new Map();
  const state = { boot: { done: true }, bsod: { active: false } };
  const shown = { bsod: [], errors: [] };
  let now = 0;
  let id = 0;
  let listener;
  let dialogOpen = false;
  const app = {
    config,
    state: {
      get: () => state,
      dispatch: ({ message }) => {
        state.bsod.active = true;
        shown.bsod.push(message);
        listener();
      },
      subscribe: (fn) => {
        listener = fn;
      },
    },
    sound: { playBeep() {} },
    errorDialog: {
      isOpen: () => dialogOpen,
      show: (error) => {
        shown.errors.push(error);
        dialogOpen = true;
      },
    },
  };
  const source = fs
    .readFileSync(require.resolve('../../windoes/bsod.js'), 'utf8')
    .replace("import WindoesApp from './app-state.js';", '')
    .replaceAll('import.meta.hot', 'false');
  vm.runInNewContext(source, {
    WindoesApp: app,
    Math: { random: () => draw, floor: Math.floor },
    window: {
      setTimeout: (callback, delay) => {
        timers.set(++id, { callback, at: now + delay });
        return id;
      },
      clearTimeout: (timer) => timers.delete(timer),
    },
  });
  return {
    app,
    config,
    shown,
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        now = next[1].at;
        timers.delete(next[0]);
        next[1].callback();
      }
      now = end;
    },
    dismissBsod() {
      state.bsod.active = false;
      listener();
    },
    dismissError() {
      dialogOpen = false;
      app.bsod.scheduleRandomBSOD();
      app.bsod.scheduleRandomError();
    },
  };
}

for (const [kind, timingKey, schedule, dismiss] of [
  ['bsod', 'bsodTiming', 'scheduleRandomBSOD', 'dismissBsod'],
  ['errors', 'errorTiming', 'scheduleRandomError', 'dismissError'],
]) {
  test(`${kind}: boot and dismissal quiet times span the configured random range`, async () => {
    for (const draw of [0, 0.25, 0.5, 0.999999]) {
      const sim = await simulator(draw, kind);
      const { quietMs, spreadMs } = sim.config[timingKey];
      const delay = quietMs + draw * spreadMs;
      sim.app.bsod[schedule]();
      sim.advance(quietMs - 1);
      assert.equal(sim.shown[kind].length, 0, 'boot quiet period');
      sim.advance(delay - quietMs);
      assert.equal(sim.shown[kind].length, 0, 'not before the sampled deadline');
      sim.advance(1);
      assert.equal(sim.shown[kind].length, 1, 'fires at sampled deadline');
      // Leave the message open past the next deadline, then dismiss it.
      sim.advance(delay + 1000);
      sim[dismiss]();
      sim.advance(delay - 1);
      assert.equal(sim.shown[kind].length, 1, 'full quiet period after dismissal');
      sim.advance(1);
      assert.equal(sim.shown[kind].length, 2);
      console.log(`${kind} draw=${draw}: ${delay} ms after boot and dismissal`);
    }
  });

  test(`${kind}: even a constant random source cannot repeat adjacent messages`, async () => {
    for (const draw of [0, 0.5, 0.999999]) {
      const sim = await simulator(draw, kind);
      sim.app.bsod[schedule]();
      const { quietMs, spreadMs } = sim.config[timingKey];
      for (let i = 0; i < 20; i++) {
        sim.advance(quietMs + draw * spreadMs);
        assert.equal(sim.shown[kind].length, i + 1);
        if (i) assert.notEqual(sim.shown[kind][i], sim.shown[kind][i - 1]);
        sim[dismiss]();
      }
    }
  });
}
