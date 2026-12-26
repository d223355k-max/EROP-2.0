import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => readFileSync(resolve(root, path), 'utf8');

const index = read('index.html');
const css = read('assets/css/portal.css');
const utils = read('assets/js/core/utils.js');
const storage = read('assets/js/core/storage.js');
const app = read('assets/js/portal.js');
const mobile = read('mobile.html');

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

test('desktop and mobile markup have unique IDs and satisfy every direct app selector', () => {
  const selectors = [...new Set([...app.matchAll(/\$\(['"]#([A-Za-z][\w-]*)['"]\)/g)].map(match => match[1]))];
  for (const [name, markup] of [['index.html', index], ['mobile.html', mobile]]) {
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    const duplicates = ids.filter((id, position) => ids.indexOf(id) !== position);
    assert.deepEqual([...new Set(duplicates)], [], name + ' has duplicate IDs');
    for (const id of selectors) assert.ok(ids.includes(id), name + ' is missing #' + id);
  }
});

test('all role menu destinations resolve to an existing view panel', () => {
  const menuSource = app.match(/const MENU = \{([\s\S]*?)\n    \};/)?.[1] || '';
  assert.ok(menuSource, 'The role menu definition must be present');
  const destinations = [...new Set([...menuSource.matchAll(/\['([^']+)'/g)].map(match => match[1]))];
  for (const destination of destinations) {
    const view = destination.startsWith('chat-') ? 'common-chat' : destination;
    assert.ok(index.includes('id="view-' + view + '"'), 'Missing view panel for ' + destination);
    assert.ok(mobile.includes('id="view-' + view + '"'), 'Mobile page is missing view panel for ' + destination);
  }
});

test('the role switch button is an accessible non-submit control', () => {
  for (const markup of [index,mobile]) {
    assert.match(markup, /<button id="logoutBtn" type="button"/);
    assert.match(markup, /aria-label="Сменить роль и вернуться к выбору кабинета"/);
  }
});

test('the stylesheet has balanced rule blocks', () => {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
  let depth = 0;
  for (const char of source) {
    if (char === '{') depth += 1;
    if (char === '}') depth -= 1;
    assert.ok(depth >= 0, 'CSS closes a block before opening it');
  }
  assert.equal(depth, 0, 'CSS contains an unclosed rule block');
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

test('the visual system provides six selectable accents including Sky', () => {
  for (const accent of ['orange', 'red', 'mono', 'blue', 'purple', 'sky']) {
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
  assert.match(css, /grid-template-areas:\s*"menu title actions"/);
  assert.match(css, /min-height: var\(--mobile-target\)/);
  assert.match(css, /overflow-x: clip/);
  assert.match(css, /overscroll-behavior-x: contain/);
  assert.match(css, /height: min\(66dvh, 680px\)/);
});

test('mobile navigation is keyboard accessible and unlocks after rotation', () => {
  assert.match(app, /\$\('#sidebarMenu \.nav-link\.active'\)\?\.focus\(\{ preventScroll:true \}\)/);
  assert.match(app, /event\.key === 'Tab' && drawerIsOpen/);
  assert.match(app, /event\.key === 'Escape' && drawerIsOpen/);
  assert.match(app, /window\.addEventListener\('resize'/);
  assert.match(app, /closeSidebar\(\);/);
});

test('mobile release uses shared same-origin assets and a fresh cache version', () => {
  assert.match(index, /portal\.css\?v=20261226-2649-alpha1/);
  assert.match(index, /portal\.js\?v=20261226-2649-alpha1/);
  assert.match(mobile, /portal\.css\?v=20261226-2649-alpha1/);
  assert.match(mobile, /portal\.js\?v=20261226-2649-alpha1/);
  assert.doesNotMatch(mobile, /raw\.githubusercontent\.com/);
});


test('a clean browser starts with the default timetable', () => {
  const appPrelude = app.slice(0, app.indexOf('    const MENU = {'));
  assert.ok(appPrelude.includes('const DEFAULT_DATA'));
  assert.ok(appPrelude.includes('const TIMETABLE'));

  const runStorage = storedValue => {
    const values = new Map();
    if (storedValue !== null) values.set('schoolPortalExpressive.v3', storedValue);
    const sandbox = {
      localStorage: {
        getItem(key) { return values.has(key) ? values.get(key) : null; },
        setItem(key, value) { values.set(key, String(value)); },
        removeItem(key) { values.delete(key); }
      }
    };
    runInNewContext(
      `${utils}\n${appPrelude}\n${storage}\nglobalThis.__loaded = loadData();`,
      sandbox
    );
    return sandbox.__loaded;
  };

  const fresh = runStorage(null);
  assert.equal(Array.isArray(fresh.timetable), true);
  assert.equal(fresh.timetable.length, 5);
  assert.equal(fresh.timetable[0].day, 'Понедельник');
  assert.equal(fresh.timetable[0].lessons[0].s, 'Математика');

  const partiallySaved = runStorage(JSON.stringify({ timetable: null }));
  assert.equal(Array.isArray(partiallySaved.timetable), true);
  assert.equal(partiallySaved.timetable.length, 5);
});

test('navigation exposes the current section to assistive technology', () => {
  assert.match(index, /nav aria-label="Разделы портала"/);
  assert.match(app, /setAttribute\('aria-current', 'page'\)/);
  assert.match(app, /removeAttribute\('aria-current'\)/);
  assert.match(app, /Уведомления\. Непрочитанных:/);
  assert.match(app, /Включить светлую тему/);
});

test('responsive rules include small phones, tablets, landscape and high-contrast mode', () => {
  assert.match(css, /@media \(min-width: 621px\) and \(max-width: 850px\)/);
  assert.match(css, /@media \(max-width: 380px\)/);
  assert.match(css, /@media \(max-width: 850px\) and \(orientation: landscape\)/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /--control-target:\s*44px/);
});


test('dark mode uses true black and keeps OLED-friendly surface hierarchy', () => {
  assert.match(css, /html\[data-theme="dark"\]\s*\{[\s\S]*--bg:\s*#000000/);
  assert.match(css, /--surface:\s*#080808/);
  assert.match(css, /--surface-2:\s*#101010/);
  assert.match(css, /html\[data-theme="dark"\] \.auth-screen\s*\{\s*background:\s*#000000/);
  assert.match(app, /mode === 'dark' \? '#000000' : '#eaf4ff'/);
  assert.match(index, /portal\.css\?v=20261226-2649-alpha1/);
});


test('Sky accent is available in the UI, application state and normalized storage', () => {
  assert.match(index, /data-accent-choice="sky"/);
  assert.match(index, /accent-preview-sky/);
  assert.match(app, /sky:'Небесная'/);
  assert.match(storage, /'purple', 'sky'/);
  assert.match(css, /html\[data-accent="sky"\]/);
  assert.match(css, /html\[data-theme="dark"\]\[data-accent="sky"\]/);
});

test('mobile drawer uses a neutral matte scrim without the old warm tint', () => {
  const refinement = css.slice(css.lastIndexOf('EROP 2.3.6'), css.indexOf('EROP 2.4.0'));
  assert.match(refinement, /\.scrim\s*\{[\s\S]*background:\s*rgb\(13 17 23 \/ 44%\)/);
  assert.match(refinement, /backdrop-filter:\s*blur\(13px\) saturate\(\.78\)/);
});

test('dark dashboard greeting receives a subtle white rim light', () => {
  const refinement = css.slice(css.lastIndexOf('EROP 2.3.6'), css.indexOf('EROP 2.4.0'));
  assert.match(refinement, /html\[data-theme="dark"\] \.hero-card\s*\{[\s\S]*border:\s*1px solid rgb\(255 255 255 \/ 64%\)/);
  assert.match(refinement, /0 0 18px rgb\(255 255 255 \/ 18%\)/);
});

test('navigation uses spring-like transitions and respects reduced motion', () => {
  const refinement = css.slice(css.lastIndexOf('EROP 2.3.6'), css.indexOf('EROP 2.4.0'));
  assert.match(refinement, /\.view-panel\.active\s*\{[\s\S]*view-arrive \.62s var\(--spring-ios\)/);
  assert.match(refinement, /@keyframes view-arrive\s*\{[\s\S]*scale\(\.986\)[\s\S]*scale\(1\.002\)/);
  assert.match(refinement, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*\.view-panel\.active \{ animation: none !important; \}/);
});

test('release metadata reflects the current interface update', () => {
  assert.equal(JSON.parse(read('package.json')).version, '2.6.4.9-alpha');
  assert.match(index, /portal\.css\?v=20261226-2649-alpha1/);
  assert.match(index, /portal\.js\?v=20261226-2649-alpha1/);
  assert.match(mobile, /20261226-2649-alpha1/);
});


test('Sky is the default light palette and Orange is listed last', () => {
  assert.match(app, /settings: \{ theme: 'light', accent: 'sky'/);
  assert.match(app, /ACCENT_THEME_NAMES = \{ sky:'Небесная'/);
  assert.match(storage, /accent: allowedAccents\.includes\(settingsInput\.accent\) \? settingsInput\.accent : 'sky'/);
  const picker = index.match(/<div class="accent-picker" id="accentThemePicker"[\s\S]*?<\/div>/)?.[0] || '';
  const order = [...picker.matchAll(/data-accent-choice="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(order, ['sky','red','mono','blue','purple','orange']);
  assert.match(index, /<meta name="theme-color" content="#eaf4ff">/);
  assert.match(mobile, /<meta name="theme-color" content="#eaf4ff">/);
});

test('existing default Orange settings migrate to Sky once and remain user-customizable', () => {
  assert.match(app, /ACCENT_DEFAULT_MIGRATION_KEY/);
  assert.match(app, /state\.settings\.accent === 'orange'\) state\.settings\.accent = 'sky'/);
  assert.match(app, /localStorage\.setItem\(ACCENT_DEFAULT_MIGRATION_KEY, 'done'\)/);
});

test('desktop and mobile start screens share animated atmosphere and release badge', () => {
  for (const page of [index,mobile]) {
    assert.match(page, /class="auth-atmosphere"/);
    assert.match(page, /class="auth-version-badge"/);
    assert.match(page, /EROP 2\.6.4\.9-alpha/);
  }
  assert.match(css, /\.auth-atmosphere::before/);
  assert.match(css, /\.auth-orbit-one/);
  assert.match(css, /@keyframes auth-orbit-float/);
  assert.match(css, /@keyframes auth-spark-pulse/);
});

test('launch-screen motion follows the selected theme and respects reduced motion', () => {
  const launch = css.slice(css.lastIndexOf('EROP 2.4.0'));
  assert.match(launch, /color-mix\(in srgb, var\(--primary\)/);
  assert.match(launch, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.auth-atmosphere::before/);
});

test('2.6.0 release preserves the role-screen animation have three animated contour layers on both panels', () => {
  for (const page of [index, mobile]) {
    assert.equal((page.match(/class="auth-contour auth-contour-/g) || []).length, 15);
    assert.match(page, /auth-contours-welcome/);
    assert.match(page, /auth-contours-login/);
    assert.match(page, /EROP 2\.6.4\.9-alpha/);
  }
  const release = css.slice(css.lastIndexOf('EROP 2.5.0'));
  assert.match(release, /@keyframes contour-drift-one/);
  assert.match(release, /@keyframes contour-drift-two/);
  assert.match(release, /@keyframes contour-drift-three/);
  assert.match(release, /auth-contour-white/);
  assert.match(release, /auth-contour-sky/);
  assert.match(release, /auth-contour-black/);
  assert.match(release, /html\[data-theme="light"\] \.auth-intro[\s\S]*border-color: #111923/);
  assert.match(release, /html\[data-theme="dark"\] \.auth-contour-sky[\s\S]*box-shadow/);
});

test('role cards expand on hover and motion preferences remain respected', () => {
  const release = css.slice(css.lastIndexOf('EROP 2.5.0'));
  assert.match(release, /\.role-option:hover\s*\{[\s\S]*scale\(1\.045\)/);
  assert.match(release, /@media \(prefers-reduced-motion: reduce\)/);
});

test('the sidebar is a hamburger-controlled drawer on desktop and mobile', () => {
  const release = css.slice(css.lastIndexOf('EROP 2.5.0'));
  assert.match(release, /\.sidebar\s*\{[\s\S]*position: fixed[\s\S]*transform: translate3d\(calc\(-100% - 14px\)/);
  assert.match(release, /\.sidebar\.open\s*\{[\s\S]*translate3d\(0, 0, 0\)/);
  assert.match(release, /\.mobile-menu-btn\s*\{[\s\S]*display: grid/);
  assert.match(release, /\.scrim\.show\s*\{[\s\S]*visibility: visible/);
  assert.match(release, /\.scrim\s*\{[\s\S]*animation: none/);
  assert.match(app, /function isSidebarOpen\(\)/);
  assert.match(app, /function openSidebar\(\)[\s\S]*body\.classList\.add\('drawer-open'\)/);
  assert.match(app, /sidebar\.setAttribute\('aria-hidden', 'false'\)/);
  assert.match(app, /sidebar\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(app, /requestAnimationFrame\(\(\) => \{[\s\S]*!sidebar\.classList\.contains\('open'\)/);
  assert.doesNotMatch(app, /if \(!window\.matchMedia\('\(max-width: 850px\)'\)\.matches\) return;/);
  assert.match(app, /function onMenuClick\(event\)[\s\S]*finally[\s\S]*closeSidebar\(/);
  assert.equal((app.match(/\['notifications','♧','Уведомления'\]/g) || []).length, 0);
  assert.match(app, /\$\('#bellBtn'\)\.addEventListener/);
  for (const page of [index, mobile]) {
    assert.match(page, /id="menuBtn" class="icon-btn mobile-menu-btn"/);
    assert.match(page, /aria-label="Открыть боковую панель"/);
  }
});

test('the role chooser can switch and persist the light/dark theme', () => {
  for (const page of [index, mobile]) assert.match(page, /id="authThemeBtn"/);
  assert.match(app, /\$\('#authThemeBtn'\)\.addEventListener\('click', toggleTheme\)/);
  assert.match(app, /const authThemeBtn = \$\('#authThemeBtn'\)/);
  assert.match(app, /authThemeBtn\.setAttribute\('aria-label', themeAction\)/);
});

test('the dashboard uses one compact highlights feed and reuses the welcome contours', () => {
  for (const page of [index, mobile]) {
    assert.match(page, /id="dashboardHighlights"/);
    assert.match(page, /class="auth-contours auth-contours-welcome"/);
    assert.doesNotMatch(page, /id="dashboardAnnouncements"|id="dashboardHomework"|id="dashboardEvents"/);
    assert.doesNotMatch(page, /<h3>Подсказка<\/h3>/);
  }
  assert.match(app, /const highlights = \[\]/);
  assert.match(app, /dashboardHighlights'\)\.innerHTML/);
  assert.match(app, /kind:'Объявление'/);
  assert.match(app, /kind:'Задание'/);
  assert.match(app, /kind:'Событие'/);
});

test('orange lead author cards reuse the animated white, sky and black contours', () => {
  for (const page of [index, mobile]) {
    assert.equal((page.match(/class="auth-contours auth-contours-login"/g) || []).length, 3);
  }
  const release = css.slice(css.lastIndexOf('EROP 2.6.0'));
  assert.match(release, /\.hero-card \.auth-contours/);
  assert.match(release, /\.credit-card\.lead \.auth-contours/);
  assert.match(release, /\.credit-card\.lead \.auth-contour-sky/);
});

test('the sidebar keeps its menu scrollable and its role-switch button reachable', () => {
  for (const page of [index, mobile]) {
    assert.match(page, /assets\/images\/erop-logo\.svg/);
    assert.match(page, /id="logoutBtn" type="button" class="outline-btn sidebar-logout"[^>]*>⇄ Сменить роль/);
  }
  assert.match(css, /\.sidebar > nav\[aria-label="Разделы портала"\]\s*\{[\s\S]*min-height: 0/);
  assert.match(css, /\.sidebar-menu\s*\{[\s\S]*min-height: 0[\s\S]*overflow-y: auto/);
  assert.match(css, /\.sidebar \.sidebar-logout\s*\{[\s\S]*flex: 0 0 auto/);
  assert.match(app, /\$\('#logoutBtn'\)\.addEventListener\('click'/);
});

test('the EROP vector logo is part of the project assets', () => {
  const logo = read('assets/images/erop-logo.svg');
  assert.match(logo, /<svg[^>]+viewBox="0 0 128 128"/);
  assert.match(logo, /<title id="title">EROP/);
});

test('2.6.3-alpha removes global search from desktop and mobile interfaces', () => {
  for (const page of [index, mobile]) {
    assert.match(page, /id="sidebarRoleBadge"/);
    assert.match(page, /id="sidebarMenu" class="sidebar-menu"/);
    assert.doesNotMatch(page, /sidebarSearch|sidebar-search|sidebarEmptyState|sidebar-empty|globalSearch|search-wrap|searchEmptyState|Поиск по разделу/);
  }
  assert.doesNotMatch(app, /applySearch|globalSearch|searchEmptyState|data-search=/);
  assert.match(app, /function buildSidebar\(\)/);
});

test('sidebar navigation is grouped without removing role destinations', () => {
  const release = css.slice(css.lastIndexOf('EROP 2.6.1'));
  for (const group of ['Главное','Учебный процесс','Общение','Система']) {
    assert.ok(app.includes("label:'" + group + "'"), 'Missing sidebar group ' + group);
  }
  assert.match(app, /const SIDEBAR_GROUPS = \[/);
  assert.match(app, /function sidebarGroupFor\(view\)/);
  assert.match(app, /const entries = menu\.filter/);
  assert.match(release, /\.sidebar-group-label/);
  assert.match(app, /const menu = MENU\[state\.currentRole\] \|\| \[\]/);
});

test('sidebar navigation retains all grouped destinations without an embedded search', () => {
  assert.doesNotMatch(app, /filterSidebarMenu|resetSidebarSearch|sidebarSearch|sidebarEmptyState|data-search-text/);
  assert.doesNotMatch(index, /sidebarSearch|sidebar-search|sidebarEmptyState/);
  assert.doesNotMatch(mobile, /sidebarSearch|sidebar-search|sidebarEmptyState/);
  assert.match(app, /const entries = menu\.filter/);
  assert.match(app, /data-sidebar-group="\$\{group\.id\}"/);
});

test('sidebar glass discs remain animated and Escape closes the search-free drawer', () => {
  const release = css.slice(css.lastIndexOf('EROP 2.6.1'));
  assert.match(release, /\.sidebar::before,[\s\S]*\.sidebar::after/);
  assert.match(release, /@keyframes sidebar-glass-drift-a/);
  assert.match(release, /backdrop-filter: blur\(22px\) saturate\(1\.22\)/);
  assert.match(release, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.sidebar::before, \.sidebar::after/);
  assert.doesNotMatch(app, /event\.key === '\/'|sidebarSearch/);
  assert.match(app, /event\.key === 'Escape' && drawerIsOpen/);
  assert.match(app, /closeSidebar\(\);[\s\S]*\$\('#menuBtn'\)\.focus/);
});

test('sidebar account controls remain pinned while the menu scrolls independently', () => {
  const release = css.slice(css.lastIndexOf('EROP 2.6.1'));
  assert.match(release, /\.sidebar > nav\[aria-label="Разделы портала"\][\s\S]*min-height: 0/);
  assert.match(release, /\.sidebar-menu[\s\S]*overflow-y: auto/);
  assert.match(release, /\.sidebar \.account-card[\s\S]*margin:/);
  assert.match(release, /\.sidebar \.sidebar-logout[\s\S]*min-height: 42px/);
});


test('role switching directly returns to the chooser with or without an open drawer', () => {
  const start = app.indexOf('    let drawerScrollY = 0;');
  const end = app.indexOf('    // Переходы с кнопок быстрого доступа', start);
  assert.ok(start >= 0 && end > start, 'Drawer and role-switch code must exist');
  const block = app.slice(start, end);

  function exercise(openDrawer) {
    const elements = new Map();
    const makeClassList = initial => {
      const values = new Set(initial || []);
      return {
        add(value) { values.add(value); },
        remove(value) { values.delete(value); },
        contains(value) { return values.has(value); }
      };
    };
    const makeElement = (id, classes=[]) => ({
      id, classList:makeClassList(classes), style:{}, listeners:{}, attributes:{},
      disabled:false, value:'', textContent:'',
      addEventListener(type, handler) { this.listeners[type] = handler; },
      setAttribute(name,value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; },
      focus() { this.focused = true; }
    });
    for (const id of ['sidebar','scrim','menuBtn','logoutBtn','sidebarRoleBadge','sidebarUser','sidebarSubject','app','authScreen']) {
      const classes = id === 'sidebar' && openDrawer ? ['open'] :
        id === 'app' ? [] : id === 'authScreen' ? ['hidden'] : [];
      elements.set('#' + id, makeElement(id,classes));
    }
    const firstRole = makeElement('first-role');
    const body = {classList:makeClassList(openDrawer ? ['drawer-open'] : []),style:{}};
    const sandbox = {
      $: selector => selector === '#roleGrid [data-role]' ? firstRole : elements.get(selector),
      state:{currentRole:'student',currentView:'authors',currentChatType:'staff'},
      document:{body,documentElement:{scrollTop:120}},
      window:{scrollY:120,scrollTo(){}},
      requestAnimationFrame(callback){callback();},
    };
    sandbox.elementsLogout = elements.get('#logoutBtn');
    runInNewContext(block + `
      globalThis.__triggerRoleSwitch = () => elementsLogout.listeners.click({
        currentTarget:elementsLogout,
        preventDefault(){},
        stopPropagation(){}
      });
    `,sandbox);
    sandbox.__triggerRoleSwitch();

    assert.equal(sandbox.state.currentRole,null);
    assert.equal(sandbox.state.currentView,'dashboard');
    assert.equal(sandbox.state.currentChatType,'class');
    assert.equal(elements.get('#app').classList.contains('hidden'),true);
    assert.equal(elements.get('#authScreen').classList.contains('hidden'),false);
    assert.equal(elements.get('#sidebar').classList.contains('open'),false);
    assert.equal(elements.get('#scrim').classList.contains('show'),false);
    assert.equal(body.classList.contains('drawer-open'),false);
    assert.equal(elements.get('#menuBtn').attributes['aria-expanded'],'false');
    assert.equal(elements.get('#sidebarRoleBadge').textContent,'Кабинет');
    assert.equal(elements.get('#sidebarUser').textContent,'Пользователь');
    assert.equal(elements.get('#sidebarSubject').textContent,'');
    assert.equal(elements.get('#logoutBtn').disabled,false);
    assert.equal(firstRole.focused,true);
  }

  exercise(true);
  exercise(false);
  assert.doesNotMatch(app,/sidebarClosePromise|roleSwitchWatchdog/);
});

test('sidebar section selection changes the view and closes the drawer', () => {
  assert.match(app, /function onMenuClick\(event\)[\s\S]*finally[\s\S]*closeSidebar\(/);
  assert.match(css, /\.sidebar\s*\{[\s\S]*transition: transform \.48s var\(--motion-spring\)/);
  assert.match(css, /\.scrim\.show\s*\{[\s\S]*opacity: 1/);
  assert.match(css, /visibility 0s linear \.48s/);
});

test('dashboard quick access and highlights share a responsive animated layout', () => {
  assert.match(index, /class="dashboard-grid dashboard-grid-clean"/);
  assert.match(mobile, /class="dashboard-grid dashboard-grid-clean"/);
  assert.match(css, /\.dashboard-grid-clean\s*\{[\s\S]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@keyframes dashboard-card-arrive/);
  assert.match(css, /grid-template-rows: repeat\(2, minmax\(104px, 1fr\)\)/);
  assert.match(css, /@keyframes dashboard-tile-arrive/);
  assert.match(app, /highlights\.length < 4/);
  assert.match(css, /@media \(max-width: 850px\)[\s\S]*\.dashboard-grid-clean \{ grid-template-columns: minmax\(0, 1fr\)/);
});

test('the role chooser displays version 2.6.4.9-alpha in its release badge', () => {
  for (const page of [index,mobile]) {
    assert.match(page, /EROP 2\.6.4\.9-alpha/);
    assert.match(page, /class="auth-version-label">ALPHA/);
    assert.ok(page.includes('<strong>2.6.4.9-alpha</strong>'));
  }
  assert.match(css,/auth-version-ornament/);
});


test('2.6.4.2-alpha aligns wide-screen panels to a shared content grid', () => {
  assert.match(css, /@media \(min-width: 1440px\)/);
  assert.match(css, /--wide-content-max:\s*1880px/);
  assert.match(css, /padding-inline:\s*max\([\s\S]*calc\(\(100vw - var\(--wide-content-max\)\) \/ 2 \+ var\(--wide-gutter\)\)/);
  assert.match(css, /\.view-panel\.active\s*\{[\s\S]*display:\s*grid;[\s\S]*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(css, /\.dashboard-grid-clean\s*\{[\s\S]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(min-width: 2200px\)[\s\S]*--wide-content-max:\s*2480px/);
  assert.match(css, /@media \(min-width: 3000px\)[\s\S]*--wide-content-max:\s*3200px/);
  assert.match(css, /\.schedule-grid\s*\{[\s\S]*grid-template-columns:\s*repeat\(5, minmax\(0, 1fr\)\)/);
});

test('owner attribution is embedded in page metadata, the logo and the quiet sidebar signature', () => {
  for (const page of [index,mobile]) {
    assert.match(page, /<meta name="author" content="Кузнецов Даниил Александрович">/);
    assert.match(page, /<meta name="project-owner-signature"/);
    assert.match(page, /class="sidebar-signature"/);
    assert.match(page, /Кузнецов Даниил Александрович/);
  }
  assert.match(read('assets/images/erop-logo.svg'), /<metadata id="erop-owner-attribution">/);
  assert.match(read('assets/images/erop-logo.svg'), /Кузнецов Даниил Александрович/);
});


test('2.6.4.2-alpha keeps dashboard columns on one visual baseline', () => {
  assert.match(css, /\.dashboard-grid-clean > \.card\s*\{[\s\S]*align-self:\s*stretch;[\s\S]*animation:\s*dashboard-card-fade-in/);
  assert.match(css, /\.dashboard-grid-clean > \.dashboard-highlights-card\s*\{\s*animation-delay:\s*0s/);
  assert.match(css, /@keyframes dashboard-card-fade-in\s*\{\s*from\s*\{\s*opacity:\s*0;\s*\}\s*to\s*\{\s*opacity:\s*1;\s*\}/);
});

test('2.6.4.2-alpha provides touch-first responsive behavior for Android and iOS', () => {
  assert.match(css, /--mobile-target:\s*48px/);
  assert.match(css, /@media \(max-width: 850px\)[\s\S]*\.dashboard-grid-clean\s*\{[\s\S]*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(css, /@media \(max-width: 850px\)[\s\S]*font-size:\s*16px/);
  assert.match(css, /-webkit-overflow-scrolling:\s*touch/);
  assert.match(css, /@media \(hover: none\), \(pointer: coarse\)[\s\S]*\.role-option:hover[\s\S]*transform:\s*none !important/);
  assert.match(css, /@media \(max-width: 380px\)[\s\S]*\.stats-grid,[\s\S]*grid-template-columns:\s*minmax\(0, 1fr\)/);
});

test('dashboard fallback fills its cards if the demo shell is restored without an active role', () => {
  const start = app.indexOf('    function renderDashboard() {');
  const end = app.indexOf('    function canEditGrades()', start);
  assert.ok(start >= 0 && end > start, 'Dashboard renderer must exist');
  const renderBlock = app.slice(start, end);
  const elements = new Map([
    ['#dashboardGreeting', {textContent: ''}],
    ['#dashboardSubtitle', {textContent: ''}],
    ['#dashboardStats', {innerHTML: ''}],
    ['#quickActions', {innerHTML: '', onclick: null}],
    ['#dashboardHighlights', {innerHTML: ''}]
  ]);
  const state = {
    currentRole: null,
    currentSubject: 'Математика',
    selectedStudentId: 1,
    settings: {profileName: ''},
    students: [{id:1,name:'Демо-ученик',grades:[{v:5,subject:'Математика'}]}],
    homework: [{id:1,subject:'Математика',text:'Повторить тему',due:'2026-12-30',done:false}],
    announcements: [{id:1,name:'Новость',text:'Текст объявления'}],
    events: []
  };
  const sandbox = {
    state,
    ROLE_NAMES: {student:'Ученик'},
    MENU: {student:[['student-diary','▤','Оценки'],['student-homework','✓','Задания'],['schedule','▦','Расписание'],['announcements','▤','Объявления']]},
    canAccessView: (role,view) => view === 'calendar',
    $: selector => elements.get(selector),
    getStudent: () => state.students[0],
    averageText: grades => grades.length ? '5.00' : '—',
    todayISO: () => '2026-12-25',
    homeworkDeadlineLabel: () => 'До срока сдачи',
    formatDate: () => '25.12.2026',
    escapeHtml: value => String(value ?? '')
  };
  runInNewContext(renderBlock + '\nglobalThis.__render = renderDashboard;', sandbox);
  sandbox.__render();
  assert.match(elements.get('#dashboardGreeting').textContent, /Рады видеть вас/);
  assert.match(elements.get('#dashboardSubtitle').textContent, /демонстрационные данные/i);
  assert.match(elements.get('#dashboardStats').innerHTML, /Учеников/);
  assert.match(elements.get('#quickActions').innerHTML, /data-go=/);
  assert.match(elements.get('#dashboardHighlights').innerHTML, /Объявление/);
});


test('2.6.4.2-alpha audits all six role menus for their own destinations', () => {
  const source = app.match(/const MENU = \{([\s\S]*?)\n    \};/)?.[1] || '';
  assert.ok(source, 'Role menu map must exist');
  const menus = runInNewContext('({' + source + '})');
  const roles = ['student','parent','classTeacher','subjectTeacher','admin','director'];
  assert.deepEqual(Object.keys(menus).sort(), roles.slice().sort());
  const destinations = role => Array.from(menus[role], item => item[0]);
  assert.ok(destinations('student').includes('student-diary'));
  assert.ok(!destinations('student').includes('teacher-students'));
  assert.ok(!destinations('student').includes('classes'));
  assert.ok(destinations('parent').includes('parent-control'));
  assert.ok(!destinations('parent').includes('student-diary'));
  assert.ok(!destinations('parent').includes('teacher-students'));
  assert.ok(destinations('classTeacher').includes('teacher-students'));
  assert.ok(destinations('subjectTeacher').includes('teacher-analytics'));
  assert.ok(destinations('admin').includes('classes'));
  assert.ok(destinations('director').includes('library'));
});

test('2.6.4.2-alpha isolates dashboard greetings and profile names by role', () => {
  for (const greeting of [
    'Здравствуйте, ученик!',
    'Здравствуйте! Рады видеть вас в родительском кабинете.',
    'Здравствуйте, классный руководитель!',
    'Здравствуйте, предметный учитель!',
    'Здравствуйте, администратор!',
    'Здравствуйте, директор!'
  ]) assert.ok(app.includes(greeting));
  assert.match(app, /profileNamesByRole\[role\]/);
  assert.match(app, /function roleGreeting\(role\)/);
  assert.match(app, /parent: 'teacher'/);
  assert.doesNotMatch(app, /state\.settings\.profileName\s*\|\|\s*ROLE_NAMES\[role\]/);
});

test('2.6.4.2-alpha blocks section and chat access outside the active role menu', () => {
  assert.match(app, /function canAccessView\(role, view\)/);
  assert.match(app, /if \(!canAccessView\(state\.currentRole, view\)\)/);
  assert.match(app, /chatType === state\.currentChatType/);
  assert.match(app, /chatAccessTypes\(state\.currentRole\)\.includes\(state\.currentChatType\)/);
});

test('2.6.4.2-alpha gives the Director a read-only student list and role-specific analytics', () => {
  assert.match(app, /director: \{ pageTitle:'Список учеников'[\s\S]*description:'Режим просмотра:[^']+'/);
  assert.match(app, /journalActionsHeading'\)\.textContent = editable \? 'Действия' : 'Просмотр'/);
  assert.match(app, /journalDeleteHint'\)\.classList\.toggle\('hidden', !editable\)/);
  assert.match(app, /director: \{ 'teacher-students':'Список учеников', 'teacher-analytics':'Отчёты успеваемости' \}/);
  assert.match(app, /analyticsStudentsTitle/);
  assert.match(app, /analyticsSubjectsTitle/);
});

test('2.6.4.2-alpha hides database administration from Student and Parent and guards its handlers', () => {
  assert.match(index, /id="settingsDataCard"/);
  assert.match(app, /function canExportPortalBackup\(\) \{ return \['admin','director'\]/);
  assert.match(app, /function canImportPortalBackup\(\) \{ return state\.currentRole === 'admin'/);
  assert.match(app, /settingsDataCard'\)\.classList\.toggle\('hidden', !canBackup\)/);
  assert.match(app, /if \(!canImportPortalBackup\(\)\)/);
  assert.match(app, /if \(state\.currentRole !== 'admin'\)/);
  assert.doesNotMatch(app, /canManageSchool/);
});

test('2.6.4.2-alpha resets the mobile drawer on role entry and stacks it above the top bar', () => {
  assert.match(app, /closeSidebar\(true\);[\s\S]*?\$\('#sidebar'\)\.scrollTop = 0;[\s\S]*?\$\('#sidebarMenu'\)\.scrollTop = 0;/);
  assert.match(css, /@media \(max-width: 850px\)[\s\S]*\.sidebar\s*\{[\s\S]*z-index:\s*70/);
  assert.match(css, /\.scrim\s*\{[\s\S]*z-index:\s*60/);
});



test('2.6.4.2-alpha preserves validated profile names separately for all six roles', () => {
  assert.match(storage, /const profileNamesInput = isPlainRecord\(settingsInput\.profileNamesByRole\)/);
  assert.match(storage, /const allowedProfileRoles = \['student','parent','classTeacher','subjectTeacher','admin','director'\]/);
  assert.match(storage, /profileNamesByRole,/);
  assert.match(storage, /profileNamesInput\[role\]\.trim\(\)\.slice\(0, 80\)/);
  assert.match(app, /profileNamesByRole\[state\.currentRole\]/);
  assert.match(app, /state\.settings\.profileNamesByRole\[state\.currentRole\]\s*=\s*value/);
});



test('2.6.4.9-alpha stress-tests every sidebar item for all six roles', () => {
  const objectDeclaration = name => {
    const start = app.indexOf('    const ' + name + ' = {');
    const end = app.indexOf('\n    };', start);
    assert.ok(start >= 0 && end > start, 'Missing constant ' + name);
    return app.slice(start, end + 7);
  };
  const functionSlice = (startMarker, endMarker) => {
    const start = app.indexOf(startMarker);
    const end = app.indexOf(endMarker, start);
    assert.ok(start >= 0 && end > start, 'Cannot isolate ' + startMarker);
    return app.slice(start, end);
  };

  const source = [
    objectDeclaration('ROLE_NAMES'),
    objectDeclaration('DEFAULT_CHAT_BY_ROLE'),
    objectDeclaration('MENU'),
    objectDeclaration('VIEW_TITLES'),
    objectDeclaration('ROLE_VIEW_TITLES'),
    "const CHAT_TITLES = { teacher:'Чат с учителем', class:'Общий чат класса', parent:'Чат родителей', staff:'Чат персонала' };",
    functionSlice('    function getSidebarMenuButton(event) {', "    $('#sidebarMenu').addEventListener('click', onMenuClick, true);"),
    functionSlice('    function markActiveMenu(id) {', '    function canAccessView(role, view) {'),
    functionSlice('    function canAccessView(role, view) {', '    let drawerScrollY = 0;'),
    functionSlice('    let drawerScrollY = 0;', "    $('#menuBtn').addEventListener('click'")
  ].join('\n') + '\nglobalThis.__api = {openSidebar, closeSidebar, isSidebarOpen, onMenuClick}; globalThis.__menu = MENU; globalThis.__defaults = DEFAULT_CHAT_BY_ROLE;';

  const classList = (...initial) => {
    const values = new Set(initial);
    return {
      contains: name => values.has(name),
      add: (...names) => names.forEach(name => values.add(name)),
      remove: (...names) => names.forEach(name => values.delete(name)),
      toggle: (name, force) => {
        const next = force === undefined ? !values.has(name) : Boolean(force);
        if (next) values.add(name); else values.delete(name);
        return next;
      }
    };
  };

  const sidebar = {
    classList: classList(),
    scrollTop: 0,
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; }
  };
  const scrim = {classList:classList()};
  const menuButton = {
    attributes:{'aria-expanded':'false'},
    focusCount:0,
    setAttribute(name,value) { this.attributes[name]=value; },
    focus() { this.focusCount += 1; }
  };
  const viewTitle = {textContent:''};
  const body = {classList:classList(),style:{top:''}};
  const documentElement = {scrollTop:0};
  const document = {body,documentElement};
  const window = {
    scrollY:210,
    scrollTo(options) {
      this.scrollY = options.top;
      documentElement.scrollTop = options.top;
    }
  };
  let navLinks=[];
  let viewPanels=[];
  let renderCount=0;
  const pendingFrames=[];
  const $ = selector => {
    if (selector === '#sidebar') return sidebar;
    if (selector === '#scrim') return scrim;
    if (selector === '#menuBtn') return menuButton;
    if (selector === '#viewTitle') return viewTitle;
    if (selector === '#sidebarMenu .nav-link.active') return navLinks.find(link=>link.classList.contains('active')) || null;
    throw new Error('Unexpected single-element selector in drawer test: ' + selector);
  };
  const $$ = selector => {
    if (selector === '.nav-link') return navLinks;
    if (selector === '.view-panel') return viewPanels;
    throw new Error('Unexpected collection selector in drawer test: ' + selector);
  };
  const sandbox = {
    state:{currentRole:null,currentView:'dashboard',currentChatType:'class'},
    document,
    window,
    $, $$,
    requestAnimationFrame:callback=>pendingFrames.push(callback),
    renderCurrentView:()=>{renderCount+=1;},
    showToast:()=>{}
  };
  runInNewContext(source,sandbox);
  const flushFrames=()=>pendingFrames.splice(0).forEach(callback=>callback());
  const roles=Object.keys(sandbox.__menu);
  assert.deepEqual(roles.slice().sort(),['admin','classTeacher','director','parent','student','subjectTeacher'].sort());

  let totalMenuClicks=0;
  for (const role of roles) {
    const menu=sandbox.__menu[role];
    sandbox.state.currentRole=role;
    sandbox.state.currentView='dashboard';
    sandbox.state.currentChatType=sandbox.__defaults[role];
    navLinks=menu.map(item=>({
      dataset:{
        view:item[0].startsWith('chat-')?'common-chat':item[0],
        menuId:item[0],
        chat:item[3]
      },
      classList:classList(),
      focusCount:0,
      focus(){this.focusCount+=1;},
      matches(selector){return selector==='#sidebarMenu [data-view]';},
      setAttribute(){},
      removeAttribute(){}
    }));
    viewPanels=[...new Set(['dashboard',...menu.map(item=>item[0].startsWith('chat-')?'common-chat':item[0])])]
      .map(view=>({id:'view-'+view,classList:classList()}));

    window.scrollY=210;
    documentElement.scrollTop=210;
    for (let index=0; index<menu.length; index+=1) {
      const item=menu[index];
      const link=navLinks[index];
      const beforeView=sandbox.state.currentView;
      const beforeChat=sandbox.state.currentChatType;
      const beforeScroll=window.scrollY;

      sandbox.__api.openSidebar();
      assert.equal(sidebar.classList.contains('open'),true,role+' opens before '+item[2]);
      assert.equal(body.classList.contains('drawer-open'),true,role+' locks page before '+item[2]);
      assert.equal(scrim.classList.contains('show'),true,role+' shows scrim before '+item[2]);
      assert.equal(menuButton.attributes['aria-expanded'],'true');
      flushFrames();

      const nestedTarget={nodeType:1,closest:()=>null};
      sandbox.__api.onMenuClick({
        target:nestedTarget,
        composedPath:()=>[nestedTarget,link],
        preventDefault(){},
        stopPropagation(){}
      });
      const destination=item[0].startsWith('chat-')?'common-chat':item[0];
      assert.equal(sandbox.state.currentView,destination,role+' opens '+item[2]);
      const activePanels=viewPanels.filter(panel=>panel.classList.contains('active'));
      assert.equal(activePanels.length,1,role+' leaves exactly one active panel after '+item[2]);
      assert.equal(activePanels[0]?.id,'view-'+destination,role+' displays the requested form for '+item[2]);
      assert.equal(link.classList.contains('active'),true,role+' highlights the selected menu item '+item[2]);
      assert.equal(sidebar.classList.contains('open'),false,role+' closes after '+item[2]);
      assert.equal(scrim.classList.contains('show'),false,role+' removes scrim after '+item[2]);
      assert.equal(body.classList.contains('drawer-open'),false,role+' unlocks after '+item[2]);
      assert.equal(body.style.top,'',role+' clears body offset after '+item[2]);
      assert.equal(menuButton.attributes['aria-expanded'],'false');
      assert.equal(sidebar.attributes['aria-hidden'],'true');
      const chatType=item[3]||beforeChat;
      const shouldReset=destination!==beforeView||chatType!==beforeChat;
      assert.equal(window.scrollY,shouldReset?0:beforeScroll,role+' scroll policy after '+item[2]);

      // Critical presentation loop: reopen immediately after every selection.
      sandbox.__api.openSidebar();
      assert.equal(sandbox.__api.isSidebarOpen(),true,role+' reopens after '+item[2]);
      assert.equal(body.classList.contains('drawer-open'),true,role+' relocks after '+item[2]);
      assert.equal(scrim.classList.contains('show'),true,role+' restores scrim after '+item[2]);
      assert.equal(menuButton.attributes['aria-expanded'],'true');
      flushFrames();
      totalMenuClicks+=1;
    }
    sandbox.__api.closeSidebar();
    assert.equal(sandbox.__api.isSidebarOpen(),false,role+' closes at end of stress run');
    assert.equal(body.classList.contains('drawer-open'),false,role+' releases page at end of stress run');
    assert.equal(scrim.classList.contains('show'),false,role+' clears overlay at end of stress run');
  }
  assert.equal(totalMenuClicks,Object.values(sandbox.__menu).reduce((sum,menu)=>sum+menu.length,0));
  assert.ok(renderCount>=totalMenuClicks,'Every menu item should render its destination');
});

test('2.6.4.9-alpha keeps nav clicks interactive above the scrim and delegates once across nested targets', () => {
  assert.match(app, /function getSidebarMenuButton\(event\)[\s\S]*event\?\.composedPath\?\.\(\)/);
  assert.equal((app.match(/\$\('#sidebarMenu'\)\.addEventListener\('click', onMenuClick, true\)/g) || []).length, 1);
  assert.match(css, /#sidebar\s*\{[\s\S]*z-index:\s*100/);
  assert.match(css, /#scrim\s*\{[\s\S]*z-index:\s*90/);
  assert.match(css, /#sidebarMenu,\s*#sidebarMenu \.nav-link,\s*#sidebarMenu \.nav-link \*/);
  assert.match(css, /#sidebarMenu \.nav-link,\s*#sidebarMenu \.nav-link \*[\s\S]*pointer-events:\s*auto/);
  assert.match(css, /@keyframes enter\s*\{[\s\S]*translate3d\(0, 7px, 0\)/);
  assert.match(css, /@keyframes dashboard-card-arrive\s*\{[\s\S]*translate3d\(0, 13px, 0\)/);
});

test('2.6.4.9-alpha uses collection-safe DOM queries for every multi-element navigation operation', () => {
  assert.match(utils, /const \$ = \(selector, root = document\) => root\.querySelector\(selector\);/);
  assert.match(utils, /const \$\$ = \(selector, root = document\) => Array\.from\(root\.querySelectorAll\(selector\)\);/);
  assert.match(app, /\$\$\('\.view-panel'\)\.forEach/);
  assert.match(app, /\$\$\('\.nav-link'\)\.forEach/);
  assert.match(app, /\$\$\('\.nav-link'\)\.find/);
  assert.match(app, /\$\$\('\.nav-link'\)\.find\(link => link\.dataset\.view === button\.dataset\.go/);
  assert.doesNotMatch(app, /\$\$\$\(/, 'No accidental triple-dollar DOM helper calls are allowed');
  assert.doesNotMatch(app, /(?<!\$)\$\(['"](?:\.view-panel|\.nav-link)['"]\)\.(?:forEach|find|map|filter|some|every)/,
    'The single-node query helper must never be used as a collection');
});

test('2.6.4.5-alpha handles mobile menu taps in capture phase and closes after selection', () => {
  assert.match(app, /function getSidebarMenuButton\(event\)[\s\S]*event\?\.composedPath\?\.\(\)/);
  assert.match(app, /\$\('#sidebarMenu'\)\.addEventListener\('click', onMenuClick, true\)/);
  assert.match(app, /finally[\s\S]*closeSidebar\(/);
  assert.match(css, /#sidebarMenu \.nav-link\s*\{[\s\S]*touch-action:\s*manipulation/);
  assert.match(css, /#sidebar\s*\{[\s\S]*z-index:\s*100/);
  assert.match(css, /#scrim\s*\{[\s\S]*z-index:\s*90/);
});

test('2.6.4.5-alpha opens and closes the drawer from one isolated hamburger click', () => {
  const buttonStart = app.indexOf("    $('#menuBtn').addEventListener('click', event => {");
  const buttonEnd = app.indexOf("    $('#scrim').addEventListener", buttonStart);
  assert.ok(buttonStart >= 0 && buttonEnd > buttonStart, 'Direct hamburger handler must exist');
  const binding = app.slice(buttonStart, buttonEnd);
  assert.equal((app.match(/\$\('#menuBtn'\)\.addEventListener\('click'/g) || []).length, 1,
    'The menu button must have exactly one click listener');
  assert.match(binding, /event\.preventDefault\(\);[\s\S]*event\.stopPropagation\(\);/);
  assert.doesNotMatch(app.slice(app.indexOf("document.addEventListener('click'"), app.indexOf("document.addEventListener('click'") + 500),
    /closeSidebar\(/, 'Document delegates must not close the drawer');

  let open = false;
  let opens = 0;
  let closes = 0;
  let savedHandler = null;
  const menuButton = {
    addEventListener(type, handler) {
      assert.equal(type, 'click');
      savedHandler = handler;
    }
  };
  const sandbox = {
    $: selector => {
      assert.equal(selector, '#menuBtn');
      return menuButton;
    },
    isSidebarOpen: () => open,
    openSidebar: () => { opens += 1; open = true; },
    closeSidebar: () => { closes += 1; open = false; }
  };
  runInNewContext(binding, sandbox);
  assert.equal(typeof savedHandler, 'function');

  for (let i = 0; i < 2; i += 1) {
    let prevented = false;
    let stopped = false;
    savedHandler({
      preventDefault() { prevented = true; },
      stopPropagation() { stopped = true; }
    });
    assert.equal(prevented, true);
    assert.equal(stopped, true);
  }
  assert.equal(opens, 1);
  assert.equal(closes, 1);
  assert.equal(open, false);
});

test('2.6.4.5-alpha repairs stale drawer flags and cancels focus queued before an immediate close', () => {
  assert.match(app,/if \(!sidebar\.classList\.contains\('open'\) \|\| !body\.classList\.contains\('drawer-open'\)\) return;/);
  assert.match(app,/function isSidebarOpen\(\)/);
  assert.match(css,/\.sidebar\s*\{[\s\S]*visibility:\s*hidden;[\s\S]*pointer-events:\s*none/);
  assert.match(css,/\.sidebar\.open\s*\{[\s\S]*visibility:\s*visible;[\s\S]*pointer-events:\s*auto/);
  assert.match(css,/\.scrim\.show\s*\{[\s\S]*pointer-events:\s*auto/);
});

test('2.6.4.5-alpha uses role-specific parent greeting even when a student profile name exists', () => {
  const getObject = name => {
    const start = app.indexOf('    const ' + name + ' = {');
    const end = app.indexOf('\n    };', start);
    assert.ok(start >= 0 && end > start);
    return app.slice(start, end + 7);
  };
  const start = app.indexOf('    function roleGreeting(role) {');
  const end = app.indexOf('    // One-time migration', start);
  assert.ok(start >= 0 && end > start);
  const roleGreeting = app.slice(start, end);
  const sandbox={state:{settings:{profileNamesByRole:{student:'Имя ученика'}}}};
  runInNewContext(getObject('ROLE_GREETINGS')+'\n'+roleGreeting+'\nglobalThis.__greet=roleGreeting;',sandbox);
  assert.equal(sandbox.__greet('parent'),'Здравствуйте! Рады видеть вас в родительском кабинете.');
  assert.equal(sandbox.__greet('student'),'Здравствуйте, Имя ученика!');
  for (const role of ['classTeacher','subjectTeacher','admin','director']) {
    assert.ok(sandbox.__greet(role).startsWith('Здравствуйте,'));
  }
});

test('2.6.4.5-alpha prevents horizontal journal scrolling and keeps the Android high-DPR viewport readable', () => {
  assert.match(index,/viewport-fit=cover/);
  assert.match(css,/@media \(max-width: 850px\)[\s\S]*html,[\s\S]*overflow-x: clip/);
  assert.match(css,/\.table-wrap\s*\{[\s\S]*overflow: visible/);
  assert.match(css,/\.table-wrap table\s*\{[\s\S]*min-width: 0/);
  assert.match(css,/\.table-wrap tbody tr\s*\{[\s\S]*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css,/@media \(max-width: 480px\)[\s\S]*body \{ font-size: 14px; \}/);
  assert.match(css,/@media \(max-width: 480px\)[\s\S]*input, select, textarea \{ font-size: 16px; \}/);
  assert.match(css,/\.sidebar-menu\s*\{[\s\S]*overflow-y: auto/);
  assert.match(css,/\.sidebar \.account-card/);
  assert.match(css,/\.sidebar \.sidebar-logout/);
});

