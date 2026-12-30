import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers';
import test from 'node:test';
import vm from 'node:vm';
import { bootLoaderHtml } from '../scripts/spa-shell.mjs';
import { addressWithDemoForm, bring, loadCurrentVersion, once, opensOnArrival } from '../src/lib/load-part.js';

// A page whose files are gone (a release went live while it was open) loads the current version once, and never in a loop.
const field = (type, value) => ({ type, value });
function page({ onLine = true, fields = [], files = [], storage = {}, href = 'https://autolander.ai/?utm_source=fb#pricing' } = {}) {
  const went = [];
  const kept = { ...storage };
  return {
    went, kept,
    navigator: { onLine },
    document: { querySelectorAll: (what) => (what.startsWith('link') ? files.map((href) => ({ href })) : fields) },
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

// Time passes only when nothing else is left to do, so ten seconds or three minutes take no time here.
function withClock(win, answer) {
  let now = 0;
  const timers = [];
  Object.assign(win, {
    Date: { now: () => now },
    setTimeout: (run, ms) => { timers.push({ at: now + ms, run }); },
    asked: [],
    fetch: (file) => { win.asked.push(file); return answer(win.asked.length); },
  });
  win.location.pathname = '/';
  win.seconds = () => now / 1000;
  win.until = async (promise) => {
    let over = false;
    const result = promise.finally(() => { over = true; });
    for (;;) {
      await new Promise((next) => { setImmediate(next); });
      if (over) return result;
      const next = timers.sort((a, b) => a.at - b.at).shift();
      assert.ok(next, 'something is waiting for ever');
      now = Math.max(now, next.at);
      next.run();
    }
  };
  return win;
}
const reply = (status) => Promise.resolve({ status, text: () => Promise.resolve('') });
const reached = () => reply(200);
const noConnection = () => Promise.reject(new TypeError('Failed to fetch'));
const gone = () => Promise.reject(new TypeError('Importing a module script failed.'));

test('after a short gap in the connection the part simply comes, the page is not loaded anew', async () => {
  const win = withClock(page(), (n) => (n < 3 ? noConnection() : reached()));
  const part = { default: 'form' };
  assert.equal(await win.until(bring(() => Promise.resolve(part), { seconds: 10 }, win)), part);
  assert.deepEqual(win.went, []);
  assert.deepEqual(win.asked, ['/', '/', '/']);
  assert.equal(win.seconds(), 3);
});

test('the files of the part are asked for by name, or Safari would keep the failed ones for the next page', async () => {
  const files = ['https://autolander.ai/assets/DemoApplication-a.js', 'https://autolander.ai/assets/form-left-b.js'];
  const win = withClock(page({ files }), (n) => (n < 3 ? noConnection() : reached()));
  assert.equal(await win.until(bring(gone, { seconds: 10 }, win)), null);
  assert.deepEqual(win.asked, [...files, ...files]);
  assert.deepEqual(win.went, ['reload']);
  const released = withClock(page({ files }), () => reply(404));
  assert.equal(await released.until(bring(gone, { seconds: 10 }, released)), null);
  assert.deepEqual(released.went, ['reload'], 'gone after a release: the current version is loaded at once');
});

test('the file is gone: the page is loaded once, at the address with the open form, and nobody waits for it for ever', async () => {
  const win = withClock(page(), reached);
  assert.equal(await win.until(bring(gone, { seconds: 10, url: () => addressWithDemoForm(win) }, win)), null);
  assert.deepEqual(win.went, ['https://autolander.ai/?utm_source=fb&demo=1#pricing']);
  assert.equal(win.seconds(), 10);
  assert.equal(await win.until(bring(gone, { seconds: 10 }, win)), null, 'the second time within a minute it gives up');
  assert.equal(win.went.length, 1);
  win.kept.al_current_version_at = String(Date.now() - 11_000);
  assert.equal(await win.until(bring(gone, { seconds: 10, pause: 10_000 }, win)), null);
  assert.equal(win.went.length, 2, 'a tap may load it again after ten seconds');
});

test('without a connection the readable page stays, and a tapped form gives up after about ten seconds', async () => {
  const off = withClock(page(), noConnection);
  assert.equal(await off.until(bring(gone, { seconds: 10 }, off)), null);
  assert.ok(off.seconds() <= 10);
  const weak = withClock(page(), () => new Promise(() => {}));
  assert.equal(await weak.until(bring(gone, { seconds: 10 }, weak)), null);
  assert.ok(weak.seconds() <= 16);
  const broken = withClock(page(), () => reply(522));
  assert.equal(await broken.until(bring(gone, { seconds: 10 }, broken)), null);
  assert.deepEqual([...off.went, ...weak.went, ...broken.went], []);
});

test('while the visitor is busy nothing is loaded; afterwards it is', async () => {
  const win = withClock(page(), reached);
  let looks = 0;
  assert.equal(await win.until(bring(gone, { seconds: 180, busy: () => (looks += 1) < 4 }, win)), null);
  assert.deepEqual(win.went, ['reload']);
  const typing = withClock(page({ fields: [field('text', 'Jo')] }), reached);
  assert.equal(await typing.until(bring(gone, { seconds: 180 }, typing)), null);
  assert.deepEqual(typing.went, []);
  assert.ok(typing.asked.length < 25, 'and the server is not asked all the time');
});

test('whoever has closed the window is left alone when the connection comes back', async () => {
  const win = withClock(page(), (n) => (n < 3 ? noConnection() : reached()));
  let tries = 0;
  assert.equal(await win.until(bring(() => { tries += 1; return gone(); }, { seconds: 10, over: () => tries > 0 }, win)), null);
  assert.equal(await win.until(bring(gone, { seconds: 10, over: () => true }, win)), null);
  assert.deepEqual(win.went, []);
});

test('a failed import is forgotten, a good one is kept', async () => {
  let calls = 0;
  const load = once(() => { calls += 1; return calls === 1 ? gone() : Promise.resolve(calls); });
  await assert.rejects(load());
  assert.equal(await load(), 2);
  assert.equal(await load(), 2);
  assert.equal(calls, 2);
});

test('?demo=1 opens the form once and leaves the address', () => {
  const win = page({ href: 'https://autolander.ai/car-salespeople/?utm_source=fb&demo=1&fbclid=1#x' });
  win.history = { replaceState: (state, title, url) => { win.location.href = new URL(url, win.location.href).href; } };
  assert.equal(opensOnArrival(win), true);
  assert.equal(win.location.href, 'https://autolander.ai/car-salespeople/?utm_source=fb&fbclid=1#x');
  assert.equal(opensOnArrival(win), false);
});

test('no public page loads a part with a bare lazy() any more; the pay and admin pages keep their own way', () => {
  for (const file of ['src/App.jsx', 'src/reps/RepsApp.jsx', 'src/team/TeamApp.jsx', 'src/team-free/TeamFreeApp.jsx']) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /[^.\w]lazy\(/, file);
    assert.match(text, /lazyPart\(/, file);
    assert.doesNotMatch(text, /Promise = import\(|Suspense/, `${file}: once() and lazyPart() do that`);
    assert.match(text, /waiting=\{<DemoApplicationFallback onClose=\{closeDemoApplication\} \/>\} onClose=\{closeDemoApplication\}/, file);
  }
});

// The page's own loader (scripts/spa-shell.mjs) does the same when the entry file itself does not come: no button works then.
function boot({ pathname = '/', search = '', hash = '', tapped = false, fields = [], answers = [], kept = {}, preload = '' } = {}) {
  const went = [];
  const asked = [];
  const added = [];
  const later = [];
  let up = false;
  const box = {
    document: {
      currentScript: { getAttribute: (name) => ({ 'data-al-entry': '/assets/index-x.js', 'data-al-preload': preload })[name] ?? null },
      head: { appendChild: (el) => added.push(el) }, createElement: () => ({}), querySelectorAll: () => fields,
    },
    addEventListener: () => {}, requestAnimationFrame: () => {}, PerformanceObserver: { supportedEntryTypes: [] },
    setTimeout: (run) => (up ? later.push(run) : run()),
    fetch: (file) => { asked.push(file); return (answers.length ? answers.shift() : reached)(); }, Promise,
    sessionStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); } },
    location: { pathname, search, hash, reload: () => went.push('reload'), replace: (url) => went.push(url) }, Date,
  };
  box.window = box;
  vm.runInNewContext(bootLoaderHtml({ entryHref: '/assets/index-x.js', preloadHrefs: preload ? preload.split(' ') : [] }).replace(/^<script[^>]*>|<\/script>$/g, ''), box);
  up = true;
  if (tapped) box.__alPendingDemo = true;
  const entry = added.find((el) => el.type === 'module');
  assert.equal(entry.src, '/assets/index-x.js');
  const settle = () => new Promise((next) => { setImmediate(next); });
  return {
    went, kept, later, asked,
    fail: async () => { entry.onerror(); await settle(); },
    next: async () => { later.shift()(); await settle(); },
  };
}

