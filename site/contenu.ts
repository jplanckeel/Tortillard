// Textes et calculs des pages publiques. Tout vient de shared/ et du catalogue, rien n'est recopié à la main.
import * as data from '../shared/data.ts';
import '../shared/geometry.ts';
import type { Circuit, Coffret } from '../shared/types.ts';

const { CIRCUITS, SETS } = data;
// Accessoires posés à côté des rails : un circuit se monte aussi sans eux.
const ACC = data.ACC || [];

export const NOM = 'Tortillard';
export const slug = (t: string) =>
  t
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const chemin = (c: Circuit) => `/circuits/${slug(c.flat)}/`;
export const image = (c: Circuit) => `/images/circuits/${slug(c.flat)}.png`;
export const nombre = (v: number, d = 1) => v.toFixed(d).replace('.', ',');

const suffit = (c: Circuit, sets: Coffret[]) =>
  Object.entries(c.need).every(
    ([k, n]) => ACC.includes(k) || sets.reduce((a, s) => a + (s.p[k] || 0), 0) >= n,
  );
export const faisables = (s: Coffret) => CIRCUITS.filter((c) => suffit(c, [s]));
// Les coffrets qui suffisent seuls, sinon les paires qui suffisent ensemble.
export function coffretsPour(c: Circuit): Coffret[][] {
  const seuls = SETS.filter((s) => suffit(c, [s])).map((s) => [s]);
  if (seuls.length) return seuls;
  const paires: Coffret[][] = [];
  SETS.forEach((a, i) => SETS.slice(i + 1).forEach((b) => suffit(c, [a, b]) && paires.push([a, b])));
  return paires;
}
export const rails = (s: Coffret) => Object.entries(s.p).filter(([k]) => !ACC.includes(k));
// Les circuits les plus proches en nombre de rails, pour passer d'une page à l'autre.
export const voisins = (c: Circuit, n = 3) =>
  CIRCUITS.filter((q) => q !== c)
    .map((q): [Circuit, number] => [q, Math.abs(q.pieces.length - c.pieces.length)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map((q) => q[0]);

export const resume = (c: Circuit) =>
  `${c.flat} est un circuit de train en bois de ${c.pieces.length} rails, ${c.age}. Une fois monté, il mesure ${c.espace.l} × ${c.espace.p} cm et compte ${nombre(c.metres)} m de voie.`;
