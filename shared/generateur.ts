// Invente des circuits avec les rails du bac. Aucun n'est dessiné d'avance : on tire des rails au hasard,
// on ne garde que ce qui se referme, ne se chevauche pas et tient dans la place demandée.
// Un circuit a le même format que dans l'atelier : une liste de { t, s, b }.
import { analyser, aiguillage, compter, terminer } from './atelier.ts';
import { NAMES, RAD, RAY, angle, dim } from './data.ts';
import type { Code, Pose, Quantites, Rail } from './types.ts';
import { minuscule, trad } from './langue.ts';

export interface Demande {
  stock: Quantites;
  age?: number;
  place?: number[] | null; // [longueur, largeur] en cm
  avec?: Code[];
  sauf?: string[]; // empreintes déjà proposées
  combien?: number;
}
export interface Trouvaille {
  m: Rail[];
  sig: string;
}
type Essai = Rail & { haut?: boolean };
const SERRE = 2 * 15.4; // écart entre les deux trous d'un même côté de la double courbe

// Nombre de rails visé pour chaque âge, dans l'ordre de l'écran : 2-3 ans, 4-5 ans, 6 ans et plus.
const TAILLES = [
  [8, 14],
  [12, 22],
  [18, 40],
];
// Ces rails prennent la place d'un droit de même longueur : on cherche avec des droits, puis on échange.
const JUMEAUX: Record<Code, Code[]> = { D: ['GA'], A: ['PN'], A1: ['P', 'PN1'] },
  // Départ et arrivée d'une voie, avec le droit que chacun remplace.
  AIGUILLES: [de: Code, droit: Code, vers: Code, droit: Code][] = [
    ['L', 'A', 'M', 'A'],
    ['L1', 'A', 'M1', 'A'],
    ['O1', 'A1', 'P1', 'A1'],
  ],
  // La queue du T coupe le circuit par le milieu. Vers un autre T ou une arrivée, il lui faut un adaptateur.
  AVEC_T: typeof AIGUILLES = [
    ['T', 'D', 'T', 'D'],
    ['T', 'D', 'M', 'A'],
    ['T', 'D', 'M1', 'A'],
    ['T', 'D', 'P1', 'A1'],
    ['L', 'A', 'T', 'D'],
    ['L1', 'A', 'T', 'D'],
    ['O1', 'A1', 'T', 'D'],
  ],
  DROITS = ['D', 'A', 'A1', 'A2', 'D4', 'A3'],
  COURBES = ['E', 'E1'];
const paire = (st: Quantites, [a, , b]: Code[]) =>
  a === b ? st[a] >= 2 && st.B2 > 0 : st[a] > 0 && st[b] > 0 && (a !== 'T' || st.B2 > 0);
export const SOUHAITS: Record<Code, [nom: string, possible: (st: Quantites) => boolean]> = {
  N: [trad`Un pont`, (st) => st.N >= 2],
  L: [trad`Un aiguillage`, (st) => AIGUILLES.some((q) => paire(st, q))],
  GA: [trad`La gare`, (st) => st.GA > 0],
  H: [trad`Un croisement`, (st) => st.H > 0],
  XT: [trad`Une double courbe`, (st) => st.XT > 0 && st.B2 > 0 && st.C2 > 0],
  T: [trad`Un raccourci en T`, (st) => AVEC_T.some((q) => paire(st, q))],
  YB: [trad`Deux voies côte à côte`, (st) => st.YB > 0 && st.YC > 0],
};
// Deux demi-courbes valent une grande courbe.
const demis = (st: Quantites) => Math.floor((st.EC || 0) / 2);
export const courbes = (st: Quantites) => COURBES.reduce((a, k) => a + (st[k] || 0), demis(st));

