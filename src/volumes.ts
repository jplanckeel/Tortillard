// Briques communes aux trains et aux véhicules. Repère d'une voiture, en mm :
// u vers l'avant, v vers la gauche, z vers le haut, 0 au milieu et sur le rail.
// Une voiture = liste de volumes {p: profil [u, z] convexe, w: demi-largeur ou f(z), v: décalage en largeur, c, n: couche, d: motifs des flancs, x: motifs posés sur une face}.
import { mix } from '../shared/geometry.ts';
import type { Point, XY, XYZ } from '../shared/types.ts';

// Aplat peint sur un volume. `p` est en [u, z] sur un flanc, en [u, v, z] sur une face. `m` : milieu d'un texte.
export interface Motif {
  p: Point[];
  c: string;
  m?: number;
}
export interface Bloc {
  p: XY[];
  w: number | ((z: number) => number);
  v?: number;
  c: string;
  n: number;
  d?: Motif[];
  x?: Motif[];
}
// `l` : longueur. `r` : tournée vers l'arrière.
export interface Voiture {
  l: number;
  v: Bloc[];
  r?: number;
}

export const NOIR = '#24202B',
  GRIS = '#4A4754',
  VITRE = '#2E3440',
  CLAIR = '#DCEBF2',
  OR = '#F2B632';
const hex = (m: string) =>
  '#' +
  m
    .match(/\d+/g)!
    .map((v) => (+v).toString(16).padStart(2, '0'))
    .join('');
export const mel = (a: string, b: string, t: number) => hex(mix(a, b, t));
export const R = (a: number, b: number, c: number, d: number): XY[] => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
// Motifs sur le dessus, sur une face avant (inclinée de u0 à u1) et sur une face arrière.
export const T = (a: number, b: number, c: number, d: number, z: number): XYZ[] => [
  [a, c, z],
  [b, c, z],
  [b, d, z],
  [a, d, z],
];
export const F = (u0: number, u1: number, a: number, b: number, z0: number, z1: number): XYZ[] => [
  [u0, a, z0],
  [u0, b, z0],
  [u1, b, z1],
  [u1, a, z1],
];
export const rond = (u: number, z: number, r: number, n = 14) =>
  Array.from({ length: n }, (_, i): XY => [
    u + r * Math.cos((i * 2 * Math.PI) / n),
    z + r * Math.sin((i * 2 * Math.PI) / n),
  ]);
// Une roue de chaque côté : celle du fond passe derrière la caisse (couche -1).
export const roues = (us: number[], r: number, c = NOIR, m = '#D9D4DE') =>
  us.flatMap((u) =>
    [-1, 1].map((s): Bloc => ({
      p: rond(u, r, r),
      w: 2.6,
      v: s * 15,
      c,
      n: 1,
      d: [
        { p: rond(u, r, r * 0.62, 10), c: mel(c, '#ffffff', 0.12) },
        { p: rond(u, r, r * 0.36, 8), c: m },
      ],
    })),
  );
// Aimants d'attelage : `bouts` vaut -1 à l'arrière, 1 à l'avant.
export const attache = (h: number, bouts = [-1, 1]) =>
  bouts.map((s): Bloc => ({
    p: s > 0 ? R(h - 4, h + 4, 9, 16) : R(-h - 4, -h + 4, 9, 16),
    w: 4,
    c: NOIR,
    n: 0,
  }));
export const voiture = (l: number, ...v: (Bloc | Bloc[])[]): Voiture => ({ l, v: v.flat() });
