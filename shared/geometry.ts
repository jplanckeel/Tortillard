// Géométrie des rails : pose, fermeture des boucles, icônes et plans.
import { ACC, CIRCUITS, RAD, RAY, angle, dim } from './data.ts';
import { SPECIALES, type Depart, type TraceVoie } from './extensions.ts';
import type {
  Accessoire,
  Code,
  Curseur,
  Espace,
  Icone,
  Ligne,
  Point,
  Pose,
  RailBrut,
  RailPose,
  Trace,
  XY,
} from './types.ts';

// Aiguillage pris par la pointe (la voie se sépare) ou par le talon (les voies se rejoignent).
// L'aiguillage en T fait les deux, dans un sens comme dans l'autre.
export const depart = (t: Code) => t[0] === 'L' || ['O1', 'YB', 'T'].includes(t);
export const arrivee = (t: Code) => t[0] === 'M' || ['P1', 'YC', 'T'].includes(t);
export const HAUT = 72;
export const arcPts = (x: number, y: number, h: number, r: number, a: number, s: number, z = 0): Ligne => {
  const o: Ligne = [];
  for (let i = 0; i <= 8; i++) {
    const t = (a * i) / 8,
      l = r * Math.sin(t),
      v = s * r * (1 - Math.cos(t));
    o.push([x + l * Math.cos(h) - v * Math.sin(h), y + l * Math.sin(h) + v * Math.cos(h), z]);
  }
  return o;
};
export const linePts = (x: number, y: number, h: number, l: number, z0: number, z1: number): Ligne => {
  const o: Ligne = [],
    n = z0 === z1 ? 1 : 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      e = t * t * (3 - 2 * t);
    o.push([x + l * t * Math.cos(h), y + l * t * Math.sin(h), z0 + (z1 - z0) * e]);
  }
  return o;
};
export const outline = (p: Ligne): Ligne => {
  const a: Ligne = [],
    b: Ligne = [];
  p.forEach((q, i) => {
    const u = p[Math.max(0, i - 1)],
      v = p[Math.min(p.length - 1, i + 1)],
      d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1,
      nx = -(v[1] - u[1]) / d,
      ny = (v[0] - u[0]) / d;
    a.push([q[0] + nx * 20, q[1] + ny * 20, q[2]]);
    b.push([q[0] - nx * 20, q[1] - ny * 20, q[2]]);
  });
  return a.concat(b.reverse());
};
export const offset = (p: Ligne, k: number): Ligne =>
  p.map((q, i) => {
    const u = p[Math.max(0, i - 1)],
      v = p[Math.min(p.length - 1, i + 1)],
      d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
    return [q[0] - ((v[1] - u[1]) / d) * k, q[1] + ((v[0] - u[0]) / d) * k, q[2]];
  });
export const toD = (ls: Ligne[]) =>
  ls.map((l) => 'M' + l.map((p) => p[0].toFixed(1) + ' ' + (-p[1]).toFixed(1)).join('L')).join('');
export const boxOf = (ls: Ligne[], m: number) => {
  const f = ls.flat(),
    x = f.map((p) => p[0]),
    y = f.map((p) => -p[1]),
    a = Math.min(...x) - m,
    b = Math.min(...y) - m;
  return [a, b, Math.max(...x) + m - a, Math.max(...y) + m - b].map((v) => v.toFixed(0)).join(' ');
};

