// Ce qui parle au navigateur, avec de faux historique, sons, réseau et invitation.
import { afterEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Etat } from '../src/App.tsx';
import { ecouterInstallation, installable, installer, preparer } from '../src/installation.ts';
import { Historique } from '../src/retour.ts';
import { arreterMusique, duree, jouer, klaxonner, MUSIQUES } from '../src/sons.ts';

// Remplace des objets globaux, remis en place après chaque test.
const remis: [string, PropertyDescriptor | undefined][] = [];
const poser = (o: Record<string, unknown>) => {
  for (const [k, value] of Object.entries(o)) {
    remis.push([k, Object.getOwnPropertyDescriptor(globalThis, k)]);
    Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  }
};
afterEach(() => {
  mock.timers.reset();
  for (const [k, d] of remis.splice(0).reverse()) {
    if (d) Object.defineProperty(globalThis, k, d);
    else Reflect.deleteProperty(globalThis, k);
  }
});
type Ecouteur = (e: Record<string, unknown>) => void;
const ecouteurs = () => {
  const l: Record<string, Ecouteur> = {};
  poser({
    addEventListener: (nom: string, f: Ecouteur) => (l[nom] = f),
    removeEventListener: (nom: string, f: Ecouteur) => l[nom] === f && delete l[nom],
  });
  return l;
};

// Pile d'historique comme celle du navigateur ; go() prévient par popstate.
function visite(debut: Partial<Etat>, dialogue: EventTarget | null = null) {
  let etat = debut as Etat;
  const l = ecouteurs(),
    pile: unknown[] = [null];
  let ici = 0;
  const history = {
    replaceState: (s: unknown) => (pile[ici] = s),
    pushState: (s: unknown) => {
      pile.length = ++ici;
      pile.push(s);
    },
    go: (n: number) => {
      ici += n;
      l.popstate?.({ state: pile[ici] });
    },
    back: () => history.go(-1),
  };
  poser({ history, location: { hash: '' }, document: { querySelector: () => dialogue } });
  const changer = (o: Partial<Etat>) => {
    etat = { ...etat, ...o };
    h.suivre();
  };
  const h = new Historique(() => etat, changer);
  return { h, l, history, changer, etat: () => etat, place: () => ici, taille: () => pile.length };
}
test('le bouton Retour défait les écrans un par un', () => {
  const v = visite({ screen: 'home' });
  v.changer({ screen: 'detail' });
  v.changer({ screen: 'build' });
  assert.equal(v.place(), 2);
  v.history.back();
  assert.equal(v.etat().screen, 'detail');
  v.history.back();
  assert.equal(v.etat().screen, 'home');
  assert.equal(v.place(), 0);
});
test('revenir à l’accueil par un bouton de l’application vide l’historique ajouté', () => {
  const v = visite({ screen: 'home' });
  v.changer({ screen: 'play' });
  v.changer({ screen: 'home' });
  assert.equal(v.place(), 0);
  assert.equal(v.etat().screen, 'home');
});
test('le bouton Retour ferme le formulaire de l’album, puis le diplôme, puis l’album', () => {
  const v = visite({ screen: 'home' });
  v.changer({ screen: 'album' });
  v.changer({ fiche: 'a' });
  v.changer({ souvenir: { id: 'a' } as Etat['souvenir'] });
  v.history.back();
  assert.deepEqual([v.etat().souvenir, v.etat().fiche], [null, 'a']);
  v.history.back();
  assert.deepEqual([v.etat().fiche, v.etat().screen], [null, 'album']);
  v.history.back();
  assert.equal(v.etat().screen, 'home');
});
test('« Suivant » ne rouvre rien', () => {
  const v = visite({ screen: 'home' });
  v.changer({ screen: 'bac' });
  v.history.back();
  v.history.go(1);
  assert.deepEqual([v.place(), v.etat().screen], [0, 'home']);
});
test('une fenêtre propre à l’écran se ferme avant lui', () => {
  const d = new EventTarget(),
    ferme = mock.fn();
  d.addEventListener('cancel', ferme);
  const v = visite({ screen: 'home' }, d);
  v.changer({ screen: 'trains' });
  v.history.back();
  assert.equal(ferme.mock.callCount(), 1);
  assert.deepEqual([v.place(), v.etat().screen], [1, 'trains']);
});
test('fin() arrête d’écouter le navigateur', () => {
  const v = visite({ screen: 'home' });
  v.h.fin();
  assert.equal(v.l.popstate, undefined);
});

