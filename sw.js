// Service worker del sito (catalogo, app, Journal, Mappa): ciò che si è aperto almeno una volta funziona anche senza rete.
// Stessa strategia della Quest (allenamento/sw.js), che ha il suo service worker: le sue pagine non passano di qui,
// i suoi moduli importati dalle pagine del sito sì.
// - file del sito: prima la rete (con la connessione si vede sempre la versione aggiornata), la copia solo se offline;
// - librerie su CDN con la versione nell'indirizzo: dalla cache, perché a parità di indirizzo non cambiano;
// - altre risorse dei CDN ammessi: dalla cache, aggiornate in background; tutto il resto passa senza copie.
// Si salvano solo risposte valide e leggibili (mai quelle opache: occupano molta quota e non passano i controlli
// di integrità), con un tetto al numero di risorse esterne.
// Per svuotare le copie sui dispositivi basta cambiare CACHE (v2: via le copie opache salvate dalla v1).
// Le librerie con integrity hanno "?sw2" in fondo all'indirizzo (stesso file sul CDN): così un dispositivo con ancora
// la v1 attiva non trova la vecchia copia opaca, che il browser scarterebbe, e le scarica di nuovo con CORS.
const CACHE = 'orfini-sito-v2';
const MAX_ESTERNE = 150;
const QUEST = '/allenamento/';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('orfini-sito-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const VERSIONATI = /^(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)$/;
const isVersioned = (url) => (VERSIONATI.test(url.hostname) && /@\d+\.\d+\.\d+/.test(url.pathname))
  || (url.hostname === 'cdnjs.cloudflare.com' && /\/\d+\.\d+\.\d+\//.test(url.pathname))
  || (url.hostname === 'cdn.tailwindcss.com' && /^\/\d+\.\d+\.\d+/.test(url.pathname));

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' }));
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    if (req.mode === 'navigate') return (await cache.match('/index.html')) || Response.error();
    throw err;
  }
}

const AMMESSI = /^(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|cdn\.tailwindcss\.com)$/;
// una copia vale se è leggibile; per Tailwind (senza CORS) la richiesta stessa è no-cors e la copia opaca è l'unica possibile
const valida = (req, res) => res.ok || (res.type === 'opaque' && req.mode === 'no-cors' && new URL(req.url).hostname === 'cdn.tailwindcss.com');
const usabile = (req, hit) => hit && !(hit.type === 'opaque' && req.mode !== 'no-cors');

async function salva(cache, req, res) {
  await cache.put(req, res);
  const esterne = (await cache.keys()).filter((k) => new URL(k.url).origin !== self.location.origin);
  for (const k of esterne.slice(0, Math.max(0, esterne.length - MAX_ESTERNE))) await cache.delete(k);
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (usabile(req, hit)) return hit;
  const res = await fetch(req);
  if (valida(req, res)) await salva(cache, req, res.clone());
  return res;
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const update = fetch(req).then(async (res) => { if (valida(req, res)) await salva(cache, req, res.clone()); return res; }).catch(() => hit);
  return usabile(req, hit) ? hit : update;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // le pagine della Quest hanno il loro service worker; i moduli della Quest importati dalle pagine del sito (AstroMath, Calcolo mentale, Arcade) li tiene questo
    if (url.pathname.startsWith(QUEST) && req.mode === 'navigate') return;
    e.respondWith(networkFirst(req));
  } else if (isVersioned(url)) {
    e.respondWith(cacheFirst(req));
  } else if (AMMESSI.test(url.hostname)) {
    e.respondWith(staleWhileRevalidate(req));
  }
});
