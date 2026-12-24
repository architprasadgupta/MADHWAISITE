/*
 * madhwai.site/v/MDV-XXXXXX: the link inside a MadhWai vendor's QR sticker.
 *
 * - App installed: the "Open" button (and one automatic try on Android) opens
 *   madhwai://v/MDV-XXXXXX in the app, which adds the vendor to favourites and
 *   shows its menu.
 * - No app: Google Play opens with referrer "cart=MDV-XXXXXX". After install the
 *   app reads it (Play Install Referrer) and adds this vendor after sign-up.
 *
 * Phones that have the app and verified madhwai.site (/.well-known/assetlinks.json)
 * never see this page: Android opens the app straight from the link.
 */
(function () {
  'use strict';

  // English / हिंदी toggle. English is the default; the choice is remembered.
  // Hindi text lives in each element's data-hi attribute (static, written in
  // 404.html); the English original is kept in data-en on first switch.
  var LANG_KEY = 'madhwai-lang';
  var titles = { en: 'MadhWai', hi: 'मधवाई' };

  function setLang(lang) {
    document.documentElement.lang = lang;
    var nodes = document.querySelectorAll('[data-hi]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-en') === null) el.setAttribute('data-en', el.innerHTML);
      el.innerHTML = el.getAttribute(lang === 'hi' ? 'data-hi' : 'data-en');
    }
    var badge = document.getElementById('play-badge');
    if (badge) {
      if (badge.getAttribute('data-src-en') === null) {
        badge.setAttribute('data-src-en', badge.getAttribute('src'));
        badge.setAttribute('data-alt-en', badge.getAttribute('alt'));
      }
      badge.src = badge.getAttribute(lang === 'hi' ? 'data-src-hi' : 'data-src-en');
      badge.alt = badge.getAttribute(lang === 'hi' ? 'data-alt-hi' : 'data-alt-en');
      badge.removeAttribute('width');
      badge.removeAttribute('height');
    }
    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].setAttribute('aria-pressed', String(buttons[j].getAttribute('data-set-lang') === lang));
    }
    titles.current = lang;
    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  }

  var toggles = document.querySelectorAll('[data-set-lang]');
  for (var t = 0; t < toggles.length; t++) {
    toggles[t].addEventListener('click', function () {
      setLang(this.getAttribute('data-set-lang'));
      if (titles.cart) document.title = titles[titles.current] + ' · #' + titles.cart;
    });
  }
  var saved = null;
  try { saved = window.localStorage.getItem(LANG_KEY); } catch (e) { saved = null; }
  if (saved === 'hi') setLang('hi');
  else titles.current = 'en';

  var PACKAGE = 'com.madhwai.app';
  // MDV- + 6 characters (Crockford base32, the last one is a check character).
  var match = /^\/v\/(?:%23|#)?MDV[-_ ]?([0-9A-HJKMNP-TV-Z]{6})\/?$/i.exec(window.location.pathname);

  var vendor = document.getElementById('vendor');
  var missing = document.getElementById('missing');

  if (!match) {
    missing.hidden = false;
    return;
  }

  var cartNumber = 'MDV-' + match[1].toUpperCase();
  var playUrl =
    'https://play.google.com/store/apps/details?id=' + PACKAGE +
    '&referrer=' + encodeURIComponent('cart=' + cartNumber);
  var isAndroid = /Android/i.test(navigator.userAgent);
  // Android: open the app if it is installed, otherwise Chrome goes to the Play link.
  var openUrl = isAndroid
    ? 'intent://v/' + cartNumber + '#Intent;scheme=madhwai;package=' + PACKAGE +
      ';S.browser_fallback_url=' + encodeURIComponent(playUrl) + ';end'
    : playUrl;

  titles.cart = cartNumber;
  document.title = titles[titles.current] + ' · #' + cartNumber;
  document.getElementById('cart-number').textContent = '#' + cartNumber;
  document.getElementById('open-app').href = openUrl;
  document.getElementById('get-app').href = playUrl;
  vendor.hidden = false;

  // One automatic try per visit, so "Back" from Play or the app does not loop.
  if (isAndroid) {
    var key = 'madhwai-opened-' + cartNumber;
    var tried = false;
    try {
      tried = window.sessionStorage.getItem(key) === '1';
      window.sessionStorage.setItem(key, '1');
    } catch (e) {
      tried = false;
    }
    if (!tried) window.location.href = openUrl;
  }
})();
