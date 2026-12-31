// Contrôles de montage réel : rails qui se chevauchent, piles et accessoires mal placés, croisements ratés.
import { EMPRISE, coins, repere } from './geometry.ts';
import type { Accessoire, Ligne, Point, Pose, RailBrut } from './types.ts';

const ecart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const points = (p: RailBrut): Ligne =>
  p.lines.flatMap((l) =>
    l.slice(1).flatMap((b, i) => {
      const a = l[i],
        n = Math.max(1, Math.ceil(ecart(a, b) / 15));
      return Array.from({ length: n + 1 }, (_, k) => [0, 1, 2].map((j) => a[j] + ((b[j] - a[j]) * k) / n));
    }),
  );
const bouts = (p: RailBrut) => p.lines.flatMap((l) => [l[0], l[l.length - 1]]);
const joints = (a: RailBrut, b: RailBrut) => bouts(a).filter((q) => bouts(b).some((r) => ecart(q, r) < 12));

// Un rail fait 40 mm de large. Un train passe sous un rail posé 55 mm plus haut.
// Renvoie les rangs des rails qui se touchent, puis les piles posées sur un rail : [pile, rang du rail].
export function conflits(c: Pose, pts = c.pieces.map(points)) {
  const rails: [number, number][] = [],
    piles: [pile: number, rail: number][] = [];
  c.pieces.forEach((p, i) => {
    for (let j = i + 1; j < c.pieces.length; j++) {
      // Deux rails raccordés se touchent forcément au joint : on regarde seulement plus loin.
      const js = joints(p, c.pieces[j]),
        libre = (a: Point) => js.every((q) => ecart(a, q) > 50);
      if (
        pts[i].some(
          (a) => libre(a) && pts[j].some((b) => Math.abs(a[2] - b[2]) < 55 && ecart(a, b) < 40 && libre(b)),
        )
      )
        rails.push([i, j]);
    }
  });
  c.piles.forEach((q, k) =>
    pts.forEach((l, i) => {
      if (l.some((a) => a[2] < 45 && ecart(a, q) < 34)) piles.push([k, i]);
    }),
  );
  return { rails, piles };
}
export function defauts(c: Pose): string[] {
  const pts = c.pieces.map(points),
    nom = (i: number) => `${c.pieces[i].t} n° ${i + 1}`,
    { rails, piles } = conflits(c, pts),
    o = [
      ...rails.map(([i, j]) => `${nom(i)} touche ${nom(j)}`),
      ...piles.map(([k, i]) => `la pile ${k + 1} est sur ${nom(i)}`),
    ];
  const dedans = (a: Accessoire, q: Point, marge: number) => {
    const W = repere(a.sur),
      m = W(0, 0),
      ex = W(1, 0),
      ey = W(0, 1),
      u = (q[0] - m[0]) * (ex[0] - m[0]) + (q[1] - m[1]) * (ex[1] - m[1]),
      v = ((q[0] - m[0]) * (ey[0] - m[0]) + (q[1] - m[1]) * (ey[1] - m[1])) * a.s,
      [u0, u1, v0, v1] = EMPRISE[a.t];
    return u > u0 - marge && u < u1 + marge && v > v0 - marge && v < v1 + marge;
  };
  c.acc.forEach((a, k) => {
    c.pieces.forEach((p, i) => {
      if (p !== a.sur && pts[i].some((q) => dedans(a, q, 21))) o.push(`${a.t} gêne ${nom(i)}`);
    });
    c.acc.slice(k + 1).forEach((b) => {
      if ([...coins(b), repere(b.sur)(0, 90 * b.s)].some((q) => dedans(a, q, 5)))
        o.push(`${a.t} gêne ${b.t}`);
    });
  });
  // Le second passage d'un croisement doit tomber sur un croisement déjà posé, à angle droit.
  c.posees
    .filter((p) => p.t === 'h')
    .forEach((p) => {
      const W = repere(p),
        ok = c.pieces.some((q) => {
          if (q.t !== 'H') return false;
          const V = repere(q),
            [a, b, m, n] = [W(0, 0), W(1, 0), V(0, 0), V(1, 0)];
          return (
            ecart(a, m) < 20 && Math.abs((b[0] - a[0]) * (n[0] - m[0]) + (b[1] - a[1]) * (n[1] - m[1])) < 0.02
          );
        });
      if (!ok) o.push('un croisement ne tombe pas en face');
    });
  // La boucle revient au départ dans la bonne direction et au sol.
  const tours = c.end.h / (2 * Math.PI);
  if (Math.abs(tours - Math.round(tours)) > 1e-6) o.push('la boucle ne revient pas dans le bon sens');
  if (Math.abs(c.end.z || 0) > 1) o.push('la boucle ne revient pas au sol');
  return o;
}
