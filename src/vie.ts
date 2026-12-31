// Décors vivants : canards, véhicules, maisons, moulins, bonshommes, météo. Chaque fonction reçoit la scène `S`.
import { BLUE, INK, PINK, RED, YEL } from '../shared/data.ts';
import { circ, mix } from '../shared/geometry.ts';
import type { Point, XYZ } from '../shared/types.ts';
import type { Bonhomme, Decor, Maison, Pompe, Route } from './decor.ts';
import type { Objet, Scene } from './scene.ts';
import { TEINTES, type Saison } from './saisons.ts';

// Repère posé au sol : u vers l'avant, v vers la gauche, z vers le haut.
type Monde = (u: number, v: number, z?: number) => XYZ;
type Boite = [
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  z0: number,
  z1: number,
  couleur: string,
  resserrement?: number,
];
type Boule = [p: Point, rayon: number, couleur: string];
interface Vehicule {
  b: Boite[];
  r: [u: number, rayon: number][];
  boules?: [u: number, v: number, z: number, rayon: number, couleur: string][];
}

const CIEL = '#8FD3FF',
  BOIS = '#F0C48C',
  ECORCE = '#8A5428',
  TAU = Math.PI * 2;

// Couleur n° `i` de la liste, sans celle du tapis pour rester visible.
const choisir = (S: Scene, l: string[], i: number) => {
  const o = l.filter((c) => c !== S.c.rug);
  return o[i % o.length];
};
// Repère posé au sol, tourné de `h`.
const poser = (x: number, y: number, h: number): Monde => {
  const [C, D] = [Math.cos(h), Math.sin(h)];
  return (u, v, z = 0) => [x + u * C - v * D, y + u * D + v * C, z];
};
const boule = (S: Scene, p: Point, r: number, c: string) => {
  const q = S.P(p),
    x = S.x;
  x.fillStyle = c;
  x.beginPath();
  x.arc(q[0], q[1], r * S.k.s, 0, 7);
  x.fill();
};
// Face plane dans l'espace, peinte seulement si elle est tournée vers nous.
const face = (S: Scene, pts: Point[], c: string, toujours?: number) => {
  const q = pts.map((p) => S.P(p)),
    x = S.x;
  let ar = 0;
  q.forEach((p, i) => {
    const o = q[(i + 1) % q.length];
    ar += p[0] * o[1] - o[0] * p[1];
  });
  if (ar >= 0 && !toujours) return false;
  x.fillStyle = c;
  x.beginPath();
  q.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.closePath();
  x.fill();
  return true;
};
const boite = (S: Scene, W: Monde, [u0, u1, v0, v1, z0, z1, c, k = 1]: Boite) => {
  const pts = [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)],
    m = W((u0 + u1) / 2, (v0 + v1) / 2),
    up = k === 1 ? pts : pts.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k, 0]);
  S.ext(pts, z0, z1, c, mix(c, '#ffffff', 0.25), up);
};
// Couche de neige sur un toit, plus ou moins opaque selon l'épaisseur du moment.
const couche = (S: Scene, f: () => void) => {
  if (!S.toits) return;
  const a = S.x.globalAlpha;
  S.x.globalAlpha = a * Math.min(1, S.toits * 1.15);
  f();
  S.x.globalAlpha = a;
};
const ombre = (S: Scene, x: number, y: number, r: number) => {
  const g = S.P([x + r * 0.35, y - r * 0.35, 0]);
  S.x.fillStyle = 'rgba(42,16,54,.2)';
  S.x.beginPath();
  S.x.ellipse(g[0], g[1], r * S.k.s, r * S.k.s * S.k.sp, 0, 0, 7);
  S.x.fill();
};

// --- Au sol : eau, route, fleurs, feuilles tombées ---

