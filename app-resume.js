
// A home-screen launch can resume an existing document without navigating.
if (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) {
  const loadedAt = Date.parse(document.lastModified);
  const pageUrl = new URL(location.href);
  pageUrl.hash = '';
  const key = 'naya-refresh:' + pageUrl.pathname;
  let checking = false;
  const edits = new Set();
  const markDirty = ({target}) => {
    if (target.matches('input, textarea, select')) edits.add(target);
  };
  document.addEventListener('input', markDirty);
  document.addEventListener('change', markDirty);
  function busy() {
    return document.visibilityState !== 'visible' ||
      [...edits].some(el => el.isConnected && el.value && el.value !== el.defaultValue) ||
      document.querySelector('dialog[open], #cartDrawer.open, #contactPopup.open, #mainMenu.open, input:focus, textarea:focus, select:focus') ||
      [...document.querySelectorAll('video')].some(v => !v.paused);
  }
  async function checkForUpdate() {
    if (checking || busy() || !navigator.onLine) return;
    checking = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const fresh = {cache:'reload', signal:controller.signal, mode:'same-origin'};
    try {
      const response = await fetch(pageUrl, {...fresh, method:'HEAD'});
      if (!response.ok || response.redirected) return;
      const modified = Date.parse(response.headers.get('last-modified'));
      const version = response.headers.get('etag') || response.headers.get('last-modified');
      if (!version) return;
      const previous = sessionStorage.getItem(key);
      if (previous === version) return;
      if (!previous && !(modified > loadedAt)) {
        sessionStorage.setItem(key, version);
        return;
      }
      if (busy()) return;
      // Revalidate unchanged asset URLs too, without clearing cart or login data.
      const files = new Set([pageUrl.href]);
      for (const el of document.querySelectorAll('link[rel="stylesheet"][href],script[src]')) {
        const url = new URL(el.href || el.src);
        if (url.origin === location.origin) files.add(url.href);
      }
      for (const entry of performance.getEntriesByType('resource')) {
        const url = new URL(entry.name);
        if (url.origin === location.origin && /\.m?js$/.test(url.pathname)) files.add(url.href);
      }
      await Promise.all([...files].map(async file => {
        const r = await fetch(file, fresh);
        if (!r.ok || r.redirected) throw Error('Update unavailable');
        await r.arrayBuffer();
      }));
      if (busy()) return;
      sessionStorage.setItem(key, version);
      location.reload();
    } catch {
      // Keep the usable page if connectivity or storage is unavailable.
    } finally {
      clearTimeout(timer);
      checking = false;
    }
  }
  document.addEventListener('visibilitychange', checkForUpdate);
  window.addEventListener('pageshow', checkForUpdate);
  window.addEventListener('online', checkForUpdate);
  if (document.readyState === 'complete') checkForUpdate();
}
