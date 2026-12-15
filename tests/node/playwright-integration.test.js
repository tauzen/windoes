const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..', '..');
const testsDir = path.resolve(repoRoot, 'tests');

// Every `tests/test-*.js` script is a browser test. Reading the folder instead
// of keeping a list means two branches that each add a test cannot conflict.
const integrationScripts = fs
  .readdirSync(testsDir)
  .filter((name) => /^test-.*\.js$/.test(name))
  .sort();

for (const script of integrationScripts) {
  test(`Playwright integration: ${script}`, { timeout: 180_000 }, () => {
    const fullPath = path.join(testsDir, script);
    const result = spawnSync(process.execPath, [fullPath], {
      cwd: repoRoot,
      stdio: 'inherit',
      env: process.env,
    });

    assert.equal(result.status, 0, `${script} failed with exit code ${result.status ?? -1}`);
  });
}
