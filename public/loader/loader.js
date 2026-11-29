// First-load screen logic for the markup in public/index.html. A file of its own
// because the site's Content-Security-Policy (public/_headers) only runs scripts
// served by the site, not inline ones.
(function () {
  var node = document.getElementById('app-loader');
  var fail = document.getElementById('app-loader-fail');
  var reload = document.getElementById('app-loader-reload');
  /** Longest wait (ms) before the visitor is offered a reload instead of an endless skeleton. */
  var PATIENCE = 30000;

  function showFailure() {
    if (node.isConnected && fail) fail.hidden = false;
  }
  if (reload) reload.addEventListener('click', function () { window.location.reload(); });
  var timer = setTimeout(showFailure, PATIENCE);
  // One of the page's own scripts could not be downloaded: no point in waiting.
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target.tagName === 'SCRIPT' && /\/_expo\//.test(target.src || '')) showFailure();
  }, true);

  window.__loader = {
    /** Called the moment the app can draw: the skeleton fades out over the page, which is already rendering underneath. No waiting. */
    finish: function () {
      clearTimeout(timer);
      node.classList.add('is-done');
      setTimeout(function () { node.remove(); }, 260);
    },
  };
})();

// Starts the app only after the first picture is on screen. In the built page
// (see scripts/site-meta.mjs) the app's scripts are not in the HTML as <script>
// tags, only as preload hints, and the fonts are listed on this script's tag:
// both are downloaded in the background from the start, but nothing is run and
// no font competes for the line until the rooftop picture has been painted.
// On the dev server none of that is set up and this block does nothing.
(function () {
  var own = document.currentScript;
  var fonts = own && own.getAttribute('data-fonts') ? own.getAttribute('data-fonts').split(',') : [];
  var started = false;
  function boot() {
    if (started) return;
    started = true;
    fonts.forEach(function (href) {
      var link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      link.href = href;
      document.head.appendChild(link);
    });
    var hints = document.querySelectorAll('link[rel="preload"][as="script"][data-app]');
    for (var i = 0; i < hints.length; i++) {
      var script = document.createElement('script');
      script.src = hints[i].getAttribute('href');
      script.async = false; // keep their order
      document.body.appendChild(script);
    }
  }
  if (!document.querySelector('link[rel="preload"][as="script"][data-app]')) return;
  var soon = function () { setTimeout(boot, 0); };
  // Observing an unsupported entry type does not throw, it is silently ignored: ask first.
  var supported = window.PerformanceObserver && PerformanceObserver.supportedEntryTypes;
  try {
    if (!supported || supported.indexOf('largest-contentful-paint') === -1) throw new Error('no LCP observer');
    new PerformanceObserver(function (list) {
      if (list.getEntries().length) soon();
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (error) {
    // Browsers without that observer (Safari): two frames after the picture has loaded.
    var picture = document.querySelector('#app-loader .sk-scene img');
    var twoFrames = function () { requestAnimationFrame(function () { requestAnimationFrame(soon); }); };
    if (picture && !picture.complete) {
      picture.addEventListener('load', twoFrames);
      picture.addEventListener('error', boot);
    } else {
      twoFrames();
    }
  }
  // Never wait long for a picture: the app matters more.
  setTimeout(boot, 2500);
  // iOS Safari only applies :active (the pressed look in index.html) once the page listens for touches.
  document.addEventListener('touchstart', function () {}, { passive: true });
})();
