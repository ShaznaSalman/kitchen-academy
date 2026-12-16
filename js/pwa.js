/* Install as an app and work offline (the service worker is sw.js).
   Pwa.canInstall / Pwa.installed / Pwa.ios / Pwa.install(); a 'pwa' event fires on window when any of them changes. */
const Pwa = (() => {
  let prompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const changed = () => dispatchEvent(new Event('pwa'));
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('offline mode unavailable', e)));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; changed() });
  addEventListener('appinstalled', () => { prompt = null; changed(); if (typeof toast === 'function') toast('Kitchen Academy is installed', '📲') });
  return {
    get canInstall() { return !!prompt }, get installed() { return standalone() },
    get ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone() },
    async install() { if (!prompt) return false; prompt.prompt(); const r = await prompt.userChoice; prompt = null; changed(); return r.outcome === 'accepted' }
  };
})();