export function sol(S: Scene, d: Decor, now: number) {
  const x = S.x,
    K = S.k,
    T = TEINTES[S.saison],
    gel = S.saison === 'hiver',
    t = S.rm.matches ? 0 : now / 1000;
  d.routes.forEach((r) => {
    const [a, b] = [S.P(r.W(-r.L / 2, 0)), S.P(r.W(r.L / 2, 0))];
    const bande = (l: number, c: string) => {
      const pts: Point[] = [];
      for (let i = 0; i <= 24; i++) {
        const e = (i / 24) * TAU - Math.PI / 2;
        pts.push(r.W((i < 12.5 ? 1 : -1) * (r.L / 2) + Math.cos(e) * l, Math.sin(e) * l));
      }
      x.fillStyle = c;
      S.poly(pts, 0);
      x.fill();
    };
    if (!a || !b) return;
    bande(38, gel ? '#B9B4C9' : '#4A4458');
    bande(35, gel ? '#8C869A' : '#5B5570');
    x.strokeStyle = '#FFFFFF';
    x.lineWidth = 3 * K.s;
    x.setLineDash([16 * K.s, 14 * K.s]);
    S.poly([r.W(-r.L / 2, 0), r.W(r.L / 2, 0)], 0);
    x.stroke();
    x.setLineDash([]);
  });
  d.eaux.forEach((e) => {
    if (e.neuve) {
      const bord = (k: number) =>
        Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * TAU,
            r = e.r * k * (1 + 0.06 * Math.sin(a * 3 + e.ph) + 0.03 * Math.sin(a * 5 - e.ph));
          return [e.x + r * Math.cos(a), e.y + r * Math.sin(a)];
        });
      x.fillStyle = gel ? '#FFFFFF' : S.saison === 'automne' ? '#E8B766' : '#F5DFA8';
      S.poly(bord(1.03), 0);
      x.fill();
      x.fillStyle = T.eau;
      S.poly(bord(0.92), 0);
      x.fill();
    }
    x.strokeStyle = '#FFFFFF';
    x.lineWidth = 3 * K.s;
    x.lineCap = 'round';
    if (gel)
      // Traces de patins sur la glace.
      [
        [-0.5, 0.2, 0.1, 0.45],
        [-0.1, -0.5, 0.45, -0.2],
        [-0.45, -0.2, -0.1, -0.05],
      ].forEach(([a, b, u, v]) => {
        S.poly(
          [
            [e.x + a * e.r, e.y + b * e.r],
            [e.x + u * e.r, e.y + v * e.r],
          ],
          0,
        );
        x.stroke();
      });
    else
      [
        [-0.3, 0.45],
        [0.3, -0.5],
      ].forEach(([a, b], i) => {
        const o = Math.sin(t * 1.4 + i * 2) * 6;
        S.poly(
          [
            [e.x + a * e.r + o - 12, e.y + b * e.r],
            [e.x + a * e.r + o + 12, e.y + b * e.r],
          ],
          0,
        );
        x.stroke();
      });
    x.lineCap = 'butt';
  });
  // Fleurs, feuilles ou neige : de simples touches de couleur.
  d.semis.forEach(([X, Y, h], i) => {
    const g = S.P([X, Y, 0]),
      c = T.semis[i % T.semis.length];
    if (S.saison === 'ete' && i % 2) return;
    x.fillStyle = c;
    if (gel) {
      x.beginPath();
      x.ellipse(g[0], g[1], (8 + h * 9) * K.s, (4 + h * 5) * K.s, 0, 0, 7);
      return x.fill();
    }
    if (S.saison === 'automne') {
      x.beginPath();
      x.ellipse(g[0], g[1], 8 * K.s, 4 * K.s, h * 6, 0, 7);
      return x.fill();
    }
    x.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + h,
        q = S.P([X + Math.cos(a) * 5, Y + Math.sin(a) * 5, 0]);
      x.moveTo(q[0], q[1]);
      x.arc(q[0], q[1], 3.4 * K.s, 0, 7);
    }
    x.fill();
    x.fillStyle = c === YEL ? '#FF8A2B' : YEL;
    x.beginPath();
    x.arc(g[0], g[1], 3 * K.s, 0, 7);
    x.fill();
  });
}

// --- Canards : ils nagent en rond, et patinent quand la mare est gelée ---