const fois = <T>(n: number, f: () => T) => Array.from({ length: n }, f);
// Virage d'un rail, en huitièmes de tour.
const signe = (p: Rail) => (RAY[p.t] ? (p.s * angle(p.t)) / 45 : 0);
const total = (m: Rail[]) => m.reduce((a, p) => a + signe(p), 0);
// Écart de fermeture, sans construire tout le circuit : la plupart des tirages s'arrêtent là.
const chemin = (m: Rail[]) => {
  let x = 0,
    y = 0,
    h = 0;
  for (const p of m) {
    const L = dim(p.t, {}),
      a = h * 45 * RAD,
      b = angle(p.t) * RAD,
      [u, w] = RAY[p.t] ? [L * Math.sin(b), p.s * L * (1 - Math.cos(b))] : [L, 0];
    x += u * Math.cos(a) - w * Math.sin(a);
    y += u * Math.sin(a) + w * Math.cos(a);
    h += signe(p);
  }
  return { x, y, h };
};
const ecart = (m: Rail[]) => {
  const { x, y, h } = chemin(m);
  return h % 8 ? Infinity : Math.hypot(x, y);
};

// Même circuit lu depuis un autre rail, dans l'autre sens ou en miroir : même empreinte.
type Mot = [t: Code, signe: number];
const canon = (l: Mot[]) => {
  const lectures = [l, l.toReversed().map(([t, s]): Mot => [t, -s])].flatMap((q) => [
    q,
    q.map(([t, s]): Mot => [t, -s]),
  ]);
  return lectures
    .flatMap((q) => {
      const mots = q.map(([t, s]) => t + (s > 0 ? '+' : s < 0 ? '-' : ''));
      return mots.map((_, i) => [...mots.slice(i), ...mots.slice(0, i)].join(' '));
    })
    .sort()[0];
};
export const empreinte = (m: Rail[]) => canon(m.map((p) => [p.t, signe(p)]));
// Allure générale, sans la longueur des droits : deux circuits d'une même allure se ressemblent à l'œil.
const allure = (m: Rail[]) =>
  canon(
    m
      .filter((p) => RAY[p.t] || ['N', 'H', 'XT', 'YB'].includes(p.t))
      .map((p) => [p.t === 'E1' ? 'E' : p.t, signe(p)]),
  );

// Le bâtiment de la gare est à gauche de son rail : aucun autre rail ne doit passer dessous.
const gareLibre = (c: Pose) =>
  c.pieces.every((g) => {
    if (g.t !== 'GA') return true;
    const [a, b] = [g.lines[0][0], g.lines[0].at(-1)!],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    return c.pieces.every(
      (p) =>
        p === g ||
        p.lines.every((l) =>
          l.every(([x, y]) => {
            const u = (x - a[0]) * ux + (y - a[1]) * uy,
              v = (y - a[1]) * ux - (x - a[0]) * uy;
            return u < -15 || u > d + 15 || v < 30 || v > 230;
          }),
        ),
    );
  });