test('the entry file is gone: the page loads the current version once, together with the parts that load later', async () => {
  const page1 = boot();
  await page1.fail();
  await page1.fail();
  assert.deepEqual(page1.went, ['reload']);
  const page2 = boot({ kept: page1.kept });
  await page2.fail();
  await page2.next();
  assert.deepEqual(page2.went, [], 'not twice within a minute');
  page2.kept.al_current_version_at = String(Date.now() - 61_000);
  await page2.next();
  assert.deepEqual(page2.went, ['reload'], 'but a page without its start file does not stay dead either');
  assert.equal(loadCurrentVersion('', page({ storage: page1.kept })), false);
});

test('the entry file did not come because the connection was gone: the page waits for it instead of loading into nothing', async () => {
  const lost = boot({ answers: [noConnection, reached, () => reply(522), reached], preload: '/assets/RepsApp-y.js' });
  await lost.fail();
  assert.deepEqual(lost.went, []);
  assert.deepEqual(lost.asked, ['/assets/RepsApp-y.js', '/assets/index-x.js']);
  await lost.next();
  assert.deepEqual(lost.went, []);
  await lost.next();
  assert.deepEqual(lost.went, ['reload']);
  const never = boot({ answers: Array(60).fill(noConnection) });
  await never.fail();
  let looks = 0;
  while (never.later.length) { await never.next(); looks += 1; }
  assert.equal(looks, 40);
  assert.deepEqual(never.went, []);
});

