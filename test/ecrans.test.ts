// Les écrans et les pages publiques, rendus en HTML par Vite et React, sans navigateur.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer, type ViteDevServer } from 'vite';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { chemin } from '../site/contenu.ts';
import { mentions } from '../site/mentions.ts';
import type AppType from '../src/App.tsx';
import type { Etat } from '../src/App.tsx';
import { empreinte } from '../src/album.ts';
import { circuit } from './aide.ts';

let vite: ViteDevServer, App: typeof AppType, pages: (typeof import('../site/pages.tsx'))['pages'];
before(async () => {
  globalThis.matchMedia = () => ({ matches: false }) as MediaQueryList;
  vite = await createServer({
    configFile: false,
    plugins: [react()],
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  App = (await vite.ssrLoadModule('/src/App.tsx')).default;
  ({ pages } = (await vite.ssrLoadModule('/site/pages.tsx')) as typeof import('../site/pages.tsx'));
});
after(() => vite.close());

// L'application telle qu'elle s'affiche dans l'état donné.
const rendre = (o: Partial<Etat>) =>
  renderToStaticMarkup(
    createElement(
      class extends App {
        constructor(p: object) {
          super(p);
          this.state = { ...this.state, ...o };
        }
      },
    ),
  );
const propre = (html: string) => assert.doesNotMatch(html, />(undefined|NaN|null|\[object)|"[^"]*\bNaN\b/);

for (const screen of ['splash', 'home', 'detail', 'build', 'play', 'bac', 'trains', 'album'] as const)
  for (const [W, H] of [
    [390, 844],
    [844, 390],
    [1280, 800],
  ])
    test(`l’écran ${screen} s’affiche en ${W} × ${H}`, () => {
      const html = rendre({
        screen,
        W,
        H,
        pret: true,
        sets: { cha: 1 },
        trains: TRAINS,
        piste: ['t1'],
        step: 2,
      });
      propre(html);
      if (screen !== 'splash') assert.match(html, new RegExp(`data-ecran="${screen}"`));
    });
for (const trains of [TRAINS, []])
  test(`la cabine s’affiche ${trains.length ? 'pour le train choisi' : 'sans aucun train dans la collection'}`, () => {
    const html = rendre({
      screen: 'play',
      cabine: true,
      pret: true,
      trains,
      piste: trains.slice(0, 2).map((t) => t.id),
      pilote: trains[1]?.id ?? null,
    });
    propre(html);
    const cabine = html.slice(html.indexOf('data-ecran="cabine"'));
    assert.match(cabine, /Descendre/);
    // On change de train sans descendre, même quand trois trains roulent déjà.
    for (const t of trains) assert.ok(cabine.includes(`aria-label="Conduire : ${t.n}"`), t.n);
    assert.doesNotMatch(cabine.slice(0, cabine.indexOf('Sens de marche')), /disabled/);
    assert.ok(cabine.includes(trains[1]?.n ?? 'Locomotive'));
  });
test('la fiche de chaque circuit porte son nom et ses missions', () => {
  CIRCUITS.forEach((c, i) => {
    const html = rendre({ screen: 'detail', i, tab: 'm', pret: true });
    propre(html);
    assert.ok(html.includes(c.flat), c.flat);
  });
});
test('la fiche d’un circuit fait rouler le train sans passer par le montage', () => {
  const html = rendre({ screen: 'detail', pret: true });
  assert.match(html, />Faire rouler<\/button><button[^>]*>(On construit|Essayer le montage)</);
});
test('un circuit de la famille s’affiche après ceux de l’application', () => {
  const m = 'EEEEEEEE'.split('').map((t) => ({ t, s: 1 })),
    html = rendre({
      screen: 'detail',
      i: CIRCUITS.length,
      persos: [{ id: 'm1', nom: 'Rond de Léo', ton: 'bleu', m }],
    });
  propre(html);
  assert.ok(html.includes('Rond de Léo'));
});
test('l’album montre ses circuits, sa fiche avec le diplôme et son formulaire', () => {
  // Un circuit supprimé depuis : le souvenir suffit à tout afficher.
  const c = { ...empreinte(circuit('huit')), id: 'disparu', nom: 'Rond de Léo' },
    album = [{ id: 'a', date: '2027-01-01', enfants: 'Léo', c }];
  let html = rendre({ screen: 'album', album });
  propre(html);
  assert.ok(html.includes('Rond de Léo') && html.includes('1er janvier 2027'));
  html = rendre({ screen: 'album', album, souvenir: album[0] });
  propre(html);
  assert.match(html, /<option value="disparu"[^>]*>Rond de Léo/);
  assert.match(rendre({ screen: 'album', etatAlbum: 'refus' }), /navigation privée/);
});
test('la première visite demande les coffrets', () => {
  assert.match(rendre({ screen: 'home', accueil: {} }), /Quels coffrets as-tu/);
});

test('une page publique par circuit, avec son titre, son lien et ses données structurées', () => {
  const p = pages({ site: 'https://exemple.fr', css: '', mentions: mentions({}) });
  for (const c of CIRCUITS) {
    const html = p.indexees[chemin(c)];
    assert.ok(html, c.flat);
    propre(html);
    assert.ok(html.includes(c.flat) && html.includes(`/?circuit=${c.id}`), c.flat);
  }
  const titres = Object.values(p.indexees).map((h) => /<title>(.*?)<\/title>/.exec(h)?.[1]);
  assert.equal(new Set(titres).size, titres.length);
  for (const h of [...Object.values(p.indexees), p.perdue, p.tete])
    for (const [, json] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))
      JSON.parse(json);
  assert.ok(p.indexees[chemin(circuit('huit'))].includes('https://exemple.fr' + chemin(circuit('huit'))));
});
test('chaque lien interne des pages publiques mène à une page qui existe', () => {
  const p = pages({ site: '', css: '', mentions: mentions({}) }),
    connues = new Set(['/', ...Object.keys(p.indexees)]);
  for (const [page, h] of Object.entries(p.indexees))
    for (const [, l] of h.matchAll(/<a [^>]*?href="(\/[^"#?]*)/g))
      assert.ok(connues.has(l) || !l.endsWith('/'), `${page} : ${l}`);
});
test('les pages publiques respectent la politique de sécurité de nginx.conf', () => {
  const p = pages({ site: 'https://exemple.fr', css: '', mentions: mentions({}) });
  for (const h of [...Object.values(p.indexees), p.perdue, p.tete, p.accueil]) {
    // Aucun script écrit dans la page, hors données structurées, ni ressource d'un autre site.
    for (const [balise] of h.matchAll(/<script[^>]*>/g)) assert.match(balise, /application\/ld\+json/);
    assert.doesNotMatch(h, /<[^>]+\son[a-z]+=/);
    assert.doesNotMatch(h, /<(img|iframe|link rel="stylesheet")[^>]+(src|href)="https?:/);
  }
});
