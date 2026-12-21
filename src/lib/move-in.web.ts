/**
 * Arrival half of the move from 21f2001553.github.io/yaad-karo to
 * visist-t.github.io/yaad-karo (the old address runs scripts/moved-site/move.js).
 * The old page puts the visitor's saved data in the #fragment, which never
 * reaches a server. Here it is copied into this browser's storage before the
 * app reads it, without overwriting anything already saved at this address,
 * and the fragment is removed (a family invite code is put back).
 *
 * Imported for its side effect at the very top of the root layout.
 */
function importMovedData() {
  if (typeof window === 'undefined' || !window.location.hash.startsWith('#yk-move=')) return;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const packed = params.get('yk-move') ?? '';
  const original = params.get('h');
  try {
    const b64 = packed.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '='));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
      if (!key.startsWith('yaadkaro') || typeof value !== 'string') continue;
      if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, value);
    }
  } catch {
    // A damaged link just means nothing is imported; the app opens as usual.
  }
  const clean = () => {
    if (!window.location.hash.startsWith('#yk-move=')) return;
    const url = window.location.pathname + window.location.search + (original ? `#${original}` : '');
    window.history.replaceState(window.history.state, '', url);
  };
  clean();
  // The router can put the address it started with back while it mounts, so
  // check again: the saved data must not stay in the address bar or in a copied link.
  for (const ms of [0, 300, 1000, 3000]) setTimeout(clean, ms);
}

importMovedData();

export {};
