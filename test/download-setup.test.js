// The download page (public/download/setup/ + public/al-download-setup.js): which file a computer gets, the
// one extra step on a Mac (AutoLander opened straight from the Mac download window can never update itself),
// the one choice on Windows (installed for everybody, it stays closed after a night update until somebody clicks),
// and what a phone sees: AutoLander runs on a computer, and many dealers pay on their phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setImmediate } from 'node:timers';
import vm from 'node:vm';

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const PHONES = [{ userAgent: IPHONE, maxTouchPoints: 5 }, { userAgent: ANDROID, maxTouchPoints: 5 }, { userAgent: MAC, maxTouchPoints: 5 }];

async function openPage(search, navigator, missing = '') {
  const script = await readFile(new URL('../public/al-download-setup.js', import.meta.url), 'utf8');
  const elements = new Map(); const clicks = [];
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, { hidden: ['mac-steps', 'windows-steps', 'phone', 'phone-ref'].includes(id), textContent: '', on: {}, removeAttribute() {},
      addEventListener(type, run) { this.on[type] = run; }, click() { clicks.push(this.href); } });
    return elements.get(id);
  };
  const asked = [];
  vm.runInNewContext(script, { URL, URLSearchParams, Date, AbortController, setTimeout, clearTimeout, navigator,
    document: { cookie: '', getElementById: (id) => (missing.split(' ').includes(id) ? null : element(id)) },
    window: { location: { search, origin: 'https://autolander.ai' }, localStorage: { getItem: () => null, setItem() {} } },
    fetch: async (address) => { asked.push(address); throw new Error('offline'); },
  });
  const tap = (id) => { let stopped = false; element(id).on.click({ preventDefault() { stopped = true; } }); return stopped; };
  return { element, tap, asked, file: element('download').href.split('/').pop(), label: element('download').textContent, macStepsHidden: element('mac-steps').hidden, windowsStepsHidden: element('windows-steps').hidden, clicks };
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

test('only the Windows file comes with the words about the installer\'s question', async () => {
  assert.equal((await openPage('?os=windows', { userAgent: WINDOWS, maxTouchPoints: 0 })).windowsStepsHidden, false);
  assert.equal((await openPage('?open=1', { userAgent: WINDOWS, maxTouchPoints: 0 })).windowsStepsHidden, false);
  assert.equal((await openPage('?os=mac', { userAgent: MAC, maxTouchPoints: 0 })).windowsStepsHidden, true);
  assert.equal((await openPage('?os=linux', { userAgent: WINDOWS, maxTouchPoints: 0 })).windowsStepsHidden, true);
  const html = await readFile(new URL('../public/download/setup/index.html', import.meta.url), 'utf8');
  const step = html.match(/<p id="windows-steps" hidden>([\s\S]*?)<\/p>/);
  assert.ok(step, 'the step is in the page and hidden until the Windows file is offered');
  const words = step[1].replace(/<[^>]+>/g, '');
  assert.match(words, /Only for me/, 'the words of the installer itself');
  assert.match(words, /update itself/, 'and why');
});

test('a browser that still holds the page without the Mac or the Windows line starts the download all the same', async () => {
  const page = await openPage('?os=mac', { userAgent: MAC, maxTouchPoints: 0 }, 'mac-steps windows-steps');
  assert.equal(page.clicks.length, 1);
  assert.match(page.clicks[0], /AutoLander-Mac\.dmg$/);
  const windows = await openPage('?os=windows', { userAgent: WINDOWS, maxTouchPoints: 0 }, 'mac-steps windows-steps');
  assert.equal(windows.clicks.length, 1);
  assert.match(windows.clicks[0], /AutoLander-Setup\.exe$/);
});

test('a phone or tablet is told to go to a computer, whatever system the link names, and nothing downloads by itself', async () => {
  for (const navigator of PHONES) for (const search of ['?os=mac&open=1', '?os=linux&open=1', '?os=mac', '?open=1', '']) {
    const page = await openPage(search, navigator);
    assert.equal(page.element('phone').hidden, false, `${search} on ${navigator.userAgent.slice(13, 30)}`);
    assert.equal(page.element('computer').hidden, true);
    assert.equal(page.clicks.length, 0, 'no installer lands on a phone');
    assert.equal(page.asked.length, 0, 'no sign-up code is made for a device that cannot open the app');
  }
});

