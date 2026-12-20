/**
 * Registers public/sw.js so the website can be installed as a desktop or
 * phone app (Chrome/Edge "Install app", Safari "Add to Dock") and still opens
 * without internet. The worker sits next to manifest.json, so it works under
 * a sub-path such as /yaad-karo/ too.
 */
export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (location.hostname === 'localhost') return;
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')?.href;
  if (!manifest) return;
  const base = new URL('.', manifest);
  navigator.serviceWorker.register(new URL('sw.js', base).href, { scope: base.pathname }).catch(() => undefined);
}
