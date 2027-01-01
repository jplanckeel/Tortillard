// Vue du conducteur : la scène vue en perspective depuis le nez du train, toujours sur un canvas 2D.
// Les dessins de scene.ts, vie.ts et batiments.ts servent tels quels : seuls changent la projection, le découpage
// de ce qui passe derrière l'œil et le sens du tri. Une vue en relief projette en parallèle, celle-ci vers un point.
import { INK } from '../shared/data.ts';
import { berge, circ, mix, offset, repere } from '../shared/geometry.ts';
import type { Circuit, Ligne, Point, RailPose, XY, XYZ } from '../shared/types.ts';
import { decorer, LAC, RIVIERE } from './decor.ts';
import type { Objet, Scene, TrainPose } from './scene.ts';
import { ranger } from './ordre.ts';
import { TEINTES, vent, type Saison } from './saisons.ts';
import { arbre, meteo, peupler, sol } from './vie.ts';

// Œil du conducteur. `cap` : direction au sol, en radians. `pique` : angle vers le bas. `f` : focale en pixels.
export interface Oeil {
  p: XYZ;
  cap: number;
  pique: number;
  f: number;
  x: number; // centre de la vitre
  y: number;
}
// Pare-brise, en pixels de l'écran.
export interface Vitre {
  x: number;
  y: number;
  w: number;
  h: number;
}
// Point projeté : [x, y, distance à l'œil, puis repère de l'œil : droite, bas, profondeur].
type Vu = [x: number, y: number, d: number, X: number, Y: number, Z: number];
export const PRES = 5; // mm devant l'œil : plus près, on découpe

const HAUTEUR = 45, // œil au-dessus du rail
  TAB = 14, // épaisseur d'un rail
  DEMI = 20; // demi-largeur d'un rail

export function projeter(o: Oeil, p: Point, dz = 0): Vu {
  const a = p[0] - o.p[0],
    b = p[1] - o.p[1],
    c = (p[2] || 0) + dz - o.p[2],
    C = Math.cos(o.cap),
    S = Math.sin(o.cap),
    u = a * C + b * S,
    X = a * S - b * C,
    cp = Math.cos(o.pique),
    sp = Math.sin(o.pique),
    Y = -(c * cp + u * sp),
    Z = u * cp - c * sp,
    k = o.f / Math.max(PRES, Z);
  return [o.x + X * k, o.y + Y * k, Math.sqrt(a * a + b * b + c * c), X, Y, Z];
}
// Partie du polygone située devant l'œil, en pixels.
export function decouper(o: Oeil, q: Point[]): Point[] {
  if (q.every((p) => p[5] >= PRES)) return q;
  const r: Point[] = [];
  q.forEach((b, i) => {
    const a = q[(i || q.length) - 1];
    if (a[5] >= PRES !== b[5] >= PRES) {
      const t = (PRES - a[5]) / (b[5] - a[5]),
        k = o.f / PRES;
      r.push([o.x + (a[3] + (b[3] - a[3]) * t) * k, o.y + (a[4] + (b[4] - a[4]) * t) * k]);
    }
    if (b[5] >= PRES) r.push(b);
  });
  return r;
}
// Négatif si la face est tournée vers l'œil. Juste même quand une partie de la face est derrière lui.
export function aire(q: Point[]) {
  const [, , , a, b, c] = q[0];
  let s = 0;
  for (let i = 1; i < q.length - 1; i++) {
    const [, , , d, e, f] = q[i],
      [, , , g, h, j] = q[i + 1];
    s += a * (e * j - f * h) - b * (d * j - f * g) + c * (d * h - e * g);
  }
  return s;
}