// Cherche des circuits pendant `duree` ms, un peu plus s'il faut un aiguillage. Renvoie les plus réussis d'abord.
export function inventer(
  { stock, age = 1, place = null, avec = [], sauf = [], combien = 4 }: Demande,
  options: { duree?: number; alea?: () => number; assez?: number } = {},
): Trouvaille[] {
  const { duree = 2200, alea = Math.random, assez = 60 } = options,
    fin = performance.now() + duree * (avec.includes('L') ? 1.5 : 1),
    veut = (k: Code) => avec.includes(k),
    hasard = <T>(l: T[]) => l[Math.floor(alea() * l.length)],
    st = (k: Code) => stock[k] || 0,
    // Droits disponibles en comptant les rails qui peuvent les remplacer.
    bac: Quantites = Object.fromEntries(
      [...DROITS, ...COURBES, 'N', 'H'].map((k) => [
        k,
        st(k) + (JUMEAUX[k] || []).reduce((a, j) => a + st(j), 0) + (k === 'E' ? demis(stock) : 0),
      ]),
    ),
    dispo = Object.values(bac).reduce((a, n) => a + n, 0),
    [bas, haut] = [Math.min(TAILLES[age][0], Math.floor(dispo * 0.7)), Math.min(TAILLES[age][1], dispo)],
    paires = AIGUILLES.filter((q) => paire(stock, q)),
    raccourcis = AVEC_T.filter((q) => paire(stock, q)),
    peut = (k: Code) => SOUHAITS[k][1](stock),
    vus = new Set(sauf),
    // Sans souhait contraire, un rail particulier du bac sert dans une partie des circuits.
    envie = (k: Code, p: number) => peut(k) && (veut(k) || (age > 0 && !avec.length && alea() < p)),
    trouves: (Trouvaille & { forme: string; note: number })[] = [];
  if (courbes(stock) < 8) return [];
  Object.assign(bac, { B2: st('B2'), C2: st('C2'), XT: st('XT'), YB: st('YB'), YC: st('YC') });

  // Tire `n` rails de voie, en tournant plutôt du côté `s`.
  const tirer = (n: number, reste: Quantites, s = 1, droiture = 0.38) => {
    const o: Rail[] = [];
    for (let i = 0; i < n; i++) {
      const g = alea() < droiture ? DROITS : COURBES,
        l = g.flatMap((k) => fois(Math.max(0, reste[k] || 0), () => k));
      if (!l.length) continue;
      const t = hasard(l);
      reste[t]--;
      o.push({ t, s: RAY[t] ? (alea() < 0.84 ? s : -s) : 1 });
    }
    return o;
  };
  const part = (n: number): Quantites =>
    Object.fromEntries(Object.entries(bac).map(([k, q]) => [k, Math.floor(q / n)]));
  const taille = () => bas + Math.floor(alea() * (haut - bas + 1));
  const pontVoulu = () => bac.N >= 2 && (veut('N') || (age > 0 && alea() < 0.4));

  // Une part qui tourne de 180° posée deux fois, ou de 90° posée quatre fois, se referme toujours.
  const symetrique = () => {
    const k = alea() < 0.75 ? 2 : 4,
      reste = part(k),
      pont = k === 2 && pontVoulu(),
      p = tirer(Math.round(taille() / k) - (pont ? 1 : 0), reste);
    for (let i = 0; i < 30 && total(p) !== 8 / k; i++) {
      const c = p.filter((q) => RAY[q.t]);
      if (!c.length) return null;
      const q = hasard(c);
      if (total(p) < 8 / k && q.s < 0) q.s = 1;
      else if (total(p) > 8 / k && q.s > 0 && alea() < 0.5) q.s = -1;
      else if (total(p) > 8 / k) p.splice(p.indexOf(q), 1);
      else {
        const t = COURBES.filter((x) => reste[x] > 0);
        if (!t.length) return null;
        const n = hasard(t);
        reste[n]--;
        p.splice(p.indexOf(q), 0, { t: n, s: 1 });
      }
    }
    if (total(p) !== 8 / k) return null;
    if (pont) p.splice(Math.floor(alea() * (p.length + 1)), 0, { t: 'N', s: 1 });
    // Une chenille : quatre demi-courbes qui ondulent, de chaque côté.
    if (k === 2 && st('EC') >= 8 && alea() < 0.35)
      p.splice(Math.floor(alea() * (p.length + 1)), 0, ...[1, -1, -1, 1].map((s) => ({ t: 'EC', s })));
    const l = fois(k, () => p.map((q) => ({ ...q })));
    if (k === 2 && !pont && envie('YB', 0.45)) return ecarter(l[0], l[1]);
    if (veut('YB')) return null;
    return l.flat();
  };
  // Droits du bac dont la longueur fait `d` mm, à `jeu` près, trois au plus.
  const jambe = (d: number, reste: Quantites, jeu = 6): Rail[] | null => {
    const l: Code[][] = [[]];
    for (const o of l)
      if (o.length < 3)
        for (const t of DROITS.slice(o.length ? DROITS.indexOf(o.at(-1)!) : 0))
          if (o.filter((k) => k === t).length < reste[t]) l.push([...o, t]);
    const bons = l.filter((o) => Math.abs(o.reduce((x, t) => x + dim(t, {}), 0) - d) < (o.length ? jeu : 15));
    if (!bons.length) return null;
    const o = hasard(bons);
    o.forEach((t) => reste[t]--);
    return o.map((t) => ({ t, s: 1 }));
  };
  const restant = (m: Rail[]) => {
    const pris = compter(m);
    return Object.fromEntries(Object.entries(bac).map(([k, q]) => [k, q - (pris[k] || 0)]));
  };
  // Les deux moitiés d'un circuit symétrique : l'une reçoit deux voies entre les branches en Y,
  // l'autre des droits de même longueur, juste en face.
  const ecarter = (a: Rail[], b: Rail[]): Rail[] | null => {
    const reste = restant([...a, ...b]),
      cote = [
        { t: 'E', s: 1 },
        { t: 'E', s: -1 },
        { t: 'E', s: -1 },
        { t: 'E', s: 1 },
      ],
      entre = fois(1 + Math.floor(alea() * 2), () => hasard(DROITS.filter((t) => reste[t] > 0)));
    if (entre.includes(undefined as unknown as Code)) return null;
    // La voie du dehors s'écarte en courbe si le bac le permet, sinon elle longe l'autre.
    const large = reste.E >= 4 && alea() < 0.7,
      milieu = large ? jambe(chemin(cote).x, reste, 9) : entre.map((t) => ({ t, s: 1 }));
    if (!milieu) return null;
    if (large) reste.E -= 4;
    else entre.forEach((t) => reste[t]--);
    if (Object.values(reste).some((q) => q < 0)) return null;
    const L = -chemin(milieu.map((p) => ({ ...p, s: 1 }))).x,
      voie = large ? cote : jambe(-L, reste),
      face = jambe(2 * dim('YB', {}) - L, reste, 9),
      i = Math.floor(alea() * (a.length + 1)),
      // Le circuit tourne à gauche : la branche part vers la droite, à l'extérieur.
      s = -1;
    if (!voie || !face) return null;
    return [
      ...a.slice(0, i),
      { t: 'YB', s, b: voie.map((p) => ({ ...p, s: RAY[p.t] ? p.s * s : 1 })) },
      ...milieu,
      { t: 'YC', s, b: [] },
      ...a.slice(i),
      ...b.slice(0, i),
      ...face,
      ...b.slice(i),
    ];
  };
  // Un sablier : deux boucles qui passent chacune à leur tour sur la même double courbe.
  // Chaque boucle est son propre reflet. Ses droits la ramènent pile en face de l'autre entrée.
  const sablier = (): Rail[] | null => {
    const reste = { ...bac };
    if (!peut('XT')) return null;
    const boucle = (s: number, adaptateur: Code): Rail[] | null => {
      const bord: Rail[] = [];
      for (let i = 0; i < 2; i++) {
        const l = COURBES.filter((k) => reste[k] >= 2);
        if (!l.length) return null;
        const t = hasard(l);
        reste[t] -= 2;
        bord.push({ t, s: 1 });
      }
      if (alea() < 0.35) {
        const l = DROITS.filter((k) => reste[k] >= 2);
        if (l.length) {
          const t = hasard(l);
          reste[t] -= 2;
          bord.splice(1 + Math.floor(alea() * 2), 0, { t, s: 1 });
        }
      }
      const l = COURBES.filter((k) => reste[k] > 0);
      if (!l.length) return null;
      const t = hasard(l);
      reste[t]--;
      const tour = [...bord, { t, s: 1 }, ...bord.toReversed()].map((p) => ({ ...p })),
        // La boucle part à 22,5° de l'axe du sablier et doit y revenir, `SERRE` mm de l'autre côté.
        { x, y } = chemin(tour),
        a = 22.5 * RAD,
        haut = y * Math.cos(a) - x * Math.sin(a),
        d = (haut - SERRE) / (2 * Math.sin(a)),
        aller = jambe(d, reste, 13),
        retour = jambe(d - dim(adaptateur, {}), reste, 13);
      if (!aller || !retour) return null;
      return [...aller, ...tour, ...retour, { t: adaptateur, s: 1 }].map((p) => ({
        t: p.t,
        s: RAY[p.t] ? s : 1,
      }));
    };
    const a = boucle(1, 'C2'),
      b = a && boucle(-1, 'B2');
    return a && b && [{ t: 'XT', s: 1 }, ...a, ...b];
  };
  // Un huit : deux grandes boucles de sens contraire, qui se coupent sur un croisement ou sous un pont.
  const huit = () => {
    const croix = bac.H > 0 && (veut('H') || !pontVoulu());
    if (!croix && bac.N < 2) return null;
    const lobe = (s: number, reste: Quantites): Rail[] | null => {
      const demi: (Rail | null)[] = fois(3, () => {
        const l = COURBES.filter((k) => reste[k] >= 2);
        if (!l.length) return null;
        const t = hasard(l);
        reste[t] -= 2;
        return { t, s };
      });
      if (demi.includes(null)) return null;
      if (alea() < 0.5) {
        const l = DROITS.filter((k) => reste[k] >= 2);
        if (l.length) {
          const t = hasard(l);
          reste[t] -= 2;
          demi.splice(1 + Math.floor(alea() * 3), 0, { t, s: 1 });
        }
      }
      return [...demi, ...demi.toReversed()].map((q) => ({ ...q! }));
    };
    // Du centre du huit au début de la boucle, il faut des droits, à l'aller comme au retour.
    const reste = { ...bac },
      a = lobe(1, reste),
      b = a && lobe(-1, reste);
    if (!a || !b) return null;
    const [da, db] = [a, b].map((l) => -chemin(l).x),
      jambes = (croix ? [da - 54, da - 54, db - 54, db - 54] : [da - 216, da, db, db - 216]).map((d) =>
        jambe(d, reste),
      );
    if (jambes.includes(null)) return null;
    const [j1, j2, j3, j4] = jambes as Rail[][];
    if (croix) return [{ t: 'H', s: 1 }, ...j1, ...a, ...j2, ...j3, ...b, ...j4];
    return [...fois(2, () => ({ t: 'N', s: 1 })), ...j1, ...a, ...j2, ...j3, ...b, ...j4];
  };
  // Un début au hasard, que la recherche de l'atelier referme avec les rails qui restent.
  const libre = () => {
    const reste = { ...bac },
      m = tirer(Math.max(3, Math.round(taille() * (0.45 + alea() * 0.3))), reste);
    if (pontVoulu()) {
      const i = Math.floor(alea() * m.length);
      m.splice(i, 0, { t: 'N', s: 1 });
      m.splice(Math.min(m.length, i + 1 + Math.floor(alea() * 5)), 0, { t: 'N', s: 1 });
    }
    return terminer(m, null, bac, 70);
  };

  // Remplace deux droits par des aiguillages et relie la voie qui en part.
  const aiguiller = (m: Rail[], genres: typeof AIGUILLES): Rail[] | null => {
    for (const [a, ta, b, tb] of genres) {
      const sol: number[] = [],
        enT = a === 'T' || b === 'T';
      let z = 0;
      m.forEach((p, i) => {
        if (p.t === 'N') z = 1 - z;
        else if (!z) sol.push(i);
      });
      // Un raccourci peut relier deux rails éloignés, dans un sens ou dans l'autre.
      const couples = sol
        .filter((i) => m[i].t === ta)
        .flatMap((i) =>
          sol
            .filter((j) => m[j].t === tb && (enT ? j !== i && (a !== b || j > i) : j > i && j - i < 9))
            .map((j) => [i, j]),
        );
      for (let k = 0; k < 3 && couples.length; k++) {
        const [i, j] = couples.splice(Math.floor(alea() * couples.length), 1)[0],
          s = enT || alea() < 0.5 ? 1 : -1,
          n = m.map((p, x): Rail => (x === i ? { t: a, s, b: [] } : x === j ? { t: b, s, b: [] } : p)),
          r = terminer(n, i, { ...bac, B2: st('B2') }, 35);
        if (r && r[i].b!.length + r[j].b!.length <= 9) return r;
      }
    }
    return null;
  };
  // Remet les vrais rails du bac à la place des droits : la gare et les passages à niveau d'abord.
  const vrais = (m: Essai[]): Rail[] | null => {
    const pris = compter(m),
      n = m.map((p): Essai => ({ ...p, ...(p.b && { b: p.b.map((q) => ({ ...q })) }) }));
    let gare = false;
    // Deux demi-courbes à la place des grandes courbes qui manquent.
    for (let q = (pris.E || 0) - st('E'); q > 0; q--) {
      const i = n.findIndex((p) => p.t === 'E' && !p.haut);
      if (i < 0) return null;
      n.splice(i, 1, ...fois(2, () => ({ t: 'EC', s: n[i].s })));
      pris.E--;
    }
    for (const [t, l] of Object.entries(JUMEAUX))
      for (const j of l) {
        const places = n.filter((p) => p.t === t && !p.haut);
        for (let q = st(j); q > 0 && places.length; q--) {
          if (j === 'GA' && !veut('GA') && gare) break;
          const p = places.splice(Math.floor(alea() * places.length), 1)[0];
          p.t = j;
          pris[t]--;
          if (j === 'GA') gare = true;
        }
      }
    return Object.entries(pris).every(([k, q]) => q <= st(k) || JUMEAUX[k]) &&
      Object.entries(compter(n)).every(([k, q]) => q <= st(k))
      ? n
      : null;
  };
  // Les rails posés en hauteur gardent leur droit : pas de gare ni de passage à niveau sur un pont.
  const reperer = (m: Rail[]): Essai[] => {
    let z = 0;
    return m.map((p) => {
      if (p.t === 'N') z = 1 - z;
      return z ? { ...p, haut: true } : p;
    });
  };

  const noter = (m: Rail[], c: Pose) => {
    const n = c.pieces.length,
      l = m.filter((p) => RAY[p.t]),
      zigzag = l.filter((p, i) => p.s !== l[(i + 1) % l.length].s).length,
      milieu = (TAILLES[age][0] + TAILLES[age][1]) / 2,
      besoin = Object.keys(c.need);
    return (
      Math.min(0, n - bas) * 3 -
      Math.max(0, n - haut) * 3 -
      Math.abs(n - Math.min(milieu, dispo)) * 0.25 -
      Math.max(0, zigzag - 4) * 1.5 +
      (zigzag ? 2 : 0) +
      besoin.filter((k) => ['GA', 'PN', 'PN1', 'H'].includes(k)).length * 1.2 +
      (age ? besoin.filter((k) => ['XT', 'T', 'YB', 'EC'].includes(k)).length * 2 : 0) +
      (age && besoin.includes('N') ? 2 : 0) +
      (age && m.some((p) => aiguillage(p.t)) ? 3 : 0) +
      Math.min(1, c.espace.p / c.espace.l) * 2
    );
  };

  while (performance.now() < fin && trouves.length < assez) {
    const d = alea(),
      huitPossible = bac.H > 0 || bac.N >= 2,
      forme = envie('XT', 0.3)
        ? sablier
        : veut('YB')
          ? symetrique
          : veut('H') || (huitPossible && d < 0.25)
            ? huit
            : d < 0.8
              ? symetrique
              : libre,
      brut: Rail[] | null = forme();
    // Ces rails décalent la voie : seul l'atelier sait dire si la boucle se referme.
    const decale = brut?.some((p) => ['H', 'XT', 'YB'].includes(p.t));
    if (!brut || brut.length > haut + (veut('XT') ? 10 : 4) || (!decale && ecart(brut) > 20)) continue;
    if (Object.entries(compter(brut)).some(([k, q]) => k !== 'EC' && q > bac[k])) continue;
    // On tourne toujours vers la gauche : le bâtiment de la gare se retrouve à l'intérieur.
    let m: Rail[] | null = total(brut) < 0 ? brut.map((p) => ({ ...p, s: RAY[p.t] ? -p.s : p.s })) : brut;
    if (vus.has(empreinte(m)) || !analyser(m).bon) continue;
    vus.add(empreinte(m));
    // Un circuit ne reçoit qu'une sorte de voie en plus, et jamais sur un sablier, où les tenons s'inversent.
    const libreDeVoie = !brut.some((p) => p.t === 'XT' || p.b);
    if ((veut('L') || veut('T')) && !libreDeVoie) continue;
    if (libreDeVoie && envie('T', 0.35)) m = aiguiller(m, raccourcis) || (veut('T') ? null : m);
    if (m && !m.some((p) => p.b) && libreDeVoie && paires.length && (veut('L') || (age && alea() < 0.5)))
      m = aiguiller(m, paires) || (veut('L') ? null : m);
    m = m && vrais(reperer(m));
    if (!m) continue;
    m = m.map(({ t, s, b }) => (b ? { t, s, b: b.map((q) => ({ t: q.t, s: q.s })) } : { t, s }));
    const a = analyser(m);
    // Une voie d'aiguillage restée ouverte ferait une impasse.
    if (!a.bon || a.bouts.length || !a.c || !gareLibre(a.c)) continue;
    const { need, espace } = a.c;
    if (!avec.every((k) => (k === 'L' ? m.some((p) => aiguillage(p.t)) : need[k]))) continue;
    if (place && (espace.l > place[0] || espace.p > place[1])) continue;
    trouves.push({ m, sig: empreinte(brut), forme: allure(m), note: noter(m, a.c) + alea() * 2 });
  }
  // Une allure différente à chaque fois, puis des variantes si le bac n'en permet pas assez.
  const formes = new Set<string>(),
    neufs: Trouvaille[] = [],
    variantes: Trouvaille[] = [];
  for (const t of trouves.sort((a, b) => b.note - a.note)) {
    (formes.has(t.forme) ? variantes : neufs).push({ m: t.m, sig: t.sig });
    formes.add(t.forme);
  }
  return [...neufs, ...variantes].slice(0, combien);
}