function canard(S: Scene, x: number, y: number, h: number, k: number, petit: boolean, t: number): Objet {
  const gel = S.saison === 'hiver',
    W = poser(x, y, h),
    e = petit ? 0.62 : 1.15,
    b = Math.sin(t * 3 + k * 2) * (gel ? 0 : 1.2),
    p = (u: number, v: number, z: number) => W(u * e, v * e, z * e + b),
    corps = petit ? '#FFE27A' : ['#FFFFFF', '#FFD02E', '#FFFFFF'][k % 3],
    plis = petit ? '#F2C43A' : ['#D9D5E2', '#E9AE12', '#D9D5E2'][k % 3];
  const picore = !gel && !petit && Math.sin(t * 0.5 + k * 2.4) > 0.93 ? 12 : 0;
  return {
    pts: circ(x, y, 22 * e, 8),
    z0: 0,
    z1: 46 * e,
    f: () => {
      const c = S.x,
        g = S.P([x, y, 0]);
      c.fillStyle = gel ? 'rgba(42,16,54,.18)' : 'rgba(255,255,255,.65)';
      c.beginPath();
      c.ellipse(g[0], g[1], 25 * e * S.k.s, 25 * e * S.k.s * S.k.sp, 0, 0, 7);
      c.fill();
      const tete: Boule[] = [
          [p(23 - picore * 0.2, 0, 29 - picore), 4.6, '#FF8A2B'],
          [p(13, 0, 31 - picore), 9.5, corps],
          [p(17.5, 6.5, 34 - picore), 1.9, INK],
          [p(17.5, -6.5, 34 - picore), 1.9, INK],
        ],
        peindre = (l: Boule[]) => l.forEach(([q, r, col]) => boule(S, q, r * e, col)),
        visage = () => {
          if (gel) peindre([[p(10, 0, 21), 7.8, petit ? BLUE : RED]]);
          peindre(tete.sort((a, b) => S.P(b[0])[2] - S.P(a[0])[2]));
        },
        loin = S.P(p(13, 0, 0))[2] > S.P(p(0, 0, 0))[2];
      if (loin) visage();
      peindre([
        [p(-9, 0, 10), 11, plis],
        [p(5, 0, 10), 11.5, plis],
        [p(-20, 0, 19), 4.5, corps],
        [p(-14, 0, 16), 7, corps],
        [p(-7, 0, 14), 10, corps],
        [p(4, 0, 14), 10.5, corps],
      ]);
      if (!loin) visage();
    },
  };
}
function canards(S: Scene, d: Decor, items: Objet[], t: number) {
  d.eaux.forEach((m, j) => {
    const gel = S.saison === 'hiver',
      n = m.r > 95 ? 3 : 2,
      suite = S.saison === 'printemps' ? 3 : 0,
      sens = j % 2 ? -1 : 1,
      w = (gel ? 0.55 : 0.24) * sens;
    for (let i = 0; i < n; i++) {
      const place = (a: number): XYZ => {
        const r = m.r * (0.52 + 0.1 * Math.sin(a * 2 + i)),
          b = a + (i * TAU) / n;
        return [m.x + r * Math.cos(b), m.y + r * Math.sin(b), b + (sens * Math.PI) / 2];
      };
      // Une glissade tourne par à-coups, la nage est régulière.
      const a = t * w + (gel ? Math.sin(t * 1.1 + i) * 0.35 * sens : 0) + j;
      items.push(canard(S, ...place(a), i, false, t));
      if (i) continue;
      // Au printemps, trois canetons suivent le premier.
      for (let k = 1; k <= suite; k++)
        items.push(canard(S, ...place(a - sens * (0.32 + k * 0.3)), k, true, t));
    }
  });
}

// --- Véhicules ---