// Couleur d'un mur selon son orientation : la lumière vient toujours du même côté du circuit.
const tons = new Map<string, string>();
function ombrer(c: string, a: Point, b: Point) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.sqrt(dx * dx + dy * dy) || 1,
    n = Math.round(4 * (1 - (dy * 0.5 + dx * 0.86) / l)), // 0 au soleil, 8 à l'ombre
    k = c + n;
  let t = tons.get(k);
  if (!t) tons.set(k, (t = mix(c, INK, n * 0.045)));
  return t;
}
const peindre = (S: Scene, pts: Point[], c: string, toujours = false) => {
  const q = pts.map((p) => S.P(p)) as Point[];
  if (!toujours && aire(q) >= 0) return;
  const x = S.x;
  x.fillStyle = x.strokeStyle = c;
  x.lineWidth = 0.7;
  S.tracer(q);
  x.closePath();
  x.fill();
  x.stroke();
};
// Équivalent de Scene.ext : murs, dessus et dessous d'un volume convexe.
export function volume(S: Scene, pts: Point[], h0: number, h1: number, c: string, top: string, up: Point[]) {
  const a = (l: Point[], z: number) => l.map((p) => [p[0], p[1], (p[2] || 0) + z]),
    bas = a(pts, h0),
    haut = a(up, h1);
  pts.forEach((p, i) => {
    const j = (i + 1) % pts.length;
    peindre(S, [bas[i], bas[j], haut[j], haut[i]], ombrer(c, p, pts[j]));
  });
  peindre(S, [...bas].reverse(), mix(c, INK, 0.45));
  if (!top) return;
  peindre(S, haut, top);
  if (S.toits) peindre(S, haut, `rgba(255,255,255,${S.toits})`);
}
// Trait de largeur `l`, en mm, posé à plat. `tirets` : [plein, vide].
export function ruban(S: Scene, pts: Point[], l: number, tirets?: XY) {
  const x = S.x;
  x.beginPath();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d],
      n = (l / 2) * uy,
      m = (-l / 2) * ux,
      pas = tirets ? tirets[0] + tirets[1] : d;
    for (let k = 0; k < d; k += pas) {
      const e = Math.min(d, k + (tirets ? tirets[0] : d)),
        z = (t: number) => (a[2] || 0) + (((b[2] || 0) - (a[2] || 0)) * t) / d,
        P = (t: number, s: number) => S.P([a[0] + ux * t + n * s, a[1] + uy * t + m * s, z(t)]);
      S.tracer([P(k, 1), P(e, 1), P(e, -1), P(k, -1)], true);
      x.closePath();
    }
  }
  x.fill();
}

// Bout de rail droit : quatre coins au sol et altitude du dessus à chaque bout.
interface Troncon {
  p: RailPose;
  i: number;
  c: [XY, XY, XY, XY]; // arrière droite, avant droite, avant gauche, arrière gauche
  z: XY;
  haut: boolean;
  bouts: [boolean, boolean]; // début et fin de la voie : ailleurs, le rail continue
  gorges: Ligne[]; // contour de chaque rainure
}
const voies = new WeakMap<Circuit, Troncon[]>();
function troncons(c: Circuit) {
  let o = voies.get(c);
  if (o) return o;
  o = c.pieces.flatMap((p, i) => {
    const haut = p.lines[0].some((q) => q[2] > 0);
    return p.lines.flatMap((l) => {
      const [d, g, ...r] = [-DEMI, DEMI, -15.7, -10.3, 10.3, 15.7].map((k) => offset(l, k)),
        xy = (q: Point): XY => [q[0], q[1]];
      return l.slice(1).map((b, j): Troncon => ({
        p,
        i,
        haut,
        c: [xy(d[j]), xy(d[j + 1]), xy(g[j + 1]), xy(g[j])],
        z: [l[j][2] + TAB, b[2] + TAB],
        bouts: [!j, j === l.length - 2],
        // Bords communs d'un tronçon au suivant, pour une rainure sans cran dans les courbes.
        gorges: [0, 2].map((k) =>
          [r[k][j], r[k][j + 1], r[k + 1][j + 1], r[k + 1][j]].map((q) => [q[0], q[1], q[2] + TAB + 0.1]),
        ),
      }));
    });
  });
  voies.set(c, o);
  return o;
}
const PIERRE = (p: RailPose) => p.t === 'P' || p.t === 'GA',
  // Deux bois un peu différents, un rail sur deux : on voit défiler les rails.
  dessus = (t: Troncon) => (PIERRE(t.p) ? '#A79FB6' : t.i % 2 ? '#F0C48C' : '#EBBB80'),
  flanc = (t: Troncon) => (PIERRE(t.p) ? '#5A5368' : '#B57A3D');