// Pont levant avec ses deux rampes : monte, passe à plat, redescend.
const levant = (c: Curseur, L: number): Ligne => {
  const at = (u: number): XY => [c.x + u * Math.cos(c.h), c.y + u * Math.sin(c.h)],
    m = (L - 432) / 2 + 216;
  return [
    ...linePts(c.x, c.y, c.h, 216, 0, HAUT),
    [...at(m), HAUT],
    ...linePts(...at(L - 216), c.h, 216, HAUT, 0),
  ];
};
// Place d'un accessoire le long de son rail : [u0, u1, v0, v1] en mm depuis le milieu du rail, v vers la gauche.
// Tailles des fiches Lidl et BRIO quand elles existent, estimées sinon (voir catalogue/).
export const EMPRISE: Record<Code, [u0: number, u1: number, v0: number, v1: number]> = {
  TU: [-85, 85, -68, 68],
  GR: [-45, 45, -46, 46],
  GB: [-105, 105, 32, 152],
  SI: [-10, 10, 32, 52],
  ET: [-65, 65, 40, 150],
  CA: [-65, 65, 40, 150],
  RO: [-135, 135, 24, 264],
  RB: [-216, 216, 24, 457],
  TQ: [-100, 100, 24, 224],
  GG: [-81, 81, -46, 46],
  PW: [-70, 70, -60, 60],
  QC: [-90, 90, 32, 172],
  PO: [-80, 80, 34, 178],
  PK: [-185, 185, 34, 308],
  PG: [-80, 80, 36, 156],
  SE: [-52, 52, 34, 94],
  VO: [-110, 110, 34, 234],
  EN: [-80, 80, 34, 164],
  SS: [-100, 100, 34, 194],
  BA: [-110, 110, 34, 124],
  FE: [-95, 95, 34, 134],
  FU: [-42, 42, 34, 118],
  AV: [-80, 80, 34, 184],
  DN: [-55, 55, 34, 84],
  RV: [-10, 10, 32, 52],
  DI: [-26, 26, 34, 86],
  TE: [-42, 42, 34, 118],
  PS: [-108, 108, -30, 30],
  PA: [-108, 108, -30, 30],
  PC: [-70, 70, -30, 30],
  PX: [-72, 72, -30, 30],
};
// Accessoires que le train traverse, ponts posés sur une voie en hauteur, et ceux qui se posent aussi au bout d'une voie.
export const TRAVERSES = ['TU', 'GR', 'GG', 'PW'],
  PERCHES = ['PS', 'PA', 'PC', 'PX'],
  AU_BOUT = ['RO', 'RB', 'TQ'];