const QUI = [
    trad`du renard`,
    trad`du hibou`,
    trad`des lapins`,
    trad`du hérisson`,
    trad`de la grenouille`,
    trad`du castor`,
    trad`des canards`,
  ],
  OU = [
    trad`du moulin`,
    trad`des sapins`,
    trad`du grand chêne`,
    trad`de la colline`,
    trad`du vieux port`,
    trad`des fraisiers`,
    trad`du phare`,
  ];
// L'ordre des deux morceaux change selon la langue : « Le Pont du renard », « Fox Bridge ».
// Un nom qui parle de ce qu'on voit dans le circuit, jamais deux fois le même.
export function nommer(m: Rail[], pris: string[] = [], alea = Math.random) {
  const a = (k: Code) => m.some((p) => p.t === k),
    debut = a('XT')
      ? [trad`Le Ruban`, trad`La Double Boucle`]
      : a('H')
        ? [trad`Le Croisement`, trad`Le Carrefour`]
        : a('N')
          ? [trad`Le Pont`, trad`La Passerelle`, trad`Le Saut`]
          : m.some((p) => aiguillage(p.t))
            ? [trad`Le Détour`, trad`La Bifurcation`, trad`Le Raccourci`]
            : a('GA')
              ? [trad`La Gare`, trad`La Halte`]
              : [trad`Le Tour`, trad`La Boucle`, trad`La Balade`, trad`Le Virage`],
    tous = debut.flatMap((d) => [...QUI, ...OU].map((q) => trad`${d} ${q}`)),
    libres = tous.filter((n) => !pris.includes(n)),
    l = libres.length ? libres : tous;
  return l[Math.floor(alea() * l.length)];
}
// Ce qui se remarque dans le circuit, pour l'annoncer sous son plan.
export const atouts = (c: Pose) =>
  [
    c.need.N && trad`pont`,
    ['L', 'L1', 'O1', 'YB', 'T'].some((k) => c.need[k]) && trad`aiguillage`,
    c.need.XT && trad`double courbe`,
    ...['H', 'GA', 'PN'].map((k) => c.need[k] && minuscule(NAMES[k][0])),
    c.need.PN1 && !c.need.PN && trad`passage à niveau`,
  ].filter(Boolean);
