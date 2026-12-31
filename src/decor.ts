// Où poser les décors vivants d'un circuit : mare, route, maisons, arbres, bonshommes.
// Tout est calculé une fois, sans hasard, dans les vides laissés par les rails et leurs accessoires.
import { berge, coins, repere } from '../shared/geometry.ts';
import type { Circuit, Point, XY, XYZ } from '../shared/types.ts';

// `ph` : décalage dans le temps, pour que tout ne bouge pas ensemble. `c` : numéro de couleur.
export interface Eau {
  x: number;
  y: number;
  r: number;
  ph: number;
  neuve?: number; // mare ajoutée, à dessiner en entier
}
export interface Route {
  x: number;
  y: number;
  h: number;
  L: number;
  W: (u: number, v: number) => XY;
  ph: number;
}
export interface Pompe {
  x: number;
  y: number;
  h: number;
}
export interface Maison extends Pompe {
  moulin: boolean;
  c: number;
}
export interface Bonhomme extends Pompe {
  r: number;
  ph: number;
  c: number;
}
export interface Decor {
  station: boolean;
  eaux: Eau[];
  routes: Route[];
  pompes: Pompe[];
  maisons: Maison[];
  arbres: Point[];
  bonshommes: Bonhomme[];
  semis: XYZ[];
}
// Place occupée : [x, y, rayon].
type Disque = Point;

const RAIL = 22; // demi-largeur d'un rail
const BORD = 34; // liseré du tapis, laissé libre

// Bien plus rapide que Math.hypot, appelé ici des centaines de milliers de fois.
const ecart = (x: number, y: number) => Math.sqrt(x * x + y * y);

// Suite de nombres entre 0 et 1, toujours la même pour un même nom.
export function hasard(nom: string) {
  let h = 2166136261;
  for (const l of String(nom)) h = Math.imul(h ^ l.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Points tous les `pas` mm le long d'une ligne brisée.
const semer = (l: Point[], pas: number) =>
  l.flatMap((b, i): XY[] => {
    if (!i) return [[b[0], b[1]]];
    const a = l[i - 1],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / pas));
    return Array.from({ length: n }, (_, k): XY => [
      a[0] + ((b[0] - a[0]) * (k + 1)) / n,
      a[1] + ((b[1] - a[1]) * (k + 1)) / n,
    ]);
  });
// Rectangle rempli de disques [x, y, rayon].
const remplir = (W: Route['W'], u0: number, u1: number, v0: number, v1: number) => {
  const o: Disque[] = [],
    nu = Math.ceil((u1 - u0) / 40),
    nv = Math.ceil((v1 - v0) / 40);
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) o.push([...W(u0 + ((u1 - u0) * i) / nu, v0 + ((v1 - v0) * j) / nv), 10]);
  return o;
};
// Rivière dessinée à la main du « Pont de la rivière » : rive, puis lac.
export const RIVIERE = [
  [288, -90],
  [286, 10],
  [296, 90],
  [330, 170],
  [390, 215],
];
export const LAC: XYZ = [385, 210, 92];

// Tout ce qui est déjà posé, en disques.
export function obstacles(c: Circuit): Disque[] {
  const o: Disque[] = [];
  c.pieces.forEach((p) => {
    p.lines.forEach((l) => semer(l, 30).forEach((q) => o.push([...q, RAIL])));
    const W = repere(p);
    if (p.t === 'GA') o.push(...remplir(W, -107, 107, -38, 230));
    if (p.t === 'P') o.push(...remplir(W, -50, 50, -72, 72));
    if (p.t === 'P' && p.k === 0) o.push([...W(94, 0), 16]);
    if (p.t.startsWith('PN')) o.push(...remplir(W, -50, 50, -40, 40));
    if (p.t === 'PL') o.push(...remplir(W, -130, 130, -46, 46));
  });
  c.acc.forEach((a) => {
    const [q0, q1, q2] = coins(a),
      u = [q1[0] - q0[0], q1[1] - q0[1]],
      v = [q2[0] - q1[0], q2[1] - q1[1]],
      [lu, lv] = [u, v].map((q) => Math.hypot(...q));
    o.push(
      ...remplir(
        (s, t) => [q0[0] + (u[0] * s) / lu + (v[0] * t) / lv, q0[1] + (u[1] * s) / lu + (v[1] * t) / lv],
        0,
        lu,
        0,
        lv,
      ),
    );
  });
  (c.towers || []).forEach(([x, y, w]) => o.push([x, y, w * 0.71]));
  return o;
}