function audio() {
  const notes: number[] = [];
  const param = () => ({
    setValueAtTime(v: number, t: number) {
      assert.ok(Number.isFinite(v) && Number.isFinite(t));
    },
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime(v: number) {
      assert.ok(v > 0);
    },
    setTargetAtTime() {},
  });
  class Contexte {
    state = 'running';
    currentTime = 0;
    destination = { context: this };
    createGain() {
      const g = { context: this, gain: param(), connect: (s: unknown) => s, disconnect() {} };
      return g;
    }
    createOscillator() {
      return {
        type: '',
        frequency: param(),
        connect: (s: unknown) => s,
        start: (t: number) => notes.push(t),
        stop: (t: number) => assert.ok(t > notes.at(-1)!),
      };
    }
  }
  return { notes, Contexte };
}
test('sans son sur l’appareil, rien ne plante', () => {
  poser({ window: {} });
  assert.equal(
    jouer('vapeur', () => {}),
    false,
  );
  assert.doesNotThrow(() => klaxonner('vapeur'));
});
test('la musique joue une fois et prévient à la fin, sauf si on l’arrête', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const { notes, Contexte } = audio(),
    fini = mock.fn();
  poser({ window: { AudioContext: Contexte } });
  assert.equal(jouer('vapeur', fini), true);
  assert.equal(notes.length, MUSIQUES.vapeur.m.length * 2);
  mock.timers.tick(duree(MUSIQUES.vapeur) * 1000 + 200);
  assert.equal(fini.mock.callCount(), 1);
  jouer('inconnu', fini);
  arreterMusique();
  mock.timers.tick(60000);
  assert.equal(fini.mock.callCount(), 1);
  const n = notes.length;
  klaxonner('tramway');
  assert.ok(notes.length > n);
});

test('l’invitation à installer ne sert qu’une fois', async () => {
  const l = ecouteurs(),
    prevenu = mock.fn(),
    prompt = mock.fn(async () => {});
  poser({
    matchMedia: () => ({ matches: false }),
    navigator: { userAgent: 'Mozilla/5.0 (Windows NT 10.0)', maxTouchPoints: 0 },
  });
  // Hors de Vite, import.meta.env n'existe pas : le début de preparer() suffit ici.
  try {
    preparer();
  } catch {
    /* import.meta.env */
  }
  const arreter = ecouterInstallation(prevenu);
  assert.equal(installable(), false);
  l.beforeinstallprompt({ preventDefault() {}, prompt });
  assert.equal(installable(), true);
  assert.equal(await installer(), null);
  assert.equal(prompt.mock.callCount(), 1);
  assert.equal(installable(), false);
  assert.equal(prevenu.mock.callCount(), 2);
  arreter();
});

test('hors connexion : la page et les fichiers viennent de l’appareil', async () => {
  const l = ecouteurs(),
    caches = new Map<string, Set<string>>([
      ['tortillard-vieux', new Set()],
      ['autre', new Set()],
    ]);
  let reseau: () => Promise<Response> = async () => new Response('réseau');
  poser({
    self: globalThis,
    VERSION: 'neuf',
    FICHIERS: ['/', '/a.js'],
    location: { origin: 'https://exemple.fr' },
    skipWaiting: () => {},
    clients: { claim: () => {} },
    Request: class {
      url: string;
      constructor(u: string) {
        this.url = u;
      }
    },
    fetch: () => reseau(),
    caches: {
      open: async (n: string) => {
        const s = new Set<string>();
        caches.set(n, s);
        return { addAll: async (r: Request[]) => r.forEach((q) => s.add(q.url)) };
      },
      keys: async () => [...caches.keys()],
      delete: async (n: string) => caches.delete(n),
      match: async (r: Request | string, { cacheName }: { cacheName: string }) => {
        const u = typeof r === 'string' ? r : new URL(r.url).pathname;
        return caches.get(cacheName)?.has(u) ? new Response('gardé ' + u) : undefined;
      },
    },
  });
  // Chemin dans une variable : src/sw.ts a ses propres types, voir tsconfig.sw.json.
  const sw = '../src/sw.ts';
  await import(sw);
  const vivre = async (nom: string) => {
    let p: unknown;
    l[nom]({ waitUntil: (q: unknown) => (p = q) });
    await p;
  };
  await vivre('install');
  await vivre('activate');
  assert.deepEqual([...caches.keys()].sort(), ['autre', 'tortillard-neuf']);

  const demander = async (url: string, o: object = {}) => {
    let r: Promise<Response> | undefined;
    l.fetch({
      request: { url: new URL(url, 'https://exemple.fr').href, method: 'GET', mode: 'cors', ...o },
      respondWith: (q: Promise<Response>) => (r = q),
    });
    return r && (await r).text();
  };
  const page = { mode: 'navigate' };
  assert.equal(await demander('/', page), 'réseau');
  assert.equal(await demander('/a.js'), 'gardé /a.js');
  assert.equal(await demander('/b.js'), 'réseau');
  // Les pages publiques et les autres sites ne passent pas par l'appareil.
  assert.equal(await demander('/circuits/', page), undefined);
  assert.equal(await demander('https://ailleurs.fr/a.js'), undefined);
  assert.equal(await demander('/a.js', { method: 'POST' }), undefined);
  reseau = async () => new Response('panne', { status: 502 });
  assert.equal(await demander('/', page), 'gardé /');
  reseau = async () => Promise.reject(new Error('hors ligne'));
  assert.equal(await demander('/', page), 'gardé /');
});
