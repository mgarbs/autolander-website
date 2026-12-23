// The download page (public/download/setup/ + public/al-download-setup.js): which file a computer gets, and the
// one extra step on a Mac. AutoLander opened straight from the Mac download window can never update itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';

async function openPage(search, navigator, missing = '') {
  const script = await readFile(new URL('../public/al-download-setup.js', import.meta.url), 'utf8');
  const elements = new Map(); const clicks = [];
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, { hidden: id === 'mac-steps', textContent: '', removeAttribute() {}, click() { clicks.push(this.href); } });
    return elements.get(id);
  };
  vm.runInNewContext(script, { URL, URLSearchParams, Date, AbortController, setTimeout, clearTimeout, navigator,
    document: { cookie: '', getElementById: (id) => (id === missing ? null : element(id)) },
    window: { location: { search, origin: 'https://autolander.ai' }, localStorage: { getItem: () => null, setItem() {} } },
    fetch: async () => { throw new Error('offline'); },
  });
  return { file: element('download').href.split('/').pop(), label: element('download').textContent, macStepsHidden: element('mac-steps').hidden, clicks };
}

test('a Mac that opens autolander.ai/download is offered the Mac file', async () => {
  const page = await openPage('?open=1', { userAgent: MAC, maxTouchPoints: 0 });
  assert.equal(page.file, 'AutoLander-Mac.dmg');
  assert.equal(page.label, 'Download for Mac');
  assert.equal(page.clicks.length, 0, 'open=1 never starts a download by itself');
});

test('a Windows computer, a phone and a tablet keep the Windows file', async () => {
  for (const navigator of [{ userAgent: WINDOWS, maxTouchPoints: 0 }, { userAgent: IPHONE, maxTouchPoints: 5 },
    { userAgent: MAC, maxTouchPoints: 5 }, {}]) {
    assert.equal((await openPage('?open=1', navigator)).file, 'AutoLander-Setup.exe');
  }
});

test('the system named in the address wins over the browser', async () => {
  assert.equal((await openPage('?os=windows&open=1', { userAgent: MAC, maxTouchPoints: 0 })).file, 'AutoLander-Setup.exe');
  assert.equal((await openPage('?os=mac&open=1', { userAgent: WINDOWS, maxTouchPoints: 0 })).file, 'AutoLander-Mac.dmg');
});

test('only the Mac file comes with the Applications step', async () => {
  assert.equal((await openPage('?os=mac', { userAgent: MAC, maxTouchPoints: 0 })).macStepsHidden, false);
  assert.equal((await openPage('?os=windows', { userAgent: WINDOWS, maxTouchPoints: 0 })).macStepsHidden, true);
  assert.equal((await openPage('?os=linux', { userAgent: WINDOWS, maxTouchPoints: 0 })).macStepsHidden, true);
  const html = await readFile(new URL('../public/download/setup/index.html', import.meta.url), 'utf8');
  const step = html.match(/<p id="mac-steps" hidden>([\s\S]*?)<\/p>/);
  assert.ok(step, 'the step is in the page and hidden until the Mac file is offered');
  assert.match(step[1].replace(/<[^>]+>/g, ''), /drag AutoLander onto the Applications folder/);
});

test('a browser that still holds the page without the Mac line starts the download all the same', async () => {
  const page = await openPage('?os=mac', { userAgent: MAC, maxTouchPoints: 0 }, 'mac-steps');
  assert.equal(page.clicks.length, 1);
  assert.match(page.clicks[0], /AutoLander-Mac\.dmg$/);
});
