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

  document.title = 'MadhWai vendor #' + cartNumber;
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