test('a computer sees the page as before', async () => {
  for (const navigator of [{ userAgent: WINDOWS, maxTouchPoints: 0 }, { userAgent: WINDOWS, maxTouchPoints: 10 }, { userAgent: MAC, maxTouchPoints: 0 }, {}]) {
    const page = await openPage('?os=windows', navigator);
    assert.equal(page.element('phone').hidden, true);
    assert.notEqual(page.element('computer').hidden, true);
    assert.equal(page.clicks.length, 1);
    assert.equal(page.asked.length, 1);
  }
});

test('the button sends the address to the computer: the share window where the phone has one, else an e-mail', async () => {
  const mail = await openPage('?os=mac&open=1', PHONES[0]);
  const link = new URL(mail.element('send-link').href);
  assert.equal(link.protocol, 'mailto:');
  assert.equal(link.pathname, '', 'the dealer picks the address');
  assert.match(link.searchParams.get('body'), /https:\/\/autolander\.ai\/download$/);
  assert.doesNotMatch(mail.element('send-link').href, /\+/, 'mail apps show a plus sign as a plus sign');
  assert.equal(mail.tap('send-link'), false, 'without a share window the e-mail opens');

  const shared = [];
  const phone = await openPage('?ref=dealer123&open=1', { ...PHONES[1], share: async (what) => { shared.push(what); throw new Error('closed by the dealer'); } });
  assert.equal(phone.tap('send-link'), true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(shared.length, 1);
  assert.equal(shared[0].url, 'https://autolander.ai/download?ref=dealer123', 'the referral goes along');
  assert.equal((await openPage('?ref=NOT%20VALID&open=1', PHONES[0])).element('send-link').href.includes('NOT'), false);
});

test('a referred friend sees the code on the phone, because an address typed on the computer does not carry it', async () => {
  const page = await openPage('?os=mac&ref=dealer123', PHONES[0]);
  assert.equal(page.element('phone-ref').hidden, false);
  assert.equal(page.element('phone-ref-code').textContent, 'dealer123');
  for (const search of ['?open=1', '?ref=NOT%20VALID&open=1']) assert.equal((await openPage(search, PHONES[0])).element('phone-ref').hidden, true);
  assert.equal((await openPage('?ref=dealer123', { userAgent: WINDOWS, maxTouchPoints: 0 })).element('phone-ref').hidden, true, 'on a computer the code goes along by itself');
});

test('somebody we took for a phone by mistake gets the download with one tap', async () => {
  const page = await openPage('?os=windows', PHONES[2]);
  assert.equal(page.tap('show-computer'), true);
  assert.equal(page.element('phone').hidden, true);
  assert.equal(page.element('computer').hidden, false);
  assert.equal(page.clicks.length, 0, 'the button is there, nothing starts by itself');
  assert.equal(page.asked.length, 1);
  assert.match(page.element('download-status').textContent, /download the app first/);
});

test('the page says that a download is starting only when one is', async () => {
  const computer = { userAgent: WINDOWS, maxTouchPoints: 0 };
  assert.equal((await openPage('?os=windows', computer)).element('intro').textContent, '', 'the sentence in the page stays');
  for (const page of [await openPage('?open=1', computer), await openPage('', PHONES[0]).then((p) => { p.tap('show-computer'); return p; })]) {
    assert.match(page.element('intro').textContent, /^Download the app, install it, then open it/);
  }
  const html = await readFile(new URL('../public/download/setup/index.html', import.meta.url), 'utf8');
  assert.match(html, /<p id="intro">Your download is starting\./);
});

test('a phone that still holds the page without the phone part keeps the old way', async () => {
  const page = await openPage('?os=mac&open=1', PHONES[0], 'phone computer send-link show-computer intro');
  assert.equal(page.clicks.length, 0);
  assert.equal(page.file, 'AutoLander-Mac.dmg');
});

test('the phone part of the page says what runs where, and with which e-mail', async () => {
  const html = await readFile(new URL('../public/download/setup/index.html', import.meta.url), 'utf8');
  const part = html.match(/<div id="phone" hidden>([\s\S]*?)<\/div>/);
  assert.ok(part, 'hidden until a phone opens the page');
  const words = part[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  assert.match(words, /Windows PC or a Mac/);
  assert.match(words, /autolander\.ai\/download/);
  assert.match(words, /the e-mail you paid with/);
  assert.match(html, /<div id="computer">[\s\S]*id="download"[\s\S]*id="open-app"[\s\S]*<\/div>/);
});