// Boîtes [u0, u1, v0, v1, z0, z1, couleur, resserrement], puis roues [u, rayon].
const CABINE = (c: string): Boite[] => [
  [12, 34, -14, 14, 7, 36, c],
  [15, 34.6, -12, 12, 22, 33, CIEL],
];
const VEHICULES: Record<string, (couleur: string, t: number) => Vehicule> = {
  voiture: (c) => ({
    b: [
      [-30, 30, -14, 14, 6, 19, c],
      [-20, 13, -12, 12, 19, 32, CIEL, 0.82],
      [-16, 9, -10, 10, 32, 34, c],
    ],
    r: [
      [-18, 7],
      [18, 7],
    ],
  }),
  camion: (c) => ({
    b: [
      [-36, 12, -14, 14, 7, 14, INK],
      ...CABINE(c),
      [-36, 9, -14, 14, 14, 30, YEL],
      [-31, 4, -10, 10, 30, 38, BOIS],
    ],
    r: [
      [-24, 7.5],
      [22, 7.5],
    ],
  }),
  // Printemps et automne : le tracteur et sa remorque.
  tracteur: () => ({
    b: [
      [-2, 28, -9, 9, 10, 24, '#23A566'],
      [-18, -2, -11, 11, 10, 40, '#23A566'],
      [-19, -1, -12, 12, 40, 44, RED],
      [-56, -26, -13, 13, 10, 20, RED],
      [-53, -29, -10, 10, 20, 32, YEL, 0.8],
    ],
    r: [
      [-10, 12],
      [21, 7],
      [-42, 7],
    ],
  }),
  // Été : le marchand de glaces.
  glacier: (_, t) => ({
    b: [
      [-32, 16, -14, 14, 7, 38, PINK],
      [-26, 8, -14.6, 14.6, 20, 32, '#FFFFFF'],
      [16, 30, -14, 14, 7, 24, '#FFFFFF'],
      [-34, 18, -16, 16, 38, 42, '#FFFFFF'],
      [-13, -5, -4, 4, 42, 54, '#E89255', 1.5],
    ],
    r: [
      [-20, 7],
      [20, 7],
    ],
    boules: [[-9, 0, 60 + Math.sin(t * 4), 8, RED]],
  }),
  // Hiver : le chasse-neige, gyrophare compris.
  neige: (_, t) => ({
    b: [
      [-34, 10, -14, 14, 7, 28, '#FF8A2B'],
      [-30, 6, -11, 11, 28, 33, '#FFFFFF'],
      ...CABINE('#FF8A2B'),
      [38, 43, -20, 20, 2, 20, YEL],
    ],
    r: [
      [-22, 7.5],
      [20, 7.5],
    ],
    boules: [[22, 0, 39, 4, Math.sin(t * 9) > 0 ? '#FFE98A' : RED]],
  }),
};
const FLOTTE: Record<Saison, string[]> = {
  printemps: ['voiture', 'tracteur', 'camion'],
  ete: ['glacier', 'voiture', 'camion'],
  automne: ['tracteur', 'camion', 'voiture'],
  hiver: ['neige', 'voiture', 'camion'],
};
function vehicule(S: Scene, W: Monde, type: string, couleur: string, t: number): Objet {
  const { b, r, boules = [] } = VEHICULES[type](couleur, t),
    u0 = Math.min(...b.map((q) => q[0])),
    u1 = Math.max(...b.map((q) => q[1]));
  return {
    nu: 1,
    pts: [W(u0, -18), W(u1, -18), W(u1, 18), W(u0, 18)],
    z0: 0,
    z1: 66,
    f: () => {
      const m = W((u0 + u1) / 2, 0),
        x = S.x;
      ombre(S, m[0], m[1], 26);
      // Du plus loin au plus près ; à égalité de place, du bas vers le haut.
      const prof = (q: Boite) => S.P(W((q[0] + q[1]) / 2, 0))[2],
        porte = (p: Boite, q: Boite) => q[4] >= p[5] - 1 && q[0] < p[1] && q[1] > p[0],
        dedans = (p: Boite, q: Boite) => q[0] >= p[0] && q[4] > p[4] && q[5] < p[5],
        l = [...b].sort((p, q) => prof(q) - prof(p)),
        fait = new Set<Boite>(),
        peindre = (q: Boite) => {
          if (fait.has(q)) return;
          fait.add(q);
          b.forEach((p) => p !== q && (porte(p, q) || dedans(p, q)) && peindre(p));
          boite(S, W, q);
        };
      l.forEach(peindre);
      const s = S.P(W(0, 1))[2] < S.P(W(0, -1))[2] ? 1 : -1;
      r.forEach(([u, k]) => {
        const cercles: [number, string][] = [
          [k, INK],
          [k * 0.45, '#D9D5E2'],
        ];
        cercles.forEach(([e, c]) => {
          x.fillStyle = c;
          S.poly(
            Array.from({ length: 14 }, (_, i) =>
              W(u + e * Math.cos((i / 14) * TAU), 15 * s, k + e * Math.sin((i / 14) * TAU)),
            ),
            0,
          );
          x.fill();
        });
      });
      boules.forEach(([u, v, z, k, c]) => boule(S, W(u, v, z), k, c));
    },
  };
}
// Position sur la route : deux lignes droites et deux demi-tours. On roule à droite.
export function surRoute(r: Pick<Route, 'L' | 'W' | 'h'>, d: number): XYZ {
  const e = 17,
    D = Math.PI * e,
    L = r.L,
    T = 2 * (L + D);
  d = ((d % T) + T) % T;
  let u: number, v: number, h: number;
  if (d < L) [u, v, h] = [d - L / 2, -e, 0];
  else if (d < L + D) {
    const a = (d - L) / e;
    [u, v, h] = [L / 2 + Math.sin(a) * e, -Math.cos(a) * e, a];
  } else if (d < 2 * L + D) [u, v, h] = [L / 2 - (d - L - D), e, Math.PI];
  else {
    const a = (d - 2 * L - D) / e;
    [u, v, h] = [-L / 2 - Math.sin(a) * e, Math.cos(a) * e, Math.PI + a];
  }
  return [...r.W(u, v), r.h + h];
}
function vehicules(S: Scene, d: Decor, items: Objet[], t: number) {
  d.routes.forEach((r, j) => {
    const T = 2 * (r.L + Math.PI * 17),
      n = r.L > 280 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const [x, y, h] = surRoute(r, t * 62 + r.ph * T + (i * T) / n);
      items.push(
        vehicule(
          S,
          poser(x, y, h),
          FLOTTE[S.saison][(i + j * 2) % 3],
          choisir(S, [RED, BLUE, '#FF8A2B'], i + j),
          t,
        ),
      );
    }
  });
}

// --- Maisons et moulins ---

const MURS = ['#FFFFFF', YEL, PINK, CIEL, '#FFE9C9'],
  TOITS = [RED, BLUE, '#54306A', '#E8894B', '#23A566'];
