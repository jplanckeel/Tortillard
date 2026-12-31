// Contrôles de montage réel : rails qui se chevauchent, piles et accessoires mal placés, croisements ratés.
import { EMPRISE, PERCHES, TRAVERSES, coins, reperer, repere } from './geometry.ts';
import type { Code, Ligne, Point, Pose, RailBrut } from './types.ts';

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

// Pièces dont deux bouts sont presque côte à côte : les rails qui en partent se touchent sur les premiers centimètres.
const SERRES = ['XT', 'YB', 'YC'];

// Un rail fait 40 mm de large. Un train passe sous un rail posé 55 mm plus haut.
// Renvoie les rangs des rails qui se touchent, puis les piles posées sur un rail : [pile, rang du rail].
export function conflits(c: Pose, pts = c.pieces.map(points)) {
  const rails: [number, number][] = [],
    piles: [pile: number, rail: number][] = [];
  const serres = c.pieces.filter((p) => SERRES.includes(p.t));
  c.pieces.forEach((p, i) => {
    for (let j = i + 1; j < c.pieces.length; j++) {
      // Deux rails raccordés se touchent forcément au joint : on regarde seulement plus loin.
      const o = c.pieces[j],
        js = [
          ...joints(p, o),
          ...serres.flatMap((q) => {
            const [a, b] = [joints(q, p), joints(q, o)];
            return q !== p && q !== o && a.length && b.length ? [...a, ...b] : [];
          }),
        ],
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
// Deux surfaces convexes se recouvrent de plus de `jeu` mm.
const recouvre = (A: Point[], B: Point[], jeu: number) =>
  [A, B].every((q) =>
    q.every((a, i) => {
      const b = q[(i + 1) % q.length],
        d = ecart(a, b) || 1,
        n = [(b[1] - a[1]) / d, (a[0] - b[0]) / d],
        [u, v] = [A, B].map((l) => l.map((p) => p[0] * n[0] + p[1] * n[1]));
      return Math.min(Math.max(...u) - Math.min(...v), Math.max(...v) - Math.min(...u)) > jeu;
    }),
  );
// Place prise à côté de leur voie par les rails qui portent déjà un décor.
const DECORS: Record<Code, [u0: number, u1: number, v0: number, v1: number]> = {
  GA: [-107, 107, 24, 230],
  P: [-50, 50, -72, 72],
  PN: [-50, 50, -40, 40],
  PN1: [-50, 50, -40, 40],
  PL: [-130, 130, -46, 46],
};
const surface = (p: RailBrut) => {
  const [u0, u1, v0, v1] = DECORS[p.t],
    W = repere(p);
  return [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
};
// Accessoires mal placés : [rang de l'accessoire, ce qu'il gêne, rang du gêné].
export type Gene = [acc: number, sorte: 'rail' | 'pile' | 'acc', rang: number];
export function genes(c: Pose, pts = c.pieces.map(points)) {
  const o: Gene[] = [],
    sols = c.acc.map(coins);
  c.acc.forEach((a, k) => {
    const W = reperer(a),
      m = W(0, 0),
      [ex, ey] = [W(1, 0), W(0, 1)].map((q) => [q[0] - m[0], q[1] - m[1]]),
      [u0, u1, v0, v1] = EMPRISE[a.t],
      perche = PERCHES.includes(a.t),
      // Le train traverse un tunnel : le rail d'avant et celui d'après peuvent y entrer, bien droits.
      passe = TRAVERSES.includes(a.t) || perche ? 9 : -1,
      dedans = (q: Point, r: number) => {
        const [x, y] = [q[0] - m[0], q[1] - m[1]],
          u = x * ex[0] + y * ex[1],
          v = x * ey[0] + y * ey[1];
        return u > u0 - r && u < u1 + r && v > v0 - r && v < v1 + r && Math.abs(v) > passe;
      };
    c.pieces.forEach((p, i) => {
      if (p === a.sur) return;
      if (pts[i].some((q) => (!perche || q[2] > 45) && dedans(q, 21))) o.push([k, 'rail', i]);
      else if (!perche && DECORS[p.t] && recouvre(sols[k], surface(p), 5)) o.push([k, 'rail', i]);
    });
    if (!perche)
      c.piles.forEach((q, i) => {
        if (dedans(q, 12)) o.push([k, 'pile', i]);
      });
    c.acc.forEach((b, i) => {
      if (i > k && perche === PERCHES.includes(b.t) && recouvre(sols[k], sols[i], 5)) o.push([k, 'acc', i]);
    });
  });
  return o;
}
export function defauts(c: Pose): string[] {
  const pts = c.pieces.map(points),
    nom = (i: number) => `${c.pieces[i].t} n° ${i + 1}`,
    { rails, piles } = conflits(c, pts),
    o = [
      ...rails.map(([i, j]) => `${nom(i)} touche ${nom(j)}`),
      ...piles.map(([k, i]) => `la pile ${k + 1} est sur ${nom(i)}`),
      ...genes(c, pts).map(
        ([k, sorte, i]) =>
          `${c.acc[k].t} gêne ${sorte === 'rail' ? nom(i) : sorte === 'pile' ? `la pile ${i + 1}` : c.acc[i].t}`,
      ),
    ];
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