const coins = (t: Troncon): Point[] => t.c.map((q, k) => [q[0], q[1], t.z[k === 1 || k === 2 ? 1 : 0]]);
function flancs(S: Scene, t: Troncon) {
  const h = coins(t),
    bas = h.map((q) => [q[0], q[1], t.p.hi ? q[2] - TAB : 0]);
  for (let k = 0; k < 4; k++) {
    // Un pont s'appuie toujours sur le rail voisin : son bout ne se voit pas.
    if (k % 2 && (t.haut || !t.bouts[k === 1 ? 1 : 0])) continue;
    const j = (k + 1) % 4;
    peindre(S, [bas[k], bas[j], h[j], h[k]], ombrer(flanc(t), t.c[k], t.c[j]));
  }
  if (t.p.hi) peindre(S, [...bas].reverse(), '#8A5A2C');
}
const gorges = (S: Scene, l: Troncon[]) =>
  l.forEach((t) => {
    t.gorges.forEach((g) => peindre(S, g, PIERRE(t.p) ? '#2E2838' : '#B57A3D'));
  });
// Petit trait sombre au début de chaque rail, là où deux rails s'emboîtent.
const joints = (S: Scene, p: RailPose) => {
  S.x.fillStyle = '#9A6431';
  p.lines.forEach((l) => {
    const a = l[0],
      b = l[1],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      n = [(-(b[1] - a[1]) / d) * DEMI, ((b[0] - a[0]) / d) * DEMI],
      z = a[2] + TAB + 0.2;
    ruban(
      S,
      [
        [a[0] - n[0], a[1] - n[1], z],
        [a[0] + n[0], a[1] + n[1], z],
      ],
      2.4,
    );
  });
};

const CIEL: Record<Saison, [haut: string, bas: string]> = {
  printemps: ['#6EC3FF', '#E3F5FF'],
  ete: ['#3FA9F5', '#D2EEFF'],
  automne: ['#7FB4DE', '#FFE6C4'],
  hiver: ['#A9C4E4', '#F4F7FF'],
};
const COLLINES: Record<Saison, [loin: string, pres: string]> = {
  printemps: ['#A9DDB4', '#7FCB8C'],
  ete: ['#9AD6A6', '#5FBF7B'],
  automne: ['#EBC79A', '#DDA065'],
  hiver: ['#E3EBF7', '#FFFFFF'],
};
// Ciel, nuages et collines, qui tournent avec le regard mais ne s'approchent jamais.
function horizon(S: Scene, o: Oeil, v: Vitre, t: number) {
  const x = S.x,
    hz = o.y - o.f * Math.tan(o.pique),
    [haut, bas] = CIEL[S.saison],
    g = x.createLinearGradient(0, hz - v.h * 0.75, 0, hz);
  g.addColorStop(0, haut);
  g.addColorStop(1, bas);
  x.fillStyle = g;
  x.fillRect(v.x, v.y, v.w, v.h);
  // Place d'une direction sur l'écran, ou null si elle est derrière nous.
  const vers = (a: number) => {
    const d = Math.atan2(Math.sin(o.cap - a), Math.cos(o.cap - a));
    return Math.abs(d) < 1.35 ? o.x + o.f * Math.tan(d) : null;
  };
  x.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 7; i++) {
    const X = vers(i * 0.9 + (i % 3) * 0.2 + t * 0.006);
    if (X == null) continue;
    const r = o.f * (0.045 + (i % 3) * 0.014),
      Y = hz - o.f * (0.24 + (i % 4) * 0.075);
    x.beginPath();
    [
      [-1.5, 0.25, 0.7],
      [-0.5, -0.15, 1],
      [0.7, 0, 0.85],
      [1.6, 0.35, 0.6],
    ].forEach(([a, b, k]) => {
      x.moveTo(X + a * r + k * r, Y + b * r);
      x.arc(X + a * r, Y + b * r, k * r, 0, 7);
    });
    x.fill();
  }
  COLLINES[S.saison].forEach((c, n) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(v.x, hz + 2);
    for (let i = 0; i <= 40; i++) {
      const X = v.x + (v.w * i) / 40,
        a = o.cap - Math.atan((X - o.x) / o.f),
        h = n ? 0.035 + 0.02 * Math.sin(a * 5 + 1) : 0.07 + 0.03 * Math.sin(a * 3) + 0.014 * Math.sin(a * 7);
      x.lineTo(X, hz - h * o.f);
    }
    x.lineTo(v.x + v.w, hz + 2);
    x.fill();
  });
  return hz;
}