// `veut` : la famille a une station essence, posée au bord de la route.
export function decorer(source: Circuit, veut = false): Decor {
  // Le résultat est gardé sur le circuit lui-même.
  const c: Circuit & { decor?: Decor } = source,
    // Une station essence déjà posée dans le circuit suffit.
    station = veut && !c.acc.some((a) => a.t === 'SE');
  if (c.decor?.station === station) return c.decor;
  const des = hasard(c.id || c.flat),
    fond = obstacles(c),
    R = c.rad + 62 - BORD,
    pas = Math.max(12, R / 32),
    marge = pas * 0.71, // écart possible entre un point et le nœud de grille le plus proche
    n = Math.ceil(R / pas),
    N = 2 * n + 1,
    grille = new Float32Array(N * N);
  // Distance libre autour d'un point, jusqu'au premier obstacle ou au bord du tapis.
  const libre = (x: number, y: number) => {
    let d = R - ecart(x - c.cx, y - c.cy);
    for (const q of fond) {
      const e = ecart(q[0] - x, q[1] - y) - q[2];
      if (e < d) d = e;
    }
    return d;
  };
  const noeud = (k: number): XY => [c.cx + ((k % N) - n) * pas, c.cy + (Math.floor(k / N) - n) * pas];
  const lire = (x: number, y: number) => {
    const i = Math.round((x - c.cx) / pas) + n,
      j = Math.round((y - c.cy) / pas) + n;
    return i < 0 || j < 0 || i >= N || j >= N ? -1 : grille[j * N + i] - marge;
  };
  const occuper = (l: Disque[]) => {
    fond.push(...l);
    for (let k = 0; k < grille.length; k++) {
      const [x, y] = noeud(k);
      for (const q of l) grille[k] = Math.min(grille[k], ecart(q[0] - x, q[1] - y) - q[2]);
    }
  };
  // Meilleur point libre sur au moins `min` mm, selon une note à minimiser.
  const chercher = (min: number, note: (q: XY, libre: number) => number): XY | null => {
    let best: XY | null = null,
      bn = Infinity;
    for (let k = 0; k < grille.length; k++) {
      if (grille[k] < min) continue;
      const q = noeud(k),
        v = note(q, grille[k]);
      if (v < bn) [best, bn] = [q, v];
    }
    return best;
  };
  const loin = (l: Point[], q: Point) => Math.min(...l.map((r) => ecart(r[0] - q[0], r[1] - q[1])), 1e4);

  const eaux: Eau[] = [];
  if (c.eau != null) {
    const [[a, b]] = berge(c);
    fond.push(...semer([a, b], 25).map((q) => [...q, 42]), [...b, 74]);
    eaux.push({ x: b[0], y: b[1], r: 72, ph: 0 });
  }
  if (c.river) {
    fond.push(...semer(RIVIERE, 25).map((q) => [...q, 44]), [345, 210, 92], [425, 210, 92]);
    eaux.push({ x: LAC[0], y: LAC[1], r: LAC[2], ph: 0 });
  }
  for (let k = 0; k < grille.length; k++) grille[k] = libre(...noeud(k));

  // Une mare s'il n'y a pas d'eau, une de plus sur les très grands circuits. Serrée contre la voie pour laisser de la place.
  for (let k = eaux.length; c.rad > 200 && k < (c.rad > 700 ? 2 : 1); k++)
    for (let r = Math.min(120, 60 + c.rad * 0.09); r >= 56; r -= 8) {
      const q = chercher(
        r + 12,
        (p, d) =>
          d -
          Math.min(
            300,
            loin(
              eaux.map((e) => [e.x, e.y]),
              p,
            ),
          ) *
            0.2,
      );
      if (!q) continue;
      eaux.push({ x: q[0], y: q[1], r, ph: des() * 6, neuve: 1 });
      occuper([[...q, r + 6]]);
      break;
    }

  // Une petite route en boucle, aussi longue que possible, pour les véhicules.
  const routes: Route[] = [];
  for (let k = 0; k < (c.rad > 700 ? 2 : 1); k++)
    chemin: for (const L of [460, 380, 300, 230, 170, 120]) {
      let best: { x: number; y: number; h: number; L: number; d: number } | null = null;
      for (let i = 0; i < grille.length; i++) {
        if (grille[i] < 44) continue;
        const [x, y] = noeud(i);
        for (let a = 0; a < 12; a++) {
          const h = (a * Math.PI) / 12,
            [C, S] = [Math.cos(h), Math.sin(h)];
          let d = grille[i];
          for (let u = 30; u < L / 2 + 30 && d >= 44; u += 30) {
            const e = Math.min(u, L / 2);
            d = Math.min(d, lire(x + e * C, y + e * S), lire(x - e * C, y - e * S));
          }
          if (d >= 44 && (!best || d < best.d)) best = { x, y, h, L, d };
        }
      }
      if (!best) continue;
      const { x, y, h } = best,
        W = (u: number, v: number): XY => [
          x + u * Math.cos(h) - v * Math.sin(h),
          y + u * Math.sin(h) + v * Math.cos(h),
        ];
      routes.push({ x, y, h, L, W, ph: des() });
      occuper(semer([W(-L / 2, 0), W(L / 2, 0)], 25).map((q) => [...q, 42]));
      break chemin;
    }

  const pompes: Pompe[] = [];
  if (station)
    for (const min of [62, 58]) {
      const axes = routes.flatMap((r) => semer([r.W(-r.L / 2, 0), r.W(r.L / 2, 0)], 25)),
        q = chercher(min, (p, d) => (axes.length ? loin(axes, p) : 0) + d * 0.1);
      if (!q) continue;
      // Pompes tournées vers la vue de départ.
      pompes.push({ x: q[0], y: q[1], h: Math.PI / 4 });
      occuper([[...q, 57]]);
      break;
    }

  const maisons: Maison[] = [],
    nm = Math.min(5, Math.max(1, Math.round(c.rad / 230))),
    rang = des() < 0.5 ? 1 : 0; // les moulins alternent avec les maisons
  for (let k = 0; k < nm; k++) {
    const q = chercher(
      58,
      (p, d) =>
        d -
        Math.min(
          260,
          loin(
            maisons.map((m) => [m.x, m.y]),
            p,
          ),
        ) *
          0.6,
    );
    if (!q) break;
    // Façade vers la vue de départ, avec un peu de fantaisie.
    maisons.push({
      x: q[0],
      y: q[1],
      h: (45 + (des() - 0.5) * 40) * (Math.PI / 180),
      moulin: k % 2 === rang,
      c: k,
    });
    occuper([[...q, 56]]);
  }

  // Les arbres du circuit gardent leur place s'ils ne gênent rien, les autres sont replantés.
  const arbres: Point[] = [],
    dehors = (q: Point) => ecart(q[0] - c.cx, q[1] - c.cy) > R - 20,
    ajouts = fond.filter((q) => q[2] > 40);
  c.trees.forEach((q) => {
    const gene = ajouts.some((o) => ecart(o[0] - q[0], o[1] - q[1]) < o[2] + 26);
    if (dehors(q) || !gene) arbres.push(q);
  });
  if (arbres.length) occuper(arbres.map((q) => [q[0], q[1], 26]));
  while (arbres.length < c.trees.length) {
    const q = chercher(38, (_, d) => -d);
    if (!q) break;
    arbres.push(q);
    occuper([[...q, 26]]);
  }

  // Les bonshommes se tiennent près de la voie, pour regarder passer le train.
  const bonshommes: Bonhomme[] = [],
    nb = Math.min(9, Math.max(3, Math.round(c.rad / 95)));
  for (let k = 0; k < nb; k++) {
    const q = chercher(
      20,
      (p, d) =>
        d * 1.5 -
        Math.min(
          320,
          loin(
            bonshommes.map((m) => [m.x, m.y]),
            p,
          ),
        ),
    );
    if (!q) break;
    const r = Math.min(26, libre(...q) - 14);
    bonshommes.push({ x: q[0], y: q[1], r, h: des() * 6.28, ph: des() * 20, c: k });
    occuper([[...q, r + 12]]);
  }

  // Fleurs, feuilles tombées ou petits tas de neige.
  const semis: XYZ[] = [];
  for (let k = 0; k < 400 && semis.length < Math.min(90, c.rad / 9); k++) {
    const a = des() * 6.28,
      d = Math.sqrt(des()) * R,
      q: XY = [c.cx + d * Math.cos(a), c.cy + d * Math.sin(a)];
    if (libre(...q) > 9 && loin(semis, q) > 26) semis.push([...q, des()]);
  }
  return (c.decor = { station, eaux, routes, pompes, maisons, arbres, bonshommes, semis });
}
