const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..', '..');
const testsDir = path.resolve(repoRoot, 'tests');

const integrationScripts = [
  'test-window-manager.js',
  'test-taskbar-menu.js',
  'test-popup-menus.js',
  'test-window-menus.js',
  'test-start-menu.js',
  'test-touch-layout-text.js',
  'test-shutdown-dialog.js',
  'test-message-box-text.js',
  'test-bsod.js',
  'test-duplicate-windows.js',
  'test-virtualboks-launch.js',
  'test-icons.js',
  'test-app-table.js',
  'test-production-build.js',
  'test-desktop-drag.js',
  'test-desktop-arrange.js',
  'test-busy-cursor.js',
  'test-desktop-responsive.js',
  'test-boot-preload.js',
  'test-boot-splash.js',
  'test-notepad-save.js',
  'test-notepad-file-menu.js',
  'test-notepad-open-fresh.js',
  'test-notepad-font.js',
  'test-file-chooser-overwrite.js',
  'test-html-file-open.js',
  'test-paint-app.js',
  'test-app-sandbox.js',
  'test-winamp-title-bar.js',
  'test-virtual-fs.js',
  'test-axe-accessibility.js',
];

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
