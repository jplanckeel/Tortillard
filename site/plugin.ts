// Après le build de l'application : écrit les pages publiques, leurs images, robots.txt et sitemap.xml.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, type Plugin } from 'vite';
import { manquantes, mentions } from './mentions.ts';

// Adresse publique sans barre finale. Vide tant que le nom de domaine n'est pas choisi.
export function adresse(v = process.env.SITE_URL) {
  if (!v) return '';
  const u = new URL(v);
  if (!/^https?:$/.test(u.protocol) || u.pathname !== '/' || u.search || u.hash)
    throw new Error(`SITE_URL doit ressembler à https://exemple.fr, reçu : ${v}`);
  return u.origin;
}
const police = (fichiers: string[], nom: string, famille: string, graisse: number) => {
  const f = fichiers.find((n) => n.startsWith(nom) && n.endsWith('.woff2'));
  if (!f) throw new Error(`Police absente du build : ${nom}`);
  return `@font-face{font-family:'${famille}';font-weight:${graisse};font-display:swap;src:url(/assets/${f}) format('woff2')}`;
};

export default function site(): Plugin {
  let racine: string, sortie: string, echec: Error | undefined;
  return {
    name: 'tortillard-pages',
    apply: 'build',
    configResolved(c) {
      racine = c.root;
      sortie = join(c.root, c.build.outDir);
    },
    buildEnd(erreur) {
      echec = erreur;
    },
    async closeBundle() {
      if (echec) return;
      const url = adresse(),
        legal = mentions(),
        trous = manquantes(legal),
        ecrire = async (chemin: string, contenu: string | Uint8Array) => {
          const f = join(sortie, chemin);
          await mkdir(dirname(f), { recursive: true });
          await writeFile(f, contenu);
        },
        polices = await readdir(join(sortie, 'assets')),
        css =
          police(polices, 'bagel-fat-one-latin-400', 'Bagel Fat One', 400) +
          police(polices, 'figtree-latin-500', 'Figtree', 500) +
          police(polices, 'figtree-latin-700', 'Figtree', 700) +
          (await readFile(join(racine, 'site/style.css'), 'utf8')),
        serveur = await createServer({
          root: racine,
          configFile: false,
          plugins: [react()],
          appType: 'custom',
          logLevel: 'error',
          optimizeDeps: { noDiscovery: true },
          server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        });
      try {
        const { pages } = (await serveur.ssrLoadModule('/site/pages.tsx')) as typeof import('./pages.tsx'),
          { affiche } = (await serveur.ssrLoadModule('/site/image.ts')) as typeof import('./image.ts'),
          { Resvg } = await import('@resvg/resvg-js'),
          p = pages({ site: url, css, mentions: legal });
        for (const [chemin, html] of Object.entries(p.indexees)) await ecrire(chemin + 'index.html', html);
        await ecrire('404.html', p.perdue);
        for (const [chemin, c] of p.images) await ecrire(chemin, new Resvg(affiche(c)).render().asPng());

        const index = await readFile(join(sortie, 'index.html'), 'utf8'),
          complet = index
            .replace('</head>', () => p.tete + '</head>')
            .replace('<div id="root"></div>', () => `<div id="root">${p.accueil}</div>`);
        if (!complet.includes(p.accueil)) throw new Error('index.html : <div id="root"></div> introuvable');
        await ecrire('index.html', complet);

        // Tous les robots sont admis, y compris ceux des assistants IA.
        await ecrire(
          'robots.txt',
          'User-agent: *\nAllow: /\n' + (url ? `\nSitemap: ${url}/sitemap.xml\n` : ''),
        );
        if (url)
          await ecrire(
            'sitemap.xml',
            '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
              ['/', ...Object.keys(p.indexees)].map((c) => `<url><loc>${url}${c}</loc></url>\n`).join('') +
              '</urlset>\n',
          );
        if (trous.length)
          this.warn(`Mentions légales incomplètes, à remplir avant la mise en ligne : ${trous.join(', ')}.`);
        if (!url)
          this.warn('SITE_URL absent : pas de sitemap.xml, ni adresse canonique, ni image de partage.');
      } finally {
        await serveur.close();
      }
    },
  };
}
