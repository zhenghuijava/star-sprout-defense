(function () {
  'use strict';

  let started = false;

  function boot() {
    if (started) return;
    started = true;
    const app = new Sprout.UI();
    window.starSprout = app;
    app.boot();

    let last = performance.now();
    let frameCount = 0;
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      frameCount += 1;
      app.tick(dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    window.addEventListener('beforeunload', () => {
      if (app.progress) app.saveProgress();
    });

    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      const disabled = new URLSearchParams(window.location.search).has('nosw');
      if (disabled) {
        navigator.serviceWorker.getRegistrations()
          .then((registrations) => Promise.all(registrations.map((item) => item.unregister())))
          .catch(() => {});
      } else {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('sw.js').catch(() => {
            // Offline support is a bonus; the game still runs from the network.
          });
        }, { once: true });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