function maison(S: Scene, m: Maison): Objet {
  const W = poser(m.x, m.y, m.h),
    mur = MURS[m.c % 5],
    lum = S.saison === 'hiver' || S.saison === 'automne' ? '#FFD02E' : CIEL,
    vitre = mur === lum ? '#FFFFFF' : lum;
  const carre = (u0: number, u1: number, z0: number, z1: number, v: number, c: string) =>
      face(S, [W(u0, v, z0), W(u1, v, z0), W(u1, v, z1), W(u0, v, z1)], c),
    cote = (v0: number, v1: number, z0: number, z1: number, u: number, c: string) =>
      face(S, [W(u, v0, z0), W(u, v1, z0), W(u, v1, z1), W(u, v0, z1)], c);
  return {
    pts: [W(-46, -36), W(46, -36), W(46, 36), W(-46, 36)],
    z0: 0,
    z1: 104,
    cheminee: () => W(8, 1, 106),
    f: () => {
      ombre(S, m.x, m.y, 50);
      boite(S, W, [-40, 40, -30, 30, 0, 48, mur]);
      carre(-9, 9, 0, 32, -30.5, m.c % 2 ? RED : BLUE);
      carre(-32, -16, 18, 34, -30.5, vitre);
      carre(16, 32, 18, 34, -30.5, vitre);
      cote(-12, 12, 18, 36, 40.5, vitre);
      boite(S, W, [-46, 46, -36, 36, 48, 84, choisir(S, TOITS, m.c), 0.42]);
      couche(S, () => boite(S, W, [-37.2, 37.2, -29.1, 29.1, 60, 86, '#F4F1FA', 0.5]));
      boite(S, W, [3, 14, -4, 7, 82, 104, '#B9602F']);
    },
  };
}
function moulin(S: Scene, m: Maison, a: number): Objet {
  const W = poser(m.x, m.y, m.h),
    toit = choisir(S, [RED, BLUE], 0),
    toile = m.c % 2 ? YEL : '#FFFFFF';
  const ailes = () => {
    const x = S.x;
    for (let k = 0; k < 4; k++) {
      const b = a + (k * Math.PI) / 2,
        p = (r: number, o: number) =>
          W(Math.cos(b) * r - Math.sin(b) * o, -30, 88 + Math.sin(b) * r + Math.cos(b) * o);
      face(S, [p(12, 0), p(52, 0), p(52, 15), p(12, 13)], toile, 1);
      x.strokeStyle = ECORCE;
      x.lineWidth = 3.4 * S.k.s;
      S.poly([p(0, 0), p(54, 0)], 0);
      x.stroke();
    }
    boule(S, W(0, -31, 88), 6, RED);
  };
  return {
    pts: [W(-50, -34), W(50, -34), W(50, 26), W(-50, 26)],
    z0: 0,
    z1: 142,
    f: () => {
      const dev = S.P(W(0, -30))[2] < S.P(W(0, 0))[2];
      ombre(S, m.x, m.y, 40);
      if (!dev) ailes();
      const c = (r: number) => circ(m.x, m.y, r, 8);
      S.ext(c(32), 0, 78, '#FFE9C9', '#FFE9C9', c(22));
      face(S, [W(-8, -29.6, 0), W(8, -29.6, 0), W(8, -27, 26), W(-8, -27, 26)], RED);
      S.ext(c(27), 78, 110, toit, mix(toit, '#ffffff', 0.25), c(7));
      couche(S, () => S.ext(c(20), 90, 112, '#F4F1FA', '#FFFFFF', c(6)));
      if (dev) ailes();
    },
  };
}

// Station essence en bois : socle brut, deux pompes bleues, toit rouge. Cotes estimées sur photo.
export function essence(S: Scene, m: Pompe): Objet {
  const W = poser(m.x, m.y, m.h);
  const plan = (s: number, u0: number, u1: number, z0: number, z1: number, c: string) => {
    const p = [W(u0, 9.3 * s, z0), W(u1, 9.3 * s, z0), W(u1, 9.3 * s, z1), W(u0, 9.3 * s, z1)];
    face(S, s < 0 ? p : p.reverse(), c);
  };
  const poteau = (u: number) => () => boite(S, W, [u - 4, u + 4, -4, 4, 9, 64, '#DDB083']);
  const pompe = (u: number, n: number) => () => {
    boite(S, W, [u - 11, u + 11, -9, 9, 9, 50, '#1F5FAE']);
    [-1, 1].forEach((s) => {
      // `a` et `b` comptent vers la droite de celui qui regarde la pompe.
      const r = (a: number, b: number, z0: number, z1: number, c: string) =>
        s < 0 ? plan(s, u + a, u + b, z0, z1, c) : plan(s, u - b, u - a, z0, z1, c);
      r(-9, 9, 33, 48, '#FFFFFF');
      r(-8, -1, 42, 47, '#E2402F');
      r(-1, 8, 42, 47, YEL);
      const chiffre: [number, number, number, number][] =
        n > 1
          ? [
              [-6, -3, 46, 46.6],
              [-3.6, -3, 44.5, 46.6],
              [-6, -3, 44.2, 44.8],
              [-6, -5.4, 42.6, 44.8],
              [-6, -3, 42.6, 43.2],
            ]
          : [[-5, -4, 42.6, 46.6]];
      chiffre.forEach((q) => r(...q, '#FFFFFF'));
      [-7, -3.6, -0.2, 3.2].forEach((a) => r(a, a + 2.6, 35, 40.5, INK));
      r(3, 8.5, 26, 31, YEL);
      r(-4, 1, 17, 28, '#FFFFFF');
      r(-2.4, -0.6, 19, 26, n > 1 ? '#3F86D0' : '#E2402F');
      r(-8, -6.8, 11, 27, INK);
      r(-8, -2.4, 26, 27.2, INK);
    });
  };
  return {
    pts: [W(-50, -27), W(50, -27), W(50, 27), W(-50, 27)],
    z0: 0,
    z1: 74,
    f: () => {
      ombre(S, m.x, m.y, 48);
      boite(S, W, [-50, 50, -27, 27, 0, 9, '#D3A574']);
      const debout: [number, () => void][] = [
        [-36, poteau(-36)],
        [-14, pompe(-14, 1)],
        [14, pompe(14, 2)],
        [36, poteau(36)],
      ];
      debout.sort((a, b) => S.P(W(b[0], 0))[2] - S.P(W(a[0], 0))[2]).forEach(([, f]) => f());
      boite(S, W, [-48, 48, -26, 26, 64, 72, '#C9222E']);
      couche(S, () => boite(S, W, [-46, 46, -24.5, 24.5, 72, 76, '#F4F1FA']));
    },
  };
}

