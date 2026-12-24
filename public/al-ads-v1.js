// Google's ads tag: puts this browser on our own list of website visitors, for our own Google ads.
// Loaded by al-tags-v1.js once the page is done, so never on admin, demo, download, onboarding or training pages.
// - Waits 5 more seconds, on /thank-you not at all (people who applied are left out of these ads).
// - Own data layer (alAds): nothing here reaches Google Analytics.
// - Sends this page and the one before without their query. Never on a pay page or right after one (the token in its address is private).
// - Global Privacy Control: the tag stays away.
// - EEA, UK and Switzerland: no ad cookie and no personalized ads, because we ask nobody for consent.
(function () { try {
  if (window.alAds) return;
  var id = 'AW-18463696686', pay = /\/pay(\/|$)/, layer = window.alAds = [];
  function ads() { layer.push(arguments); }
  window.setTimeout(function () { try {
    if ((window.navigator || {}).globalPrivacyControl || pay.test(location.pathname) || pay.test(document.referrer)) return;
    ads('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      region: 'AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK'.split(' ') });
    ads('js', new Date());
    ads('config', id, { page_location: location.origin + location.pathname, page_referrer: document.referrer.split(/[?#]/)[0], allow_enhanced_conversions: false });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id + '&l=alAds'; document.head.appendChild(s);
  } catch (e) {} }, /^\/thank-you/.test(location.pathname) ? 0 : 5000);
} catch (e) {} })();
