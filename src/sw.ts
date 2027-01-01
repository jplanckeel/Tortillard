// Service worker : garde toute l'application sur l'appareil pour jouer sans connexion.
// VERSION et FICHIERS sont remplis au moment du build, voir vite.config.ts.
declare const VERSION: string;
declare const FICHIERS: string[];
const sw = self as unknown as ServiceWorkerGlobalScope;

const CACHE = 'tortillard-' + VERSION;
// Sans ignoreVary, un serveur qui répond « Vary: Origin » rend les scripts gardés introuvables.
const GARDE = { cacheName: CACHE, ignoreVary: true };
const ATTENTE = 3000;

sw.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      // Les fichiers de /assets/ ont une empreinte dans leur nom : ceux que la page vient de charger resservent.
      .then((c) =>
        c.addAll(
          FICHIERS.map((f) => new Request(f, { cache: f.startsWith('/assets/') ? 'default' : 'reload' })),
        ),
      )
      .then(() => sw.skipWaiting()),
  );
});

sw.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((l) =>
        Promise.all(l.filter((k) => k.startsWith('tortillard-') && k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => sw.clients.claim()),
  );
});

// La page vient du réseau pour rester à jour, ou de l'appareil si le réseau manque ou traîne.
async function page(req: Request): Promise<Response> {
  const garde = () => caches.match('/', GARDE);
  const reseau = fetch(req);
  reseau.catch(() => {});
  try {
    const r = await Promise.race([
      reseau,
      new Promise<never>((_, non) => setTimeout(() => non(new Error('trop lent')), ATTENTE)),
    ]);
    if (r.status < 500) return r;
    return (await garde()) || r;
  } catch {
    return (await garde()) || reseau;
  }
}

sw.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  // Seule l'application est gardée : les autres pages du site passent directement par le réseau.
  if (request.mode === 'navigate') {
    if (url.pathname === '/') e.respondWith(page(request));
  } else e.respondWith(caches.match(request, GARDE).then((r) => r || fetch(request)));
});
