import { test } from 'node:test';
import assert from 'node:assert/strict';
import { devant, enveloppe, ranger } from '../src/ordre.ts';
import type { Volume } from '../src/ordre.ts';
import type { Point } from '../shared/types.ts';

const boite = (n: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => ({
  n,
  z0,
  z1,
  pts: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
});
// Caméra tournée de `a` degrés autour de la scène, inclinée de 40°.
const vue = (a: number) => {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  return {
    oeil: [-s, -c],
    P: ([x, y, z]: Point) => {
      const b = x * s + y * c;
      return [x * c - y * s, -b * 0.64 - z * 0.77, b];
    },
  };
};
test('le train passe devant le mur du fond et derrière celui de devant, sous tous les angles', () => {
  const train = boite('train', -44, 44, -18, 18, 14, 70),
    gauche = boite('gauche', -82, 82, 29, 66, 0, 60),
    droite = boite('droite', -82, 82, -66, -29, 0, 60),
    toit = boite('toit', -82, 82, -40, 40, 74, 118);
  for (let a = 0; a < 360; a += 15) {
    const { P, oeil } = vue(a),
      o = ranger([toit, train, droite, gauche], P, oeil).map((q) => q.n),
      rang = (n: string) => o.indexOf(n);
    assert.ok(rang('toit') > rang('train'), `toit, ${a}°`);
    if (a % 180 === 90) continue; // vu dans l'axe, aucun des murs ne cache le train
    const [loin, pres] = Math.cos((a * Math.PI) / 180) > 0 ? ['gauche', 'droite'] : ['droite', 'gauche'];
    assert.ok(rang(loin) < rang('train') && rang('train') < rang(pres), `murs, ${a}° : ${o}`);
  }
});
test('une pile reste derrière la longue rampe qui la cache, même si son centre est plus proche', () => {
  const rampe = boite('rampe', 0, 216, -20, 20, 0, 86),
    pile = boite('pile', 217, 239, -20, 20, 0, 72),
    { oeil } = vue(-60);
  assert.equal(devant(pile, rampe, oeil), -devant(rampe, pile, oeil));
  assert.equal(devant(pile, rampe, vue(80).oeil), -1);
  assert.equal(devant(pile, rampe, vue(-80).oeil), 1);
});
test('le train passe sous le pont, et par-dessus le rail qui le porte', () => {
  const pont = boite('pont', -100, 100, -20, 20, 72, 86),
    sous = boite('sous', -18, 18, -44, 44, 14, 70),
    sur = { ...boite('sur', -44, 44, -18, 18, 80, 140), avec: (o: Volume) => (o === pont ? 1 : 0) };
  for (let a = 0; a < 360; a += 30) {
    const { P, oeil } = vue(a),
      o = ranger([sur, pont, sous], P, oeil).map((q) => q.n);
    assert.deepEqual(o, ['sous', 'pont', 'sur'], `${a}°`);
  }
});
test('l’enveloppe d’une courbe ne garde que les points extérieurs', () => {
  assert.equal(
    enveloppe([
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [5, 5],
      [5, 0],
    ]).length,
    4,
  );
});
