// Découpage d'un circuit en petites étapes à montrer en images, pour un enfant qui ne sait pas lire.

import type { Code, Pose } from '../shared/types.ts';

// Une couleur par forme de rail, la même sur toutes les fiches.
const COULEURS: Record<Code, string> = {
  E: '#FF4A2B',
  E1: '#FFC91F',
  D: '#2F5BFF',
  A: '#35B46A',
  A1: '#FF8CCB',
  A2: '#B4641E',
  N: '#8B4DFF',
  P: '#8A8398',
  GA: '#7CCBFF',
  PN: '#3D3350',
  PN1: '#3D3350',
  H: '#00AFA5',
  L: '#00AFA5',
  L1: '#00AFA5',
  O1: '#00AFA5',
  M: '#A3D42F',
  M1: '#A3D42F',
  P1: '#A3D42F',
  BU: '#3D3350',
  VI: '#C9B2FF',
  PL: '#C9B2FF',
  EC: '#FF9A5C',
  D4: '#12329E',
  B2: '#7A2E8E',
  C2: '#E86FD0',
  T: '#00AFA5',
  XT: '#00AFA5',
  YB: '#00AFA5',
  YC: '#A3D42F',
};
export const couleur = (t: Code) => COULEURS[t] || '#DCD5E2';

// Trois rails identiques au plus, ou deux différents : c'est ce qu'un enfant de 3 ans voit d'un coup d'œil.
// Étape : { rails: rangs dans c.pieces, piles: nombre de piles à glisser dessous } ou { acc: rang dans c.acc }.
export interface Pas {
  rails: number[];
  piles: number[];
  acc?: number;
}
export function pasAPas(c: Pose): Pas[] {
  const o: Pas[] = [],
    vues = new Set<number>();
  c.pieces.forEach((p, i) => {
    const e = o.at(-1),
      pareil = e && e.rails.every((k) => c.pieces[k].t === p.t && c.pieces[k].s === p.s),
      neuves = p.piles.filter((k) => !vues.has(k));
    neuves.forEach((k) => vues.add(k));
    if (e && e.rails.length < (pareil ? 3 : 2)) {
      e.rails.push(i);
      e.piles.push(...neuves);
    } else o.push({ rails: [i], piles: neuves });
  });
  return [...o, ...c.acc.map((_, k) => ({ rails: [], piles: [], acc: k }))];
}
// La couverture, la page des pièces, puis deux images par page, la dernière étant le circuit fini.
export const pagesLivret = (c: Pose) => 2 + Math.ceil((pasAPas(c).length + 1) / 2);

// Colonnes de la page « pièces » : les cases les plus grandes qui tiennent dans la hauteur, en mm.
export function cases(n: number, large = 186, haut = 222, forme = 0.72) {
  let k = 3;
  while (Math.ceil(n / k) * (large / k) * forme > haut) k++;
  return k;
}
