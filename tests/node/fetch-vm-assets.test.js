const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const GOOD = Buffer.from('pinned firmware bytes');
const FILE = { name: 'seabios.bin', sha256: createHash('sha256').update(GOOD).digest('hex') };
const URL =
  'https://raw.githubusercontent.com/copy/v86/b8a39b11dd2076870699e6cac053556271b9bfab/bios/seabios.bin';

/** Answers each fetch with the next entry: a Response, or an Error to throw. */
function stubFetch(answers) {
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    const answer = answers[calls.length - 1];
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { fetch, calls };
}

const busy = () => new Response('', { status: 503, statusText: 'Backend.max_conn reached' });
const good = () => new Response(GOOD);

async function stage(t, answers, files = [FILE]) {
  const { downloadFirmware } = await import('../../scripts/fetch-vm-assets.mjs');
  const vendorDir = await mkdtemp(path.join(os.tmpdir(), 'windoes-firmware-'));
  t.after(() => rm(vendorDir, { recursive: true, force: true }));
  t.mock.method(console, 'log', () => {});
  t.mock.method(console, 'warn', () => {});
  const { fetch, calls } = stubFetch(answers);
  const waits = [];
  const sleep = async (ms) => {
    waits.push(ms);
  };
  const run = downloadFirmware({ vendorDir, files, fetch, sleep });
  return { run, calls, waits, vendorDir };
}

test('two busy answers then a good file stage the file after growing waits', async (t) => {
  const { run, calls, waits, vendorDir } = await stage(t, [busy(), busy(), good()]);
  await run;
  assert.deepEqual(calls, [URL, URL, URL]);
  assert.deepEqual(waits, [1000, 2000]);
  assert.deepEqual(await readFile(path.join(vendorDir, FILE.name)), GOOD);
});

test('a network error is retried like a busy answer', async (t) => {
  const { run, calls } = await stage(t, [new TypeError('fetch failed'), good()]);
  await run;
  assert.equal(calls.length, 2);
});

test('a 404 fails at once without retry', async (t) => {
  const missing = new Response('', { status: 404, statusText: 'Not Found' });
  const { run, calls, waits } = await stage(t, [missing, good()]);
  await assert.rejects(run, { message: `${URL} responded 404 Not Found` });
  assert.equal(calls.length, 1);
  assert.deepEqual(waits, []);
});

test('a server that stays busy fails after the last retry with its answer', async (t) => {
  const { run, calls, waits } = await stage(t, [busy(), busy(), busy(), busy(), good()]);
  await assert.rejects(run, { message: `${URL} responded 503 Backend.max_conn reached` });
  assert.equal(calls.length, 4);
  assert.deepEqual(waits, [1000, 2000, 4000]);
});

test('a checksum mismatch fails at once with the pinned-checksum message', async (t) => {
  const wrong = new Response(Buffer.from('rebuilt upstream'));
  const { run, calls } = await stage(t, [wrong, good()]);
  await assert.rejects(run, (error) => {
    assert.match(error.message, /^seabios\.bin does not match its pinned checksum\.\n/);
    assert.match(error.message, new RegExp(`expected ${FILE.sha256}`));
    assert.match(
      error.message,
      /Review the upstream change before updating the pin in scripts\/fetch-vm-assets\.mjs\./
    );
    return true;
  });
  assert.equal(calls.length, 1);
});