type Passage = (x: number, y: number) => boolean;
// --- Bonshommes en bois, et le bonhomme de neige ---

const HABITS = [RED, BLUE, YEL, '#4CCB83', PINK, '#FF8A2B', CIEL],
  PEAUX = ['#F6CFA0', '#C98F52', '#8A5428', '#FFE0BD'];
function bonhomme(S: Scene, b: Bonhomme, t: number, train: Passage): Objet {
  const joie = train(b.x, b.y),
    calme = S.rm.matches ? 0 : 1,
    // Petite promenade, avec une pause à chaque bout. Le train qui passe arrête tout : on saute et on salue.
    va = Math.max(-1, Math.min(1, Math.sin(t * 0.45 + b.ph) * 1.7)) * b.r * calme,
    bouge = !joie && Math.abs(Math.cos(t * 0.45 + b.ph)) > 0.8 ? 1 : 0,
    x = b.x + va * Math.cos(b.h),
    y = b.y + va * Math.sin(b.h),
    z = calme * (joie ? Math.abs(Math.sin(t * 7 + b.ph)) * 13 : bouge * Math.abs(Math.sin(t * 6)) * 2.5),
    dx = calme * (bouge ? Math.sin(t * 6) * 2.4 : 0),
    habit = choisir(S, HABITS, b.c),
    chapeau = choisir(S, HABITS, b.c + 3),
    gel = S.saison === 'hiver';
  return {
    pts: circ(x, y, 13, 8),
    z0: 0,
    z1: 74,
    nu: 1,
    f: () => {
      const c = (r: number, o = 0) => circ(x + o, y, r, 10),
        cote = [S.k.cy, -S.k.sy]; // droite de l'écran
      ombre(S, x, y, 11);
      const bras = (s: number) =>
        boule(
          S,
          [x + cote[0] * 12 * s + dx, y + cote[1] * 12 * s, z + (joie ? 42 + Math.sin(t * 14 + s) * 3 : 22)],
          4,
          habit,
        );
      bras(-1);
      bras(1);
      S.ext(c(11), z, z + 31, habit, habit, c(7.5, dx));
      boule(S, [x + dx, y, z + 40], 10.5, PEAUX[b.c % 4]);
      if (gel) {
        S.ext(c(9.5, dx), z + 29, z + 34, chapeau, chapeau);
        S.ext(c(11, dx), z + 44, z + 49, '#FFFFFF', '#FFFFFF');
        S.ext(c(10, dx), z + 49, z + 57, chapeau, chapeau, c(4, dx));
        boule(S, [x + dx, y, z + 60], 4, '#FFFFFF');
      } else if (S.saison === 'ete') {
        S.ext(c(16, dx), z + 45, z + 47, '#F2C230', YEL);
        S.ext(c(9.5, dx), z + 47, z + 54, '#F2C230', YEL, c(7.5, dx));
      } else S.ext(c(11, dx), z + 45, z + 53, chapeau, mix(chapeau, '#ffffff', 0.25), c(6.5, dx));
    },
  };
}
function bonhommeDeNeige(S: Scene, b: Bonhomme): Objet {
  return {
    nu: 1,
    pts: circ(b.x, b.y, 18, 8),
    z0: 0,
    z1: 84,
    f: () => {
      const { x, y } = b,
        // Le visage regarde du côté de la vue de départ.
        W = poser(x, y, -Math.PI / 4),
        vu = S.P(W(1, 0))[2] < S.P(W(0, 0))[2];
      ombre(S, x, y, 18);
      const deux = (z: number, r: number) => {
        boule(S, [x, y, z], r, '#C9D8EE');
        boule(S, [x - S.k.cy * r * 0.12, y + S.k.sy * r * 0.12, z + r * 0.12], r * 0.87, '#FFFFFF');
      };
      deux(16, 19);
      deux(42, 14);
      S.ext(circ(x, y, 11), 50, 55, RED, RED);
      if (!vu) boule(S, W(14, 0, 61), 3, '#FF8A2B');
      deux(63, 11);
      if (vu) {
        boule(S, W(12, 0, 61), 3.2, '#FF8A2B');
        [-4.5, 4.5].forEach((v) => boule(S, W(9, v, 66), 1.8, INK));
        [38, 45].forEach((z) => boule(S, W(13, 0, z), 2, INK));
      }
      S.ext(circ(x, y, 13), 71, 73, INK, '#54306A');
      S.ext(circ(x, y, 8), 73, 86, INK, '#54306A');
    },
  };
}

