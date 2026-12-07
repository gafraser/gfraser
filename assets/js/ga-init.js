// Google Analytics 4 bootstrap, loaded as an external file so the site's
// Content Security Policy can forbid inline scripts. The measurement ID comes
// from the data-ga-id attribute set in layouts/partials/custom-head.html.
(function () {
  "use strict";
  var el = document.currentScript;
  var id = el && el.getAttribute("data-ga-id");
  if (!id) return;
  // Respect the browser's Do Not Track / Global Privacy Control signals.
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", id);
})();