// Train à bord duquel on est, ou le premier s'il ne tient pas sur ce circuit.
const monture = (S: Scene) => S.trains.find((t) => t.id === S.bord) || S.trains[0];
const tourner = (a: number, b: number, e: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * e;

// Place l'œil au bout qui mène, tourné vers la suite de la voie.
function regarder(S: Scene, t: TrainPose, dt: number, now: number): Oeil {
  const v = S.vitre,
    nez = t.dir < 0 ? t.d - t.long : t.d,
    a = S.at(nez - t.dir * 12),
    b = S.at(nez + t.dir * 130),
    p = S.at(nez - t.dir * 55),
    q = S.at(nez + t.dir * 55),
    cap = Math.atan2(b[1] - a[1], b[0] - a[0]),
    pente = Math.atan2(q[2] - p[2], Math.hypot(q[0] - p[0], q[1] - p[1]) || 1),
    m = S.conduite,
    neuf = !m || m.id !== t.id || m.dir !== t.dir || m.c !== S.c,
    e = neuf ? 1 : 1 - Math.exp(-dt * 9);
  if (neuf) S.conduite = { id: t.id, dir: t.dir, c: S.c, cap, pente, t0: now };
  else {
    m.cap = tourner(m.cap, cap, e);
    m.pente += (pente - m.pente) * e;
  }
  const c = S.conduite!;
  // Le regard suit le doigt, puis revient vers la voie.
  S.orbit = Math.max(-80, Math.min(80, S.orbit));
  S.tilt = Math.max(-25, Math.min(25, S.tilt));
  if (!S.held) {
    S.orbit *= Math.exp(-dt * 2.5);
    S.tilt *= Math.exp(-dt * 2.5);
  }
  // Petite secousse au passage de chaque joint, plus nette quand on roule vite.
  const secousse = S.rm.matches ? 0 : Math.sin(nez / 17) * Math.min(0.5, t.v / 600);
  return {
    p: [a[0], a[1], a[2] + TAB + HAUTEUR + secousse],
    cap: c.cap - S.orbit * (Math.PI / 180),
    pique: 0.17 - c.pente * 0.8 - S.tilt * (Math.PI / 180),
    f: Math.max(v.h * 0.64, v.w * 0.5),
    x: v.x + v.w / 2,
    y: v.y + v.h / 2,
  };
}

export function conduire(S: Scene, now: number, dt: number) {
  const moi = monture(S),
    c = S.c,
    x = S.x,
    v = S.vitre;
  if (!moi) return;
  const o = (S.oeil = regarder(S, moi, dt, now)),
    fige = S.rm.matches,
    temps = fige ? 0 : now / 1000,
    souffle = fige ? 0 : vent(temps),
    d = decorer(c, S.station),
    eau = TEINTES[S.saison].eau,
    neige = (k: string) => (S.blanc > 0.01 ? mix(k, '#ffffff', S.blanc * 0.82) : k),
    rs = c.rad + 62;
  // Mêmes repères que la vue en relief : la droite de l'écran est (cy, -sy). P() tient `s` et `sp` à jour.
  S.k = { cy: Math.sin(o.cap), sy: Math.cos(o.cap), sp: 0.3, cp: 1, s: 1 };
  x.save();
  x.beginPath();
  x.rect(v.x, v.y, v.w, v.h);
  x.clip();
  try {
    // Le sol continue jusqu'à l'horizon, le tapis est posé dessus.
    const hz = horizon(S, o, v, temps);
    x.fillStyle = neige(c.rug2);
    x.fillRect(v.x, hz, v.w, Math.max(0, v.y + v.h - hz));
    const plat = (pts: Point[], k: string) => {
      x.fillStyle = k;
      S.poly(pts, 0);
      x.fill();
    };
    plat(circ(c.cx, c.cy, rs, 64), neige(c.rug));
    const bord = circ(c.cx, c.cy, rs - 20, 64);
    x.fillStyle = S.blanc > 0.01 ? mix(c.rug2, '#ffffff', S.blanc * 0.5) : c.rug2;
    ruban(S, [...bord, bord[0]], 9);
    const riviere = (l: Point[], w: number) => {
      x.fillStyle = eau;
      ruban(S, l, w);
      l.slice(1).forEach((q) => plat(circ(q[0], q[1], w / 2, 24), eau));
    };
    if (c.eau != null)
      berge(c).forEach((l) => {
        riviere(l, 78);
        plat(circ(l[1][0], l[1][1], 72, 30), eau);
      });
    if (c.river) {
      riviere(RIVIERE, 84);
      plat(
        circ(...LAC, 30).map((p) => [LAC[0] + (p[0] - LAC[0]) * 1.35, p[1]]),
        eau,
      );
    }
    if (S.nu > 0.01) sol(S, d, now);

    // Rails au sol : tous de la même hauteur, ils ne se cachent pas entre eux.
    const l = troncons(c),
      bas = l.filter((t) => !t.haut);
    c.pieces.forEach((p) => {
      if (!p.lines[0].some((q) => q[2] > 0)) return;
      const k = 8 + p.lines[0][0][2] * 0.35;
      p.out.forEach((g) =>
        plat(
          g.map((q) => [q[0] + k, q[1] - k, 0]),
          'rgba(42,16,54,.2)',
        ),
      );
    });
    c.pieces.forEach((p) => S.socle(p, 0));
    bas.forEach((t) => flancs(S, t));
    bas.forEach((t) => peindre(S, coins(t), dessus(t)));
    c.pieces.forEach((p) => {
      if (p.lines[0].some((q) => q[2] > 0)) return;
      S.plancher(p, 0);
      joints(S, p);
    });
    gorges(S, bas);

    const items: Objet[] = [];
    S.soutiens(items);
    l.forEach((t) => {
      if (!t.haut) return;
      items.push({
        pts: t.c,
        z0: t.p.hi ? Math.min(...t.z) - TAB : 0,
        z1: Math.max(...t.z),
        plein: 1,
        rail: (q) => {
          const [a, b] = [t.c[0], t.c[1]].map((e, k) => [
              (e[0] + t.c[3 - k][0]) / 2,
              (e[1] + t.c[3 - k][1]) / 2,
            ]),
            [ux, uy] = [b[0] - a[0], b[1] - a[1]],
            k = ((q[0] - a[0]) * ux + (q[1] - a[1]) * uy) / (ux * ux + uy * uy || 1);
          if (k < -0.05 || k > 1.05) return null;
          if (Math.hypot(a[0] + ux * k - q[0], a[1] + uy * k - q[1]) > 26) return null;
          return t.z[0] + (t.z[1] - t.z[0]) * k - 1;
        },
        f: () => {
          flancs(S, t);
          peindre(S, coins(t), dessus(t));
          if (aire(coins(t).map((q) => S.P(q))) >= 0) return;
          if (t.bouts[0]) joints(S, t.p);
          gorges(S, [t]);
        },
      });
    });
    d.arbres.forEach((q, i) => items.push({ ...arbre(S, q, i, temps, souffle), vit: 1 }));
    c.pieces.forEach((p) => {
      if (['P', 'PN', 'PN1', 'GA', 'BU', 'VI', 'PL'].includes(p.t)) S.props(p, items, S.approche(p));
    });
    (c.towers || []).forEach((q) => items.push(S.tower(q)));
    c.acc.forEach((a) => S.accessoire(a, items));
    // Ombre dans les tunnels, plus légère phares allumés.
    c.acc.forEach((a) => {
      if (a.t !== 'TU' && a.t !== 'GG') return;
      const W = repere(a.sur);
      plat(
        [W(-78, -28), W(78, -28), W(78, 28), W(-78, 28)].map((q) => [...q, TAB + 0.3]),
        moi.feux ? 'rgba(42,16,54,.15)' : 'rgba(42,16,54,.5)',
      );
    });
    S.trains.forEach((t) =>
      t.voitures.forEach((w, j) => {
        const q = S.voiture(t, w),
          tete = t.feux && j === (t.dir < 0 ? t.voitures.length - 1 : 0);
        if (tete) items.push(S.faisceau(q, t.dir));
        // Notre propre train est derrière nous.
        if (t === moi) return;
        const f = q.f;
        q.plein = 1;
        if (tete)
          q.f = () => {
            f();
            S.halo(q, t.dir);
          };
        items.push(q);
      }),
    );
    if (S.nu > 0.01) {
      const n = items.length,
        nez = S.trains.flatMap((t) => [S.at(t.d), S.at(t.d - t.long)]);
      peupler(S, d, items, temps, (X, Y) => nez.some((q) => Math.hypot(q[0] - X, q[1] - Y) < 170));
      for (let i = n; i < items.length; i++) items[i].vit = 1;
    }
    ranger(
      items.filter((q) => visible(S, q, v)),
      (q) => S.P(q),
      o.p,
    ).forEach((q) => {
      // Taille des ronds dessinés sans passer par P() : celle du milieu de l'objet.
      S.P(milieu(q));
      if (q.vit) x.globalAlpha = S.nu;
      S.toits = q.plein || q.nu ? 0 : S.blanc * 0.88;
      q.f();
      S.toits = 0;
      x.globalAlpha = 1;
    });
    if (S.nu > 0.01 && !S.couvert(o.p, 115)) {
      x.globalAlpha = S.nu;
      meteo(S, now, dt, souffle);
      x.globalAlpha = 1;
    }
    // Fondu en montant à bord, et quand le train repart dans l'autre sens.
    const nuit = 1 - (now - S.conduite!.t0) / 450;
    if (nuit > 0) {
      x.globalAlpha = Math.min(1, nuit);
      x.fillStyle = INK;
      x.fillRect(v.x, v.y, v.w, v.h);
      x.globalAlpha = 1;
    }
  } finally {
    S.oeil = null;
    x.restore();
  }
}
const milieu = ({ pts, z0, z1 }: Objet): Point => [
  pts.reduce((a, p) => a + p[0], 0) / pts.length,
  pts.reduce((a, p) => a + p[1], 0) / pts.length,
  (z0 + z1) / 2,
];
function visible(S: Scene, q: Objet, v: Vitre) {
  // Arbres, canards et bonshommes sont faits de ronds, impossibles à découper : on les retire une fois passés.
  if (q.vit && (S.P(milieu(q)) as Point)[5] < 18) return false;
  const l = q.pts.flatMap(([x, y]) => [S.P([x, y, q.z0]), S.P([x, y, q.z1])]) as Point[];
  if (l.every((p) => p[5] < PRES)) return false;
  if (l.some((p) => p[5] < PRES)) return true;
  const m = q.vit ? v.w * 0.15 : 4; // l'ombre et le feuillage débordent de l'emprise
  return !(
    l.every((p) => p[0] < v.x - m) ||
    l.every((p) => p[0] > v.x + v.w + m) ||
    l.every((p) => p[1] > v.y + v.h + m) ||
    l.every((p) => p[1] < v.y - m)
  );
}
