import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => readFileSync(resolve(root, path), 'utf8');

const index = read('index.html');
const css = read('assets/css/portal.css');
const utils = read('assets/js/core/utils.js');
const storage = read('assets/js/core/storage.js');
const app = read('assets/js/portal.js');

test('HTML loads the separated assets in dependency order', () => {
  assert.match(index, /assets\/css\/portal\.css/);
  assert.match(index, /assets\/js\/core\/utils\.js/);
  assert.match(index, /assets\/js\/core\/storage\.js/);
  assert.match(index, /assets\/js\/portal\.js/);
  assert.ok(index.indexOf('assets/js/core/utils.js') < index.indexOf('assets/js/core/storage.js'));
  assert.ok(index.indexOf('assets/js/core/storage.js') < index.indexOf('assets/js/portal.js'));
  assert.doesNotMatch(index, /<style\b/i);
  assert.doesNotMatch(index, /<script\s*>/i);
});

test('all linked source files exist', () => {
  for (const path of [
    'assets/css/portal.css',
    'assets/js/core/utils.js',
    'assets/js/core/storage.js',
    'assets/js/portal.js',
    'docs/ARCHITECTURE.md',
    'README.md'
  ]) {
    assert.ok(existsSync(resolve(root, path)), `Missing file: ${path}`);
  }
});

test('JavaScript files pass the Node syntax parser', () => {
  for (const path of [
    'assets/js/core/utils.js',
    'assets/js/core/storage.js',
    'assets/js/portal.js'
  ]) {
    const result = spawnSync(process.execPath, ['--check', resolve(root, path)], {
      encoding: 'utf8'
    });
    assert.equal(result.status, 0, `${path}\n${result.stderr || result.stdout}`);
  }
});

test('the visual system retains five accents and adds the sky workspace', () => {
  for (const accent of ['orange', 'red', 'mono', 'blue', 'purple']) {
    assert.ok(css.includes(`data-accent="${accent}"`), `Missing accent: ${accent}`);
  }
  assert.ok(css.includes('#eaf4ff'));
  assert.ok(css.includes('data-font-scale="large"'));
  assert.ok(css.includes('data-density="compact"'));
  assert.ok(css.includes('data-motion="reduced"'));
});

test('storage layer validates and normalizes saved data', () => {
  assert.match(storage, /function normalizePortalData\(/);
  assert.match(storage, /function loadData\(/);
  assert.match(storage, /function persist\(/);
  assert.match(storage, /BACKUP_SCHEMA_VERSION/);
  assert.match(storage, /safeRecordArray/);
  assert.match(app, /normalizePortalData\(source\)/);
  assert.match(app, /BACKUP_SCHEMA_VERSION/);
});

test('display preferences are wired to the settings interface', () => {
  for (const id of ['fontScaleSelect', 'densitySelect', 'reduceMotionToggle']) {
    assert.ok(index.includes(`id="${id}"`), `Missing settings control: ${id}`);
    assert.ok(app.includes(`#${id}`), `Missing event handler: ${id}`);
  }
  assert.match(app, /setDisplayPreference\(/);
  assert.match(app, /addEventListener\('storage'/);
});

test('the demo explicitly avoids claiming server-side security', () => {
  assert.match(index, /Авторизация: демонстрационная/);
  assert.match(read('README.md'), /не являются защитой/);
});

test('mobile layout supports safe areas, keyboard resizing and touch-sized controls', () => {
  assert.match(index, /viewport-fit=cover/);
  assert.match(index, /interactive-widget=resizes-content/);
  assert.match(css, /--safe-top:\s*env\(safe-area-inset-top/);
  assert.match(css, /--safe-bottom:\s*env\(safe-area-inset-bottom/);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /grid-template-areas:[\s\S]*"menu title"[\s\S]*"actions actions"/);
  assert.match(css, /min-height: var\(--mobile-target\)/);
  assert.match(css, /overflow-x: clip/);
  assert.match(css, /overscroll-behavior-x: contain/);
  assert.match(css, /height: min\(66dvh, 680px\)/);
});

test('mobile navigation is keyboard accessible and unlocks after rotation', () => {
  assert.match(app, /firstAction\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(app, /event\.key === 'Tab' && drawerIsOpen/);
  assert.match(app, /event\.key === 'Escape' && drawerIsOpen/);
  assert.match(app, /window\.addEventListener\('resize'/);
  assert.match(app, /closeSidebar\(\);/);
});

test('mobile release uses a fresh asset cache version', () => {
  assert.match(index, /portal\.css\?v=20261224-mobile1/);
  assert.match(index, /portal\.js\?v=20261224-mobile1/);
});
