// Traductions : rien d'oublié dans les dictionnaires, ni de texte français resté dans le code des écrans.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { createServer, type ViteDevServer } from 'vite';
import { LANGUES, deviner, nombre, parler, pluriel, trad, type Dictionnaire } from '../shared/langue.ts';
import type AppType from '../src/App.tsx';
import type { Etat } from '../src/App.tsx';
import { choisir } from '../src/langue.ts';
import { choisirVoix } from '../src/voix.ts';

const cles = new Set<string>(),
  oublis: string[] = [];
// Ce qui s'écrit pareil dans toutes les langues.
const PAREIL = /^(Tortillard|tortillard\.app|Tor|til|lard|cm|\P{L})*$/u;

// Textes des écrans : relevés dans le code.
for (const dossier of ['src', 'shared'])
  for (const f of readdirSync(dossier).filter((f) => /\.tsx?$/.test(f))) {
    const lire = (n: ts.Node): void => {
      if (ts.isTaggedTemplateExpression(n) && n.tag.getText() === 'trad') {
        const t = n.template;
        cles.add(
          ts.isNoSubstitutionTemplateLiteral(t)
            ? t.text
            : t.head.text + t.templateSpans.map((s, i) => `{${i}}${s.literal.text}`).join(''),
        );
      }
      if (ts.isJsxText(n) && !PAREIL.test(n.text)) oublis.push(`${f} : ${n.text.trim()}`);
      ts.forEachChild(n, lire);
    };
    const genre = f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    lire(
      ts.createSourceFile(f, readFileSync(`${dossier}/${f}`, 'utf8'), ts.ScriptTarget.Latest, true, genre),
    );
  }

let vite: ViteDevServer, App: typeof AppType;
before(async () => {
  // Textes des données : relevés au moment où shared/ les demande.
  const temoin = new Proxy({} as Dictionnaire, {
    getOwnPropertyDescriptor(_, k) {
      cles.add(String(k));
      return undefined;
    },
  });
  parler('fr', temoin);
  const { PRODUITS, NAMES, mesure } = await import('../shared/data.ts');
  await import('../shared/vehicules.ts');
  for (const k in NAMES) mesure(k);
  for (const t of PRODUITS) [t.estime, t.note, t.mots].forEach((s) => s && trad(s));
  trad('Autre');
  parler('fr');

  // Une langue inventée entoure chaque traduction : ce qui reste dehors n'est pas traduit.
  globalThis.matchMedia = () => ({ matches: false }) as MediaQueryList;
  vite = await createServer({
    configFile: false,
    plugins: [react()],
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  const l = (await vite.ssrLoadModule('/shared/langue.ts')) as typeof import('../shared/langue.ts');
  l.parler(
    'en',
    new Proxy({} as Dictionnaire, {
      getOwnPropertyDescriptor: () => ({ configurable: true, enumerable: true, value: '' }),
      get: (_, k) => `⟦${String(k)}⟧`,
    }),
  );
  App = (await vite.ssrLoadModule('/src/App.tsx')).default;
});
after(() => vite.close());

for (const code of Object.keys(LANGUES).filter((c) => c !== 'fr'))
  test(`la langue « ${code} » traduit chaque texte, sans reste`, async () => {
    const mots: Dictionnaire = (await import(`../src/langues/${code}.ts`)).default,
      trous = (s: string) => [...s.matchAll(/\{\d+\}/g)].map(String).sort().join();
    assert.deepEqual(
      [...cles].filter((k) => !Object.hasOwn(mots, k)),
      [],
      'textes à traduire',
    );
    assert.deepEqual(
      Object.keys(mots).filter((k) => !cles.has(k)),
      [],
      'traductions qui ne servent plus',
    );
    for (const [k, v] of Object.entries(mots)) {
      assert.equal(trous(v), trous(k), k);
      // Le saut de ligne coupe le nom des circuits en deux sur les écrans.
      assert.equal(v.split('\n').length, k.split('\n').length, k);
    }
  });

test('aucun texte n’est écrit directement dans les écrans', () => assert.deepEqual(oublis, []));

const dehors = (html: string) => {
  const textes = [...html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"|>([^<]+)</g)].map(
    (m) => m[1] ?? m[2],
  );
  return textes
    .map((t) => {
      for (let a = ''; a !== t;) [a, t] = [t, t.replace(/⟦[^⟦⟧]*⟧/g, '')];
      return t.trim();
    })
    .filter((t) => /\p{L}{2}/u.test(t) && !PAREIL.test(t) && !/^(BRIO|LILLABO|LUPILU|WOOD N PLAY)/.test(t));
};
const ecrans: [string, Partial<Etat>][] = [
  ...(['splash', 'home', 'detail', 'build', 'play', 'bac', 'trains', 'album'] as const).map(
    (screen): [string, Partial<Etat>] => [screen, { screen }],
  ),
  ['missions', { screen: 'detail', tab: 'm' }],
  ['bac vide', { screen: 'home', pret: false, sets: {} }],
  ['cabine', { screen: 'play', cabine: true }],
];
for (const [nom, etat] of ecrans)
  test(`l’écran ${nom} n’affiche que des textes traduits`, () => {
    const html = renderToStaticMarkup(
      createElement(
        class extends App {
          constructor(p: object) {
            super(p);
            this.state = { ...this.state, pret: true, sets: { cha: 1 }, step: 2, ...etat };
          }
        },
      ),
    );
    const restes = [...new Set(dehors(html))].filter((t) => !Object.values(LANGUES).includes(t));
    assert.deepEqual(
      restes.filter((t) => t !== 'Langue, language'),
      [],
    );
  });

test('la langue de départ suit le choix, puis le bac existant, puis l’appareil', () => {
  const boite = (o: Record<string, string>) => ({ getItem: (k: string) => o[k] ?? null });
  assert.equal(choisir(boite({ 'tortillard.langue': 'en' }), ['fr-FR']), 'en');
  assert.equal(choisir(boite({ 'tortillard.langue': 'zz' }), ['fr-FR']), 'fr');
  assert.equal(choisir(boite({ 'tortillard.v1': '{}' }), ['en-US']), 'fr');
  assert.equal(choisir(boite({}), ['fr-CA', 'en']), 'fr');
  assert.equal(choisir(boite({}), ['en-GB']), 'en');
  assert.equal(choisir(undefined, ['ja-JP']), 'en');
  assert.equal(choisir(boite({}), ['en-US'], 'Mozilla/5.0 (compatible; Googlebot/2.1)'), 'fr');
  assert.equal(deviner(['ja', 'fr']), 'fr');
});
test('nombres, pluriels et voix suivent la langue', () => {
  const voix = ['fr-FR', 'en-US'].map((lang) => ({ lang, name: lang, localService: true }));
  assert.deepEqual(
    [nombre(1.5), pluriel(0), pluriel(2), choisirVoix(voix)?.lang],
    ['1,5', false, true, 'fr-FR'],
  );
  parler('en', { 'Il manque {0} rails': '{0} rails missing' });
  assert.deepEqual(
    [nombre(1.5), pluriel(0), pluriel(1), choisirVoix(voix)?.lang],
    ['1.5', true, false, 'en-US'],
  );
  assert.equal(trad`Il manque ${3} rails`, '3 rails missing');
  assert.equal(trad`Inconnu`, 'Inconnu');
  parler('fr');
});
