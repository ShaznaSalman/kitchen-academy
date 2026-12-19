/* Install as an app and work offline (the service worker is sw.js).
   Pwa.canInstall / Pwa.installed / Pwa.ios / Pwa.install(); a 'pwa' event fires on window when any of them changes. */
const Pwa = (() => {
  let prompt = null, reg = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const changed = () => dispatchEvent(new Event('pwa'));
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(r => { reg = r }).catch(e => console.warn('offline mode unavailable', e)));
  /* a new version took over while the app was open (on the very first visit there was nothing to replace) */
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => dispatchEvent(new Event('newversion')), { once: true });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; changed() });
  addEventListener('appinstalled', () => { prompt = null; changed(); if (typeof toast === 'function') toast('Kitchen Academy is installed', '📲') });
  return {
    check() { reg?.update().catch(() => {}) },/* is there a newer version? */
    get canInstall() { return !!prompt }, get installed() { return standalone() },
    get ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone() },
    async install() { if (!prompt) return false; prompt.prompt(); const r = await prompt.userChoice; prompt = null; changed(); return r.outcome === 'accepted' }
  };
})();
