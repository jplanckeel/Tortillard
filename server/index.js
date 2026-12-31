// Serveur unique : fichiers de l'application, API du bac et serveur MCP.
import { createReadStream } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { NAMES, SETS } from '../shared/data.js';
import { creerMcp } from './mcp.js';
import { ouvrirStore } from './store.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};
const ENTETES = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
};
const TAILLE_MAX = 64 * 1024;
const cles = (liste) => Object.fromEntries(liste.map((k) => [k, null]));
const Bac = z.object({
  sets: z.record(z.string(), z.union([z.literal(0), z.literal(1)])),
  extra: z.record(z.string(), z.number().int().min(-99).max(99)),
});
const COFFRETS = cles(SETS.map((s) => s.id)),
  PIECES = cles(Object.keys(NAMES));
const garder = (o, connus) => Object.fromEntries(Object.entries(o).filter(([k]) => Object.hasOwn(connus, k)));

class Erreur extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

async function corps(req) {
  const morceaux = [];
  let n = 0;
  for await (const m of req) {
    n += m.length;
    if (n > TAILLE_MAX) throw new Erreur(413, 'Demande trop longue');
    morceaux.push(m);
  }
  try {
    return JSON.parse(Buffer.concat(morceaux).toString('utf8'));
  } catch {
    throw new Erreur(400, 'JSON illisible');
  }
}
async function lireBac(req) {
  const r = Bac.safeParse(await corps(req));
  if (!r.success) throw new Erreur(400, 'Bac invalide');
  return { sets: garder(r.data.sets, COFFRETS), extra: garder(r.data.extra, PIECES) };
}
const json = (res, statut, o) => {
  res.writeHead(statut, {
    ...ENTETES,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(o === undefined ? undefined : JSON.stringify(o));
};

export function creerServeur({ store, dist, creationsParHeure = 30 }) {
  // Limite de création de bacs, pour toute l'instance.
  let fenetre = 0,
    creations = 0;

  async function api(req, res, chemin) {
    if (chemin === '/api/sante') return json(res, 200, { ok: true });
    if (chemin === '/api/bac' && req.method === 'POST') {
      const heure = Math.floor(Date.now() / 36e5);
      if (heure !== fenetre) [fenetre, creations] = [heure, 0];
      if (++creations > creationsParHeure)
        throw new Erreur(429, 'Trop de bacs créés, réessaie dans une heure');
      return json(res, 201, { code: store.creer(await lireBac(req)) });
    }
    const bac = store.trouver((req.headers.authorization || '').replace(/^Bearer /, ''));
    if (!bac) throw new Erreur(404, 'Bac inconnu');
    if (chemin === '/api/bac') {
      if (req.method === 'GET')
        return json(res, 200, {
          sets: bac.sets,
          extra: bac.extra,
          lu: bac.lu,
          circuits: store.circuits(bac.id),
        });
      if (req.method === 'PUT') {
        store.ecrire(bac.id, await lireBac(req));
        return json(res, 200, { ok: true });
      }
      if (req.method === 'DELETE') {
        store.supprimer(bac.id);
        return json(res, 200, { ok: true });
      }
    }
    const m = chemin.match(/^\/api\/bac\/circuits\/([\w-]+)$/);
    if (m && req.method === 'DELETE') {
      if (!store.retirer(bac.id, m[1])) throw new Erreur(404, 'Circuit inconnu');
      return json(res, 200, { ok: true });
    }
    throw new Erreur(404, 'Adresse inconnue');
  }

  // Sans session : chaque demande de Claude est indépendante.
  async function mcp(req, res, code) {
    const bac = store.trouver(code);
    if (!bac) throw new Erreur(404, 'Bac inconnu');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      throw new Erreur(405, 'Méthode non acceptée');
    }
    const contenu = await corps(req),
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      }),
      srv = creerMcp(store, bac);
    res.on('close', () => {
      transport.close();
      srv.close();
    });
    await srv.connect(transport);
    await transport.handleRequest(req, res, contenu);
  }

  async function fichier(req, res, chemin) {
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new Erreur(405, 'Méthode non acceptée');
    if (chemin.startsWith('/.')) throw new Erreur(404, 'Adresse inconnue');
    let f = join(dist, normalize(chemin));
    const s = f.startsWith(dist) && (await stat(f).catch(() => null));
    if (!s || !s.isFile()) {
      if (extname(chemin)) throw new Erreur(404, 'Fichier inconnu');
      f = join(dist, 'index.html');
    }
    const { size } = await stat(f);
    res.writeHead(200, {
      ...ENTETES,
      'Content-Type': TYPES[extname(f)] || 'application/octet-stream',
      'Content-Length': size,
      'Cache-Control': chemin.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(f)
      .on('error', () => res.destroy())
      .pipe(res);
  }

  return createServer(async (req, res) => {
    try {
      let chemin;
      try {
        chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      } catch {
        throw new Erreur(400, 'Adresse illisible');
      }
      const m = chemin.match(/^\/mcp\/([\w-]+)$/);
      if (m) return await mcp(req, res, m[1]);
      if (chemin.startsWith('/api/')) return await api(req, res, chemin);
      if (chemin === '/mcp' || chemin.startsWith('/mcp/')) throw new Erreur(404, 'Adresse inconnue');
      return await fichier(req, res, chemin);
    } catch (e) {
      // Pas d'adresse dans les journaux : celle du MCP contient le code secret du bac.
      if (!e.statut) console.error(e);
      if (res.headersSent) return res.destroy();
      json(res, e.statut || 500, { erreur: e.statut ? e.message : 'Erreur du serveur' });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const racine = join(dirname(fileURLToPath(import.meta.url)), '..'),
    base = process.env.DONNEES || join(racine, 'donnees', 'tortillard.db'),
    port = Number(process.env.PORT || 8080);
  await mkdir(dirname(base), { recursive: true });
  const store = ouvrirStore(base),
    srv = creerServeur({ store, dist: join(racine, 'dist') });
  srv.listen(port, () => console.log(`Tortillard écoute sur le port ${port}`));
  for (const s of ['SIGTERM', 'SIGINT'])
    process.on(s, () => {
      srv.close(() => {
        store.fermer();
        process.exit(0);
      });
      srv.closeIdleConnections();
    });
}