// Repère local d'un rail : (u le long de la voie, v vers la gauche) donne [x, y].
export type Repere = (u: number, v: number) => XY;
export const repere = (p: Pick<RailBrut, 'lines'>): Repere => {
  const l = p.lines[0],
    a = l[0],
    b = l[l.length - 1],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    C = (b[0] - a[0]) / d,
    S = (b[1] - a[1]) / d,
    mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2;
  return (u, v) => [mx + u * C - v * S, my + u * S + v * C];
};
// Repère d'un accessoire. Au bout d'une voie de garage, il se place dans le prolongement du dernier rail.
export const reperer = (a: Pick<Accessoire, 't' | 's' | 'sur' | 'bout'>): Repere => {
  if (!a.bout) {
    const W = repere(a.sur);
    return (u, v) => W(u, v * a.s);
  }
  const [b, e] = a.sur.lines[0].slice(-2),
    d = Math.hypot(e[0] - b[0], e[1] - b[1]),
    [C, S] = [(e[0] - b[0]) / d, (e[1] - b[1]) / d],
    v0 = EMPRISE[a.t][2] - 1;
  return (u, v) => [e[0] + u * S + (v - v0) * C, e[1] - u * C + (v - v0) * S];
};
export const coins = (a: Pick<Accessoire, 't' | 's' | 'sur' | 'bout'>): XY[] => {
  const [u0, u1, v0, v1] = EMPRISE[a.t],
    W = reperer(a);
  return [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
};
export const milieu = (l: Point[]) => [0, 1].map((i) => l.reduce((a, q) => a + q[i], 0) / l.length);
// Arbres posés d'office dans les plus grands vides, loin des rails et des accessoires.
function arbres(c: Pose): Ligne {
  const pris: Ligne = [...c.all, ...c.acc.flatMap((a) => [...coins(a), milieu(coins(a))])],
    o: Ligne = [];
  if (c.eau != null)
    pris.push(
      ...berge(c).flatMap(([a, b]) =>
        [0, 0.25, 0.5, 0.75, 1].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]),
      ),
    );
  // La distance aux obstacles fixes se calcule une seule fois par place, et sans Math.hypot : tous les
  // circuits passent ici au lancement de l'application.
  const places: { q: Point; libre: number }[] = [],
    ecart = (a: Point, b: Point) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
  for (let x = -c.rad; x <= c.rad; x += 24)
    for (let y = -c.rad; y <= c.rad; y += 24) {
      if (x * x + y * y > c.rad * c.rad) continue;
      const q = [c.cx + x, c.cy + y];
      let carre = 190 * 190;
      for (const r of pris) {
        const dx = r[0] - q[0],
          dy = r[1] - q[1],
          e = dx * dx + dy * dy;
        if (e < carre) carre = e;
        // Trop près d'un rail pour qu'un arbre y tienne.
        if (carre <= 78 * 78) break;
      }
      if (carre > 78 * 78) places.push({ q, libre: Math.sqrt(carre) });
    }
  for (let n = 0; n < 4; n++) {
    let best: Point | undefined,
      bd = 78;
    for (const { q, libre } of places) {
      if (libre <= bd + 1) continue;
      const d = Math.min(libre, ...o.map((r) => ecart(r, q) * 0.55));
      if (d > bd + 1) [best, bd] = [q, d];
    }
    if (!best) break;
    o.push(best);
  }
  return o;
}
// Ruisseau sous un pont : du bord du tapis jusqu'à une mare à l'intérieur du circuit.
export function berge(c: Pick<Pose, 'posees' | 'eau' | 'cx' | 'cy' | 'rad'>): [XY, XY][] {
  const p = c.posees[c.eau!],
    W = repere(p),
    m = W(0, 0),
    g = W(0, 1),
    s = Math.hypot(g[0] - c.cx, g[1] - c.cy) < Math.hypot(m[0] - c.cx, m[1] - c.cy) ? 1 : -1;
  let f = 60;
  while (Math.hypot(W(0, -s * f)[0] - c.cx, W(0, -s * f)[1] - c.cy) < c.rad + 20) f += 8;
  return [[W(0, -s * f), W(0, s * 105)]];
}
export function place(t: Code, s: number, z1: number, c: Curseur): RailBrut {
  const h = c.h,
    p: RailBrut = { t, s, lines: [] };
  if (RAY[t]) {
    const l = arcPts(c.x, c.y, h, dim(t, c), angle(t) * RAD, s, c.z);
    p.lines = [l];
    const e = l[8];
    c.x = e[0];
    c.y = e[1];
    c.h += s * angle(t) * RAD;
    return p;
  }
  const special = t.toUpperCase();
  if (TRAVERSEES[special]) {
    p.lines = traverser(special, s, c);
    [c.x, c.y] = p.lines[0].at(-1)!;
    return p;
  }
  const L = dim(t, c),
    sr = dim(t[1] === '1' ? 'E1' : 'E', c),
    l = t === 'PL' ? levant(c, L) : linePts(c.x, c.y, h, L, c.z, z1);
  p.lines = [l];
  const e = l[l.length - 1];
  if (depart(t)) p.lines.push(arcPts(c.x, c.y, h, sr, 45 * RAD, s));
  if (arrivee(t)) p.lines.push(arcPts(e[0], e[1], h + Math.PI, sr, 45 * RAD, -s).reverse());
  if (t === 'H') {
    const mx = (c.x + e[0]) / 2,
      my = (c.y + e[1]) / 2;
    p.lines.push(linePts(mx + 54 * Math.sin(h), my - 54 * Math.cos(h), h + Math.PI / 2, L, 0, 0));
  }
  c.x = e[0];
  c.y = e[1];
  c.z = z1;
  return p;
}
// Plus petit rectangle qui contient le circuit posé, bords des rails et bâtiment de la gare compris, en cm.
// Arrondi aux 5 cm supérieurs. `jeu` ajoute 50 cm de chaque côté pour s'asseoir autour.
export function espace(ps: Pick<RailBrut, 't' | 'lines'>[], acc: Accessoire[] = []): Espace {
  const pts: Ligne = [];
  ps.forEach((p) => {
    p.lines.forEach((l) => pts.push(...outline(l)));
    if (p.t === 'GA') {
      const [a, b] = [p.lines[0][0], p.lines[0][p.lines[0].length - 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      [a, b].forEach((q) => pts.push([q[0] + n[0] * 210, q[1] + n[1] * 210]));
    }
  });
  acc.forEach((a) => pts.push(...coins(a)));
  let best: XY | undefined;
  for (let i = 0; i < 36; i++) {
    const t = i * 5 * RAD,
      [C, S] = [Math.cos(t), Math.sin(t)];
    let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const q of pts) {
      const u = q[0] * C + q[1] * S,
        v = q[1] * C - q[0] * S;
      if (u < u0) u0 = u;
      if (u > u1) u1 = u;
      if (v < v0) v0 = v;
      if (v > v1) v1 = v;
    }
    const w = u1 - u0,
      h = v1 - v0;
    if (!best || w * h < best[0] * best[1] - 1) best = [w, h];
  }
  const [l, p] = best!.sort((a, b) => b - a).map((q) => Math.ceil(q / 50) * 5);
  return { l, p, jeu: [l + 100, p + 100] };
}
// Tracé d'une pièce particulière : chaque voie est une suite de droits, d'arcs et de décalages.
const tracer = (voie: TraceVoie): Ligne => {
  let [x, y, h] = typeof voie[0][0] === 'number' ? (voie[0] as Depart) : [0, 0, 0];
  h *= RAD;
  const o: Ligne = [];
  for (const q of voie) {
    if (typeof q[0] === 'number') continue;
    const [g, a, b = 0] = q as ['l' | 'a' | 's', number, number?];
    const l =
      g === 'a'
        ? arcPts(x, y, h, a, Math.abs(b) * RAD, Math.sign(b))
        : linePts(0, 0, 0, a, 0, g === 's' ? b : 0).map(([u, , v]) => [
            x + u * Math.cos(h) - v * Math.sin(h),
            y + u * Math.sin(h) + v * Math.cos(h),
            0,
          ]);
    o.push(...l);
    [x, y] = l[l.length - 1];
    if (g === 'a') h += b * RAD;
  }
  return o;
};
// Pièces particulières qu'un circuit sait traverser : voie suivie, puis les autres, dans le repère de `SPECIALES`.
// `cote` : sens de la pièce quand elle est posée telle qu'elle est dessinée. `inverse` : voies lues de la fin au début.
const TRAVERSEES: Record<Code, { suivie: number; autres: number[]; cote: number; inverse?: number[] }> = {
  T: { suivie: 0, autres: [1, 2], cote: -1, inverse: [2] },
  XT: { suivie: 2, autres: [0, 1, 3], cote: 1 },
  YB: { suivie: 1, autres: [0], cote: 1 },
  YC: { suivie: 0, autres: [1], cote: 1, inverse: [0, 1] },
};
// Amène la voie suivie au bout du dernier rail posé.
const traverser = (t: Code, s: number, c: Curseur): Ligne[] => {
  const { suivie, autres, cote, inverse = [] } = TRAVERSEES[t],
    m = s * cote,
    voies = SPECIALES[t][2].voies!,
    l = [suivie, ...autres].map((i) => {
      const q = tracer(voies[i]).map(([x, y]) => [x, y * m, 0]);
      return inverse.includes(i) ? q.reverse() : q;
    }),
    [x0, y0] = l[0][0],
    // Seule la double courbe s'aborde de biais.
    h = c.h - (t === 'XT' ? -22.5 * m * RAD : 0),
    [C, S] = [Math.cos(h), Math.sin(h)];
  return l.map((q) =>
    q.map(([x, y]) => [c.x + (x - x0) * C - (y - y0) * S, c.y + (x - x0) * S + (y - y0) * C, 0]),
  );
};
const pres = (a: Point, b: Point) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < 12 * 12;
// Calcule tout ce qui découle de la suite de pièces : tracé, écarts, pièces nécessaires, étapes, plan.
// `ouvert` : circuit en cours de construction, dont la boucle n'est pas encore refermée.
// Les champs calculés sont ajoutés à l'objet reçu, qui est aussi renvoyé.
export function build<T extends Trace>(source: T): Omit<T, keyof Pose> & Pose {
  const c = source as unknown as Omit<T, keyof Pose> & Pose,
    { side, sides, acc, center, ouvert } = source,
    lu = source.lu,
    k: Curseur = { x: 0, y: 0, h: 0, z: 0, lu },
    ps: RailPose[] = [],
    path: Ligne[] = [],
    posees: RailPose[] = [];
  // L'écart de fermeture est réparti sur les joints, comme le jeu réel des rails.
  const spread = (list: Pick<RailPose, 'lines'>[], dx: number, dy: number) =>
    list.forEach((p, i) =>
      p.lines.forEach((l) =>
        l.forEach((q) => {
          q[0] -= (dx * i) / list.length;
          q[1] -= (dy * i) / list.length;
        }),
      ),
    );
  // Second passage sur une double courbe : les rails posés depuis le premier se décalent pour tomber en face.
  const retrouver = (p: RailPose) => {
    const { lines: l } = p,
      ecart = (q: RailPose) => Math.hypot(l[0][0][0] - port(q)[0], l[0][0][1] - port(q)[1]),
      // Le port d'entrée est celui de la voie jumelle, prise dans un sens ou dans l'autre.
      port = (q: RailPose) =>
        q.lines
          .flatMap((o) => [o[0], o.at(-1)!])
          .sort(
            (a, b) =>
              Math.hypot(a[0] - l[0][0][0], a[1] - l[0][0][1]) -
              Math.hypot(b[0] - l[0][0][0], b[1] - l[0][0][1]),
          )[0],
      but = ps.filter((q) => q.t === 'XT').sort((a, b) => ecart(a) - ecart(b))[0];
    if (!but) return;
    const e = port(but),
      [dx, dy] = [l[0][0][0] - e[0], l[0][0][1] - e[1]],
      depuis = posees.slice(
        Math.max(
          posees.indexOf(but),
          posees.findLastIndex((q) => q !== p && q.t === 'xt'),
        ) + 1,
        -1,
      );
    c.gap2 = Math.max(c.gap2, Math.hypot(dx, dy));
    depuis.forEach((q, i) =>
      q.lines.forEach((o) =>
        o.forEach((r) => {
          r[0] -= (dx * (i + 1)) / depuis.length;
          r[1] -= (dy * (i + 1)) / depuis.length;
        }),
      ),
    );
    l.forEach((o) =>
      o.forEach((r) => {
        r[0] -= dx;
        r[1] -= dy;
      }),
    );
    [k.x, k.y] = l[0].at(-1)!;
  };
  c.gap2 = 0;
  c.seq.forEach(([t, s = 1, z = 0, ref, a]) => {
    const p = place(t, s, z, k) as RailPose;
    p.ref = ref;
    p.a = a;
    path.push(p.lines[0]);
    p.hi = p.lines[0].every((q) => q[2] > 60);
    posees.push(p);
    if (t === 'xt') return retrouver(p);
    if (t !== 'h') ps.push(p);
  });
  c.gap = Math.hypot(k.x, k.y);
  const dernier = posees.findLastIndex((p) => p.t === 'xt');
  // Après une double courbe, seuls les rails posés depuis son second passage peuvent encore bouger.
  if (dernier >= 0 && !ouvert) spread(posees.slice(dernier), k.x, k.y);
  else if (!ouvert && !c.seq.some((q) => q[0] === 'h')) spread(ps, k.x, k.y);
  // Voies secondaires. `de` : rang de l'aiguillage de départ, `vers` : rang de celui d'arrivée.
  // Avec un seul des deux, la voie finit en cul-de-sac et le train n'y va pas de lui-même.
  const laps = [path],
    rangs = (f: (t: Code) => boolean) => c.seq.map((_, i) => i).filter((i) => f(c.seq[i][0])),
    [iL, iM] = [rangs(depart), rangs(arrivee)];
  c.sides = sides || (side ? [{ de: 0, vers: 0, seq: side }] : []);
  c.sides.forEach((v) => {
    const boucle = v.de != null && v.vers != null,
      a = posees[v.de != null ? iL[v.de] : iM[v.vers!]],
      l = v.de != null ? a.lines[1] : a.lines.at(-1)!.slice().reverse(),
      e = l.at(-1)!,
      u = l.at(-2)!,
      b: Curseur = { x: e[0], y: e[1], h: 0, z: 0, lu };
    b.h = Math.round(Math.atan2(e[1] - u[1], e[0] - u[0]) / RAD / 22.5) * 22.5 * RAD;
    const sp = v.seq.map(([t, s = 1, z = 0, ref, a]) =>
      Object.assign(place(t, s, z, b) as RailPose, { ref, a }),
    );
    if (!boucle && sp.length) sp.at(-1)!.bout = true;
    sp.forEach((p) => (p.hi = p.lines[0].every((q) => q[2] > 60)));
    if (boucle) {
      const m = posees[iM[v.vers!]],
        f = m.lines.at(-1)![0],
        k = (sp.length + 1) / sp.length;
      c.gap2 = Math.max(c.gap2, Math.hypot(b.x - f[0], b.y - f[1]));
      spread([{ lines: [] }, ...sp], (b.x - f[0]) * k, (b.y - f[1]) * k);
      laps.push([
        ...path.slice(0, iL[v.de!]),
        a.lines[1],
        ...sp.map((p) => p.lines[0]),
        m.lines.at(-1)!,
        ...path.slice(iM[v.vers!] + 1),
      ]);
    }
    ps.splice(ps.indexOf(a) + 1, 0, ...sp);
  });
  c.posees = posees;
  c.pieces = ps;
  const dense: Ligne = [];
  laps.flat().forEach((l) =>
    l.forEach((q) => {
      const u = dense[dense.length - 1],
        d = u ? Math.hypot(q[0] - u[0], q[1] - u[1]) : 0;
      if (u && d < 0.5) return;
      const n = u ? Math.ceil(d / 8) : 1;
      for (let i = 1; i <= n; i++)
        dense.push(u ? [0, 1, 2].map((j) => u[j] + ((q[j] - u[j]) * i) / n) : q.slice());
    }),
  );
  let s = 0;
  dense.forEach((q, i) => {
    if (i) s += Math.hypot(q[0] - dense[i - 1][0], q[1] - dense[i - 1][1]);
    q[3] = s;
  });
  c.path = dense;
  c.len = s;
  c.tours = laps.length;
  // Accessoires : [nom, rang du rail dans la suite, côté]. Ils ne changent pas le tracé.
  // Ceux de l'atelier sont notés sur leur rail, [nom, côté], pour le suivre quand on en ajoute ou en retire.
  c.acc = [
    ...(acc || []).map(([t, i, s = 1]) => ({ t, s, sur: posees[i], st: 0 })),
    ...ps.flatMap((p) =>
      p.a
        ? { t: p.a[0], s: p.a[1], sur: p, st: 0, ...(p.bout && AU_BOUT.includes(p.a[0]) && { bout: true }) }
        : [],
    ),
  ];
  const all = [...ps.flatMap((p) => p.lines.flat()), ...c.acc.flatMap(coins)],
    xs = all.map((q) => q[0]),
    ys = all.map((q) => q[1]);
  c.cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  c.cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  c.all = all;
  c.rad = Math.max(...all.map((q) => Math.hypot(q[0] - c.cx, q[1] - c.cy)));
  // Une pile sous chaque joint en hauteur. Le viaduc et le pont levant ont les leurs.
  c.piles = [];
  ps.forEach((p) => {
    if (p.t === 'VI' || p.t === 'PL') return;
    const l = p.lines[0],
      n = l.length - 1,
      vi = (q: Point) =>
        ps.some((o) => o.t === 'VI' && [o.lines[0][0], o.lines[0].at(-1)!].some((r) => pres(q, r)));
    [
      [l[0], l[1]],
      [l[n], l[n - 1]],
    ].forEach(([a, b]) => {
      if (a[2] <= 60 || vi(a) || c.piles.some((q) => pres(a, q))) return;
      // En haut d'une rampe, la pile se place entièrement sous le rail suivant, pas à cheval sur la rampe.
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        k = ps.some((o) => !o.hi && [o.lines[0][0], o.lines[0].at(-1)!].some((r) => r[2] > 60 && pres(a, r)))
          ? (p.hi ? 11.5 : -11.5) / d
          : 0;
      c.piles.push([
        a[0] + (b[0] - a[0]) * k,
        a[1] + (b[1] - a[1]) * k,
        Math.atan2(b[1] - a[1], b[0] - a[0]),
      ]);
    });
  });
  if (!c.trees && !center) c.trees = arbres(c);
  if (center)
    c.trees = [
      [c.cx, c.cy + 40],
      [c.cx - 60, c.cy - 30],
      [c.cx + 62, c.cy - 24],
    ];
  let np = 0;
  ps.forEach((p) => {
    if (p.t === 'P') p.k = np++;
  });
  // Chaque rail connaît ses piles, pour les faire apparaître avec lui.
  ps.forEach((p) => {
    const l = p.lines[0];
    p.piles = c.piles.map((_, k) => k).filter((k) => [l[0], l.at(-1)!].some((q) => pres(q, c.piles[k])));
  });
  c.need = {};
  ps.forEach((p) => {
    c.need[p.t] = (c.need[p.t] || 0) + 1;
    p.out = p.lines.map(outline);
    p.gr = p.lines.flatMap((l) => [offset(l, 13), offset(l, -13)]);
  });
  c.acc.forEach((a) => (c.need[a.t] = (c.need[a.t] || 0) + 1));
  if (c.piles.length) c.need.PI = c.piles.length;
  c.metres = ps.reduce((a, p) => a + (RAY[p.t] ? dim(p.t, c) * angle(p.t) * RAD : dim(p.t, c)), 0) / 1000;
  c.steps = [];
  ps.forEach((p) => {
    const l = c.steps[c.steps.length - 1];
    if (l && l.t === p.t && l.s === p.s && p.t !== 'N') l.n++;
    else c.steps.push({ t: p.t, s: p.s, n: 1 });
    p.st = c.steps.length - 1;
  });
  c.acc.forEach((a) => {
    c.steps.push({ t: a.t, s: a.s, n: 1, acc: 1 });
    a.st = c.steps.length - 1;
  });
  c.d = toD(ps.map((p) => p.lines[0]));
  if (c.sides.length || c.need.XT)
    c.d += toD(
      ps.filter((p) => depart(p.t) || arrivee(p.t) || p.t === 'XT').flatMap((p) => p.lines.slice(1)),
    );
  c.vb = boxOf(
    ps.map((p) => p.lines[0]),
    60,
  );
  c.espace = espace(ps, c.acc);
  c.end = { x: k.x, y: k.y, h: k.h, z: k.z };
  c.flat = c.title.replace('\n', ' ');
  return c;
}
const CADRE: Record<Code, string> = {
  GA: '-6 -172 227 206',
  PL: '-10 -110 685 190',
  VI: '-10 -30 380 136',
  BU: '-30 -40 100 80',
};
// Dessins des accessoires : [corps, partie bleue], dans un cadre de 200 × 120.
const DESSIN: Record<Code, [corps: string, bleu: string]> = {
  TU: ['M10 110V80A90 72 0 0 1 190 80V110Z', 'M62 110V88A38 38 0 0 1 138 88V110Z'],
  GR: ['M60 110V40H76V110ZM40 110H120V98H40Z', 'M52 22H180V38H52ZM160 38H166V76H160ZM150 76H176V94H150Z'],
  GB: ['M20 110V56H180V110Z', 'M8 56L46 20H154L192 56Z'],
  SI: ['M94 110V52H106V110ZM76 110H124V100H76Z', 'M78 10H122V56H78Z'],
  ET: ['M44 110V62H156V110Z', 'M34 62L62 26L100 12L138 26L166 62Z'],
  CA: ['M40 110V44H136V110ZM136 110V14H166V110Z', 'M54 110V66H122V110Z'],
  PI: ['M70 110V34H130V110Z', 'M58 34V18H142V34Z'],
};
// Les circuits de data.ts ne sont pas encore construits : c'est ici qu'ils le deviennent.
(CIRCUITS as unknown as Trace[]).forEach((c) => build(c));
export const icon = (t: Code, s = 1): Icone => {
  if (SPECIALES[t] && !RAY[t] && !TRAVERSEES[t]) {
    const { voies, pa = 'M0 0', pb = 'M0 0' } = SPECIALES[t][2],
      l = voies && voies.map(tracer);
    return {
      wo: '#F0C48C',
      gr: '#B57A3D',
      pa,
      pb,
      d: l ? toD(l) : 'M0 0',
      vb: l ? boxOf(l, 26) : '0 0 200 120',
    };
  }
  if (ACC.includes(t))
    return { wo: '#F0C48C', d: 'M0 0', pa: DESSIN[t][0], pb: DESSIN[t][1], vb: '0 0 200 120' };
  const wo = t === 'P' || t === 'GA' ? '#A79FB6' : '#F0C48C',
    gr = t === 'P' || t === 'GA' ? '#2E2838' : '#B57A3D',
    pa =
      t === 'PN'
        ? 'M45 -20H105V20H45Z'
        : t === 'PN1'
          ? 'M21 -20H87V20H21Z'
          : t === 'GA'
            ? 'M0 -20V-160H215V-20Z'
            : t === 'BU'
              ? 'M26 -32H44V32H26Z'
              : t === 'VI'
                ? 'M0 24H360V96H330V60H270V96H210V60H150V96H90V60H30V96H0Z'
                : 'M0 0',
    pb =
      t === 'GA'
        ? 'M28 -34V-110A80 46 0 0 1 187 -110V-34Z'
        : t === 'PL'
          ? 'M216 -90H240V60H216ZM425 -90H449V60H425ZM216 -90H449V-70H216Z'
          : 'M0 0';
  if (t === 'N') {
    const l = [
      [
        [0, 0],
        [60, 8],
        [150, 62],
        [210, 70],
      ],
    ];
    return { wo, gr, pa, pb, d: toD(l), vb: boxOf(l, 26) };
  }
  const p = place(t, s, 0, { x: 0, y: 0, h: 0, z: 0 });
  return { wo, gr, pa, pb, d: toD(p.lines), vb: CADRE[t] || boxOf(p.lines, 26) };
};
export const mix = (a: string, b: string, t: number) => {
  const f = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    p = f(a),
    q = f(b);
  return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)).join() + ')';
};
export const rr = (x0: number, x1: number, w: number, r: number): XY[] => {
  const o: XY[] = [];
  [
    [x1 - r, w - r, 0],
    [x0 + r, w - r, 90],
    [x0 + r, r - w, 180],
    [x1 - r, r - w, 270],
  ].forEach(([x, y, a]) => {
    for (let i = 0; i <= 3; i++) {
      const t = (a + i * 30) * RAD;
      o.push([x + r * Math.cos(t), y + r * Math.sin(t)]);
    }
  });
  return o;
};
export const circ = (x: number, y: number, r: number, n = 14) =>
  Array.from({ length: n }, (_, i): XY => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + r * Math.sin((i * 2 * Math.PI) / n),
  ]);
