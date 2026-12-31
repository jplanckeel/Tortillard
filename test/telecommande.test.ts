import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAINS } from '../shared/data.ts';
import { FORMES, aDesFeux } from '../src/modeles.ts';
import { KLAXONS, MUSIQUES, duree, hertz } from '../src/sons.ts';
import { avancer, nezANez, placer, quiTient } from '../src/trafic.ts';
import type { Convoi, Parcours } from '../src/trafic.ts';
import { circuit, ecart, sur, train } from './aide.ts';

const rouler = (c: Parcours, ts: Convoi, s: number, voir: (i: number) => void = () => {}) => {
  for (let i = 0; i < s * 30; i++) {
    avancer(c, ts, 420, 1 / 30);
    voir(i);
  }
};
test('un train obéit : arrêt, marche arrière, marche avant', () => {
  const c = circuit('tour'),
    [t] = placer(c, [train(TRAINS[0])]);
  rouler(c, [t], 3);
  t.sens = 0;
  rouler(c, [t], 3);
  const a = t.d;
  assert.equal(t.v, 0);
  t.sens = -1;
  rouler(c, [t], 5);
  assert.ok(t.d < a - 800, `recule de ${a - t.d}`);
  t.sens = 1;
  let saut = 0,
    d = t.d;
  rouler(c, [t], 5, () => {
    saut = Math.max(saut, Math.abs(t.d - d));
    d = t.d;
  });
  assert.ok(saut < 16, 'pas de saut au changement de sens');
  assert.equal(t.dir, 1);
});
test('deux trains face à face s’arrêtent avant de se toucher, puis repartent', () => {
  const c = circuit('tour'),
    ts = placer(c, [train(TRAINS[0]), train(TRAINS[2])]);
  ts[1].sens = -1;
  rouler(c, ts, 15);
  assert.ok(ts.every((t) => t.v === 0) && nezANez(ts));
  assert.ok(ecart(c, ts[0], ts[1]) > 36);
  ts[1].sens = 1;
  const d = ts.map((t) => t.d);
  rouler(c, ts, 10);
  assert.ok(ts.every((t, i) => t.d > d[i] + 1000) && !nezANez(ts));
});
for (const id of ['chantier', 'huit', 'voie', 'ville', 'fleur', 'russes'])
  test(`${id} : ordres au hasard à trois trains, jamais de contact`, () => {
    const c = circuit(id),
      ts = placer(
        c,
        quiTient(
          c,
          [2, 0, 1].map((i) => train(TRAINS[i])),
        ),
      );
    let g = 7,
      min = 1e9;
    const hasard = (n: number) => (g = (g * 16807) % 2147483647) % n;
    rouler(c, ts, 150, (i) => {
      if (i % 75 === 0) ts[hasard(ts.length)].sens = hasard(3) - 1;
      if (i % 3 === 0)
        ts.forEach((a, k) => ts.slice(0, k).forEach((b) => (min = Math.min(min, ecart(c, a, b)))));
    });
    assert.ok(min > 34, `écart minimal de ${min.toFixed(0)} mm`);
  });
test('un train à l’arrêt loin du croisement ne bloque pas les autres', () => {
  const c = circuit('huit'),
    ts = placer(c, [train(TRAINS[0]), train(TRAINS[2])]);
  ts[0].sens = 0;
  rouler(c, ts, 4);
  assert.equal(ts[0].v, 0);
  assert.ok(ts[1].v > 0);
});
test('phares : trains à piles ou télécommandés, sauf réglage contraire', () => {
  assert.equal(aDesFeux(sur(TRAINS.find((t) => t.id === 't1'))), true);
  assert.equal(aDesFeux(sur(TRAINS.find((t) => t.id === 't2'))), false);
  assert.equal(aDesFeux({ pow: 'push', feux: true }), true);
});
test('chaque modèle a un klaxon et une courte musique', () => {
  for (const f of Object.keys(FORMES)) {
    assert.ok(KLAXONS[f].c.length && KLAXONS[f].n, f);
    const s = duree(MUSIQUES[f]);
    assert.ok(s > 5 && s < 20, `${f} : ${s} s`);
    for (const [n, d] of MUSIQUES[f].m) assert.ok(n >= 48 && n <= 84 && d > 0, f);
  }
  assert.equal(hertz(69), 440);
});