// --- Arbres ---

export function arbre(S: Scene, [X, Y]: Point, i: number, t: number, v: number): Objet {
  const r = 34 + (i % 3) * 8,
    T = TEINTES[S.saison],
    [sombre, clair] = T.feuilles[i % T.feuilles.length],
    gel = S.saison === 'hiver',
    sapin = gel && i % 2 === 0,
    // Balancement léger, plus fort dans la rafale, qui pousse vers la droite de l'écran.
    b = S.rm.matches ? 0 : Math.sin(t * 1.3 + i) * 1.5 + v * (9 + Math.sin(t * 8 + i * 2) * 4);
  return {
    nu: 1,
    pts: circ(X, Y, r * 0.8, 8),
    z0: 0,
    z1: 58 + r * 1.5,
    f: () => {
      const x = S.x,
        s = S.k.s,
        g = S.P([X, Y, 0]),
        h = S.P([X, Y, 58 + r * 0.5]),
        c = [h[0] + b * s, h[1] + Math.abs(b) * 0.15 * s];
      x.fillStyle = 'rgba(42,16,54,.22)';
      x.beginPath();
      x.ellipse(g[0] + 12 * s, g[1] + 6 * s, r * s * 0.9, r * s * 0.9 * S.k.sp, 0, 0, 7);
      x.fill();
      if (sapin) {
        S.ext(circ(X, Y, 7, 8), 0, 22, ECORCE, ECORCE);
        const D = b * 0.35;
        [
          [r * 0.95, 18, 58],
          [r * 0.76, 44, 80],
          [r * 0.55, 68, 104],
        ].forEach(([R, z0, z1], k) => {
          const e = (q: number, m: number) => circ(X + D * m * S.k.cy, Y - D * m * S.k.sy, q, 12);
          S.ext(e(R, k / 3), z0, z1, clair, clair, e(2, (k + 1) / 3));
          S.ext(
            e(R * 0.55, k / 3 + 0.15),
            z0 + (z1 - z0) * 0.45,
            z1,
            '#FFFFFF',
            '#FFFFFF',
            e(1.5, (k + 1) / 3),
          );
        });
        return;
      }
      x.strokeStyle = ECORCE;
      x.lineWidth = 11 * s;
      x.beginPath();
      x.moveTo(g[0], g[1]);
      x.quadraticCurveTo(h[0], (g[1] + h[1]) / 2, c[0], c[1]);
      x.stroke();
      const rond = (dx: number, dy: number, k: number, col: string) => {
        x.fillStyle = col;
        x.beginPath();
        x.arc(c[0] + dx * r * s, c[1] + dy * r * s, k * r * s, 0, 7);
        x.fill();
      };
      rond(0, 0, 1, sombre);
      x.save();
      x.clip();
      rond(-0.3, -0.32, 0.86, clair);
      if (gel) rond(-0.15, -0.95, 0.95, '#FFFFFF');
      x.restore();
    },
  };
}

// Papillons, au printemps et en été, autour des arbres.
function papillons(S: Scene, d: Decor, items: Objet[], t: number) {
  if (S.rm.matches || (S.saison !== 'printemps' && S.saison !== 'ete')) return;
  d.arbres.slice(0, 3).forEach(([X, Y], i) => {
    const a = t * 0.5 + i * 2,
      x = X + Math.cos(a) * 70 + Math.sin(a * 2.7) * 16,
      y = Y + Math.sin(a * 1.3) * 70,
      z = 62 + Math.sin(a * 3.1) * 18,
      bat = 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + i));
    items.push({
      pts: circ(x, y, 9, 6),
      z0: z - 8,
      z1: z + 8,
      f: () => {
        const p = S.P([x, y, z]),
          s = S.k.s,
          c = S.x;
        c.fillStyle = [YEL, PINK, '#FFFFFF'][i];
        [-1, 1].forEach((e) => {
          c.beginPath();
          c.ellipse(p[0] + e * 6 * bat * s, p[1] - 3 * s, 7 * bat * s, 8 * s, e * 0.4, 0, 7);
          c.ellipse(p[0] + e * 4 * bat * s, p[1] + 5 * s, 4.5 * bat * s, 5 * s, 0, 0, 7);
          c.fill();
        });
        c.fillStyle = INK;
        c.fillRect(p[0] - 1.2 * s, p[1] - 7 * s, 2.4 * s, 14 * s);
      },
    });
  });
}

