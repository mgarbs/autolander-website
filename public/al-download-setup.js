(function () {
  'use strict';
  var params = new URLSearchParams(window.location.search);
  var downloads = { windows: ['AutoLander-Setup.exe', 'Windows'], mac: ['AutoLander-Mac.dmg', 'Mac'], linux: ['AutoLander-Linux.AppImage', 'Linux'] };
  // No system in the address (autolander.ai/download): ask the browser. An iPad also says Macintosh, but it has a touch screen.
  var browser = navigator.userAgent || '';
  var isIpad = /Macintosh/.test(browser) && navigator.maxTouchPoints > 1;
  var isMac = /Macintosh/.test(browser) && !isIpad;
  // AutoLander runs on a computer, and many dealers pay on their phone: a phone gets the address to open there, never an installer.
  // Same rule as isMobileDevice in src/pay/lib/next-steps.js. Not on a page a browser kept from before the phone part existed.
  var phoneView = document.getElementById('phone');
  var computerView = document.getElementById('computer');
  var onPhone = Boolean(phoneView && computerView) && (isIpad || /Android|iPhone|iPad|iPod|Mobile/i.test(browser));
  var platform = downloads[params.get('os')] || (isMac ? downloads.mac : downloads.windows);
  var download = document.getElementById('download');
  var url = new URL('https://github.com/mgarbs/autolander-releases/releases/latest/download/' + platform[0]);
  var eventId = params.get('fb_event_id') || '';
  if (/^[A-Za-z0-9_-]{1,100}$/.test(eventId)) url.searchParams.set('fb_event_id', eventId);
  download.href = url.href;
  download.textContent = 'Download for ' + platform[1];
  // Not on a page a browser kept from before this line existed.
  var macSteps = document.getElementById('mac-steps');
  if (macSteps) macSteps.hidden = platform !== downloads.mac;
  // Installed for everybody on the computer, an update needs a click on Windows' own question, and at night nobody is there.
  var windowsSteps = document.getElementById('windows-steps');
  if (windowsSteps) windowsSteps.hidden = platform !== downloads.windows;
  var openApp = document.getElementById('open-app');
  var status = document.getElementById('status');
  var validToken = function (value) { return typeof value === 'string' && value.length <= 8192 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value); };
  function stored(name) { try { return window.localStorage.getItem(name) || ''; } catch { return ''; } }
  function cookie(name) {
    try { var item = document.cookie.split('; ').find(function (part) { return part.indexOf(name + '=') === 0; }); return item ? decodeURIComponent(item.slice(name.length + 1)) : ''; } catch { return ''; }
  }
  function json(value) { try { return JSON.parse(value) || {}; } catch { return {}; } }
  var ref = /^[a-z0-9]{4,64}$/.test(params.get('ref') || '') ? params.get('ref') : '';
  function setAppLink(token) {
    var link = new URL('autolander://signup');
    if (ref) link.searchParams.set('ref', ref);
    if (validToken(token)) link.searchParams.set('attribution_token', token);
    openApp.href = link.href;
    openApp.removeAttribute('aria-disabled');
  }
  async function prepare() {
    var context = json(stored('al_signup_handoff_context'));
    var paid = json(cookie('al_attr'));
    if (!context.saved_at || Date.now() - context.saved_at > 300000) {
      context = { attribution: { fbp: cookie('_fbp'), fbc: cookie('_fbc'), utms: paid, firstTouch: paid, page: { landing_page: paid.landing_page || '', current_page: window.location.origin + '/', referrer: paid.referrer || '' } }, organic_attribution: json(stored('al_attrib')) };
    }
    context.previous_token = stored('al_signup_attribution_token');
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 7000);
    try {
      var response = await fetch('/api/attribution/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(context), signal: controller.signal });
      var result = await response.json();
      if (!response.ok || !validToken(result.token)) throw new Error('setup_unavailable');
      setAppLink(result.token);
      try { window.localStorage.setItem('al_signup_attribution_token', result.token); } catch { /* storage optional */ }
      status.textContent = 'Ready. No setup code is needed.';
    } catch {
      // Downloads and free signup remain available during a tracking outage.
      setAppLink('');
      status.textContent = 'You can still open AutoLander and sign up. Refresh this page if you want to try the automatic handoff again.';
    } finally { clearTimeout(timeout); }
  }
  function onComputer(start) {
    void prepare();
    if (start) {
      download.click();
      document.getElementById('download-status').textContent = 'If your download didn’t start, use the button below. Then install the app.';
    } else {
      var intro = document.getElementById('intro');
      if (intro) intro.textContent = 'Download the app, install it, then open it to create your account.';
      document.getElementById('download-status').textContent = 'Already installed? Continue below. Otherwise, download the app first.';
    }
  }
  function show(phone) { phoneView.hidden = !phone; computerView.hidden = phone; }
  if (!onPhone) onComputer(params.get('open') !== '1');
  else {
    show(true);
    var address = 'https://autolander.ai/download' + (ref ? '?ref=' + ref : '');
    document.getElementById('phone-ref-code').textContent = ref;
    document.getElementById('phone-ref').hidden = !ref;
    var sendLink = document.getElementById('send-link');
    sendLink.href = 'mailto:?subject=' + encodeURIComponent('AutoLander for my computer')
      + '&body=' + encodeURIComponent('Open this on your Windows PC or Mac to install AutoLander: ' + address);
    sendLink.addEventListener('click', function (event) {
      if (!navigator.share) return; // the e-mail opens
      event.preventDefault();
      navigator.share({ title: 'AutoLander', text: 'Open this on your computer to install AutoLander:', url: address }).catch(function () { /* closed without sending */ });
    });
    document.getElementById('show-computer').addEventListener('click', function (event) {
      event.preventDefault(); show(false); onComputer(false);
    });
  }
})();