test('the entry file is gone while somebody types into a form of the page itself: nothing is taken away', async () => {
  const typing = [field('text', 'Best Cars'), field('hidden', 'x')];
  const form = boot({ pathname: '/dealership-websites/', fields: typing });
  await form.fail();
  assert.deepEqual(form.went, []);
  typing[0].value = '';
  await form.next();
  assert.deepEqual(form.went, ['reload']);
});

test('the entry file is gone and a demo button was tapped: the page comes back with the form open and its whole address', async () => {
  const home = boot({ search: '?utm_source=fb&fbclid=1', hash: '#pricing', tapped: true });
  await home.fail();
  assert.deepEqual(home.went, ['/?utm_source=fb&fbclid=1&demo=1#pricing']);
  const other = boot({ pathname: '/car-salespeople/', tapped: true });
  await other.fail();
  assert.deepEqual(other.went, ['/car-salespeople/?demo=1']);
});

test('every page with a demo button of its own opens the form on arrival', () => {
  const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
  assert.match(main, /if \(opensOnArrival\(\)\) window\.__alPendingDemo = true/);
  assert.ok(main.indexOf('opensOnArrival())') < main.indexOf('pageView()\n') || main.indexOf('opensOnArrival())') < main.lastIndexOf('pageView()'));
  for (const file of ['src/App.jsx', 'src/reps/RepsApp.jsx', 'src/team/TeamApp.jsx', 'src/team-free/TeamFreeApp.jsx']) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.match(text, /if \(!window\.__alPendingDemo\) return undefined;/, file);
    assert.match(text, /\{ url: addressWithDemoForm, without: CloseAgain \}/, file);
  }
});
