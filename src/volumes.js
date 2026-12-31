// Briques communes aux trains et aux véhicules. Repère d'une voiture, en mm :
// u vers l'avant, v vers la gauche, z vers le haut, 0 au milieu et sur le rail.
// Une voiture = liste de volumes {p: profil [u, z] convexe, w: demi-largeur ou f(z), v: décalage en largeur, c, n: couche, d: motifs des flancs, x: motifs posés sur une face}.
import { mix } from '../shared/geometry.js';

export const NOIR = '#24202B',
  GRIS = '#4A4754',
  VITRE = '#2E3440',
  CLAIR = '#DCEBF2',
  OR = '#F2B632';
const hex = (m) =>
  '#' +
  m
    .match(/\d+/g)
    .map((v) => (+v).toString(16).padStart(2, '0'))
    .join('');
export const mel = (a, b, t) => hex(mix(a, b, t));
export const R = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
// Motifs sur le dessus, sur une face avant (inclinée de u0 à u1) et sur une face arrière.
export const T = (a, b, c, d, z) => [
  [a, c, z],
  [b, c, z],
  [b, d, z],
  [a, d, z],
];
export const F = (u0, u1, a, b, z0, z1) => [
  [u0, a, z0],
  [u0, b, z0],
  [u1, b, z1],
  [u1, a, z1],
];
export const rond = (u, z, r, n = 14) =>
  Array.from({ length: n }, (_, i) => [
    u + r * Math.cos((i * 2 * Math.PI) / n),
    z + r * Math.sin((i * 2 * Math.PI) / n),
  ]);
// Une roue de chaque côté : celle du fond passe derrière la caisse (couche -1).
export const roues = (us, r, c = NOIR, m = '#D9D4DE') =>
  us.flatMap((u) =>
    [-1, 1].map((s) => ({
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
export const attache = (h, bouts = [-1, 1]) =>
  bouts.map((s) => ({
    p: s > 0 ? R(h - 4, h + 4, 9, 16) : R(-h - 4, -h + 4, 9, 16),
    w: 4,
    c: NOIR,
    n: 0,
  }));
export const voiture = (l, ...v) => ({ l, v: v.flat() });
