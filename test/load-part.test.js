import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { bootLoaderHtml } from '../scripts/spa-shell.mjs';
import { addressWithDemoForm, loadCurrentVersion } from '../src/lib/load-part.js';

// A page whose files are gone (a release went live while it was open) loads the current version once, and never in a loop.
const field = (type, value) => ({ type, value });
function page({ onLine = true, fields = [], storage = {}, href = 'https://autolander.ai/?utm_source=fb#pricing' } = {}) {
  const went = [];
  const kept = { ...storage };
  return {
    went, kept,
    navigator: { onLine },
    document: { querySelectorAll: () => fields },
    sessionStorage: storage === null ? undefined : { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); } },
    location: { href, reload: () => went.push('reload'), replace: (url) => went.push(url) },
  };
}

test('the current version is loaded once, a second missing part right after changes nothing', () => {
  const win = page();
  assert.equal(loadCurrentVersion('', win), true);
  assert.equal(loadCurrentVersion('', win), false);
  assert.deepEqual(win.went, ['reload']);
});

test('after a minute it may be loaded again', () => {
  const win = page({ storage: { al_current_version_at: String(Date.now() - 61_000) } });
  assert.equal(loadCurrentVersion('', win), true);
});

test('never while somebody has typed into a form; ticked boxes and hidden fields do not count', () => {
  assert.equal(loadCurrentVersion('', page({ fields: [field('text', ''), field('email', 'a@b.co')] })), false);
  assert.equal(loadCurrentVersion('', page({ fields: [field('text', '  '), field('checkbox', 'on'), field('hidden', 'x'), field('radio', '1-10')] })), true);
});

test('not offline and not without sessionStorage, nothing could stop a loop then', () => {
  assert.equal(loadCurrentVersion('', page({ onLine: false })), false);
  const none = page({ storage: null });
  assert.equal(loadCurrentVersion('', none), false);
  const full = page();
  full.sessionStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.equal(loadCurrentVersion('', full), false);
  assert.deepEqual([...none.went, ...full.went], []);
});

test('whoever pressed the button gets the homepage with the form open, the rest of the address stays', () => {
  const win = page();
  assert.equal(addressWithDemoForm(win), 'https://autolander.ai/?utm_source=fb&demo=1#pricing');
  assert.equal(loadCurrentVersion(addressWithDemoForm(win), win), true);
  assert.deepEqual(win.went, ['https://autolander.ai/?utm_source=fb&demo=1#pricing']);
});

test('no public page loads a part with a bare lazy() any more; the pay and admin pages keep their own way', () => {
  for (const file of ['src/App.jsx', 'src/reps/RepsApp.jsx', 'src/team/TeamApp.jsx', 'src/team-free/TeamFreeApp.jsx']) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /[^.\w]lazy\(/, file);
    assert.match(text, /lazyPart\(/, file);
  }
});

// The page's own loader (scripts/spa-shell.mjs) does the same when the entry file itself is gone: no button works then.
function boot({ pathname = '/', search = '', hash = '', tapped = false, onLine = true, kept = {} } = {}) {
  const went = [];
  const added = [];
  const box = {
    document: { currentScript: { getAttribute: (name) => (name === 'data-al-entry' ? '/assets/index-x.js' : null) }, head: { appendChild: (el) => added.push(el) }, createElement: () => ({}) },
    addEventListener: () => {}, requestAnimationFrame: () => {}, setTimeout: (run) => run(), PerformanceObserver: { supportedEntryTypes: [] },
    navigator: { onLine }, sessionStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); } },
    location: { pathname, search, hash, reload: () => went.push('reload'), replace: (url) => went.push(url) }, Date,
  };
  box.window = box;
  vm.runInNewContext(bootLoaderHtml({ entryHref: '/assets/index-x.js' }).replace(/^<script[^>]*>|<\/script>$/g, ''), box);
  if (tapped) box.__alPendingDemo = true;
  const entry = added.find((el) => el.type === 'module');
  assert.equal(entry.src, '/assets/index-x.js');
  return { went, kept, fail: () => entry.onerror() };
}

test('the entry file is gone: the page loads the current version once, together with the parts that load later', () => {
  const page1 = boot();
  page1.fail();
  page1.fail();
  assert.deepEqual(page1.went, ['reload']);
  const page2 = boot({ kept: page1.kept });
  page2.fail();
  assert.deepEqual(page2.went, []);
  assert.equal(loadCurrentVersion('', page({ storage: page1.kept })), false);
  const offline = boot({ onLine: false });
  offline.fail();
  assert.deepEqual(offline.went, []);
});

test('the entry file is gone and a demo button was tapped: the homepage comes back with the form open and its whole address', () => {
  const home = boot({ search: '?utm_source=fb&fbclid=1', hash: '#pricing', tapped: true });
  home.fail();
  assert.deepEqual(home.went, ['/?utm_source=fb&fbclid=1&demo=1#pricing']);
  const other = boot({ pathname: '/car-salespeople/', search: '?utm_source=fb', tapped: true });
  other.fail();
  assert.deepEqual(other.went, ['reload']);
});
