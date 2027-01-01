// Ordre de peinture de la scène : ce qui est devant se dessine après.
// Un volume = { pts: emprise au sol convexe [[x, y], …], z0, z1 }. On cherche un plan qui sépare deux volumes :
// celui qui est du côté du regard se peint en dernier. Trier par distance ne suffit pas pour des volumes longs.
import type { Point } from '../shared/types.ts';

export interface Volume {
  pts: Point[];
  z0: number;
  z1: number;
  // Avis du volume lui-même : 1 devant l'autre, -1 derrière, 0 sans avis.
  avec?(autre: Volume): number;
}
const PRES = 5; // même seuil que dans cabine.ts
const TOL = 2; // mm de recouvrement admis entre deux volumes qui se touchent

// Enveloppe convexe, pour les courbes.
export function enveloppe(pts: Point[]): Point[] {
  const l = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    tour = (q: Point[]) => {
      const o: Point[] = [];
      q.forEach((p) => {
        while (o.length > 1) {
          const [a, b] = o.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-6) break;
          o.pop();
        }
        o.push(p);
      });
      return o.slice(0, -1);
    };
  return [...tour(l), ...tour(l.reverse())];
}
const etendue = (pts: Point[], x: number, y: number) => {
  let a = Infinity,
    b = -Infinity;
  for (const p of pts) {
    const v = p[0] * x + p[1] * y;
    if (v < a) a = v;
    if (v > b) b = v;
  }
  return [a, b];
};
// 1 : A passe devant B. -1 : B passe devant A. 0 : peu importe.
// `oeil` : direction du regard au sol, vers nous [x, y], ou place de l'œil [x, y, z] à bord d'un train.
export function devant(A: Volume, B: Volume, oeil: Point) {
  const dedans = oeil.length > 2;
  // A va de `a` et plus, B jusqu'à `b` : de quel côté du vide qui les sépare est l'œil `e` ?
  const cote = (a: number, b: number, e: number) =>
    a < b ? Math.sign(e - (a + b) / 2) : e >= a ? 1 : e <= b ? -1 : 0;
  if (A.avec || B.avec) {
    const r = A.avec ? A.avec(B) : -B.avec!(A);
    if (r) return r;
  }
  let pour = 0,
    contre = 0,
    mieux = -Infinity,
    choix = 0;
  const voir = (ecart: number, sens: number) => {
    if (ecart > -TOL) {
      if (sens > 0) pour = 1;
      else if (sens < 0) contre = 1;
      else pour = contre = 1;
    }
    if (ecart > mieux) {
      mieux = ecart;
      choix = sens;
    }
  };
  voir(A.z0 - B.z1, dedans ? cote(A.z0, B.z1, oeil[2]) : 1);
  voir(B.z0 - A.z1, dedans ? -cote(B.z0, A.z1, oeil[2]) : -1);
  for (const { pts } of [A, B])
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        q = pts[(i + 1) % pts.length],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const x = (q[1] - p[1]) / l,
        y = (p[0] - q[0]) / l,
        a = etendue(A.pts, x, y),
        b = etendue(B.pts, x, y),
        c = x * oeil[0] + y * oeil[1],
        s = Math.abs(c) < 1e-4 ? 0 : Math.sign(c);
      voir(a[0] - b[1], dedans ? cote(a[0], b[1], c) : s);
      voir(b[0] - a[1], dedans ? -cote(b[0], a[1], c) : -s);
    }
  if (pour && contre) return 0;
  return pour ? 1 : contre ? -1 : choix;
}
// Range les volumes du fond vers l'avant. `P` projette [x, y, z] en [x écran, y écran, profondeur].
interface Case<V> {
  v: V;
  b: number[];
  d: number;
  derriere: Case<V>[];
  vu?: boolean;
}
export function ranger<V extends Volume>(volumes: V[], P: (p: Point) => Point, oeil: Point): V[] {
  const l = volumes.map((v): Case<V> => {
    const c = v.pts.flatMap(([x, y]) => [P([x, y, v.z0]), P([x, y, v.z1])]),
      xs = c.map((q) => q[0]),
      ys = c.map((q) => q[1]),
      // À cheval sur l'œil : sa place sur l'écran n'est pas connue.
      partout = c.some((q) => q[5] < PRES);
    return {
      v,
      b: partout
        ? [-1e9, 1e9, -1e9, 1e9]
        : [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)],
      d: c.reduce((a, q) => a + q[2], 0) / c.length,
      derriere: [],
    };
  });
  l.sort((a, b) => b.d - a.d);
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++) {
      const a = l[i].b,
        b = l[j].b;
      if (a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2]) continue;
      const r = devant(l[i].v, l[j].v, oeil);
      if (r > 0) l[i].derriere.push(l[j]);
      else if (r < 0) l[j].derriere.push(l[i]);
    }
  const o: V[] = [];
  const poser = (q: Case<V>) => {
    if (q.vu) return;
    q.vu = true;
    q.derriere.forEach(poser);
    o.push(q.v);
  };
  l.forEach(poser);
  return o;
}