// Ajoute à `items` tout ce qui vit autour de la voie. `train(x, y)` dit si un train passe tout près.
export function peupler(S: Scene, d: Decor, items: Objet[], t: number, train: Passage) {
  canards(S, d, items, t);
  vehicules(S, d, items, t);
  d.pompes.forEach((m) => items.push(essence(S, m)));
  d.maisons.forEach((m) => items.push(m.moulin ? moulin(S, m, S.ailes) : maison(S, m)));
  d.bonshommes.forEach((b, i) =>
    items.push(!i && S.saison === 'hiver' ? bonhommeDeNeige(S, b) : bonhomme(S, b, t, train)),
  );
  papillons(S, d, items, t);
}

// Flocons, pétales ou feuilles en l'air, tirés pour une saison et une taille d'écran.
export type Vol = { x: number; y: number; k: number; p: number; c: string }[] & {
  saison?: Saison;
  n?: number;
};
// --- Météo, en coordonnées d'écran : neige, pétales, feuilles, traits de vent ---

export function meteo(S: Scene, now: number, dt: number, v: number) {
  if (S.rm.matches) return;
  const x = S.x,
    s = S.saison,
    { W, H } = S,
    T = TEINTES[s],
    ha = (W * H) / 330000,
    n = Math.round(
      s === 'hiver'
        ? Math.min(150, 58 * ha)
        : s === 'automne'
          ? Math.min(40, 15 * ha)
          : s === 'printemps'
            ? Math.min(32, 12 * ha)
            : 0,
    );
  if (S.vole.saison !== s || S.vole.n !== n) {
    const vole: Vol = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      k: 0.5 + Math.random() * 0.8,
      p: Math.random() * 6.3,
      c: T.vole[i % T.vole.length],
    }));
    vole.saison = s;
    vole.n = n;
    S.vole = vole;
  }
  const t = now / 1000;
  S.vole.forEach((q) => {
    const chute = s === 'hiver' ? 46 : 38;
    q.x += (Math.sin(t * 1.2 + q.p) * 16 + 8 + v * 230) * q.k * dt;
    q.y += (chute + (s === 'hiver' ? 0 : Math.sin(t * 2 + q.p) * 22) - v * 14) * q.k * dt;
    if (q.y > H + 12) [q.x, q.y] = [Math.random() * W, -12];
    if (q.x > W + 12) [q.x, q.y] = [-12, Math.random() * H];
    if (s === 'hiver') {
      x.fillStyle = q.c;
      x.beginPath();
      x.arc(q.x, q.y, 3.4 * q.k, 0, 7);
      return x.fill();
    }
    x.save();
    x.translate(q.x, q.y);
    x.rotate(Math.sin(t * 1.6 + q.p) + q.p + v * t * 0.02);
    x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 2.2 + q.p)));
    x.fillStyle = q.c;
    const l = (s === 'automne' ? 9 : 5.5) * q.k;
    x.beginPath();
    x.moveTo(-l, 0);
    x.quadraticCurveTo(0, -l * 0.95, l, 0);
    x.quadraticCurveTo(0, l * 0.95, -l, 0);
    x.fill();
    if (s === 'automne') {
      x.strokeStyle = 'rgba(42,16,54,.35)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(-l * 1.35, 0);
      x.lineTo(l * 0.7, 0);
      x.stroke();
    }
    x.restore();
  });
  if (v < 0.05) return;
  // Trois traits qui filent et s'enroulent pendant la rafale.
  const u = ((t % 15) / 15 - 0.44) / 0.32;
  x.strokeStyle = '#FFFFFF';
  x.lineCap = 'round';
  x.lineWidth = 3;
  [0, 1, 2].forEach((i) => {
    const l = Math.min(220, W * 0.36) * (1 - i * 0.18),
      a = S.cam.x - W * 0.62 + (u * 1.5 + i * 0.12) * W * 0.8,
      y = S.cam.y + (i - 1) * Math.min(90, H * 0.1) - 20;
    x.globalAlpha = v * 0.75;
    x.beginPath();
    x.moveTo(a, y);
    x.bezierCurveTo(a + l * 0.35, y - 14, a + l * 0.6, y + 12, a + l, y - 2);
    x.arc(a + l, y - 14, 12, Math.PI / 2, -Math.PI * 0.9, true);
    x.stroke();
  });
  x.lineCap = 'butt';
  x.globalAlpha = 1;
}
