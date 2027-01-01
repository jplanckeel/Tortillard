import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { FORMES, portrait, rame } from '../src/modeles.ts';
import { MAX_TRAINS, avancer, placer, quiTient, surPiste, tour } from '../src/trafic.ts';
import { ecart, train } from './aide.ts';

for (const c of CIRCUITS)
  test(`${c.flat} : trois trains roulent sans se toucher ni se bloquer`, () => {
    for (const l of [
      [2, 0, 3],
      [3, 1, 4],
    ]) {
      const ts = placer(
          c,
          quiTient(
            c,
            l.map((i) => train(TRAINS[i])),
          ),
        ),
        d0 = ts.map((t) => t.d);
      // Sur une boucle de moins d'un mètre, un seul train roule.
      assert.ok(ts.length >= (tour(c) < 1000 ? 1 : 2), 'au moins deux trains');
      let min = 1e9;
      for (let i = 0; i < 30 * 90; i++) {
        avancer(c, ts, 420, 1 / 30);
        if (i % 3 === 0)
          for (let a = 0; a < ts.length; a++)
            for (let b = 0; b < a; b++) min = Math.min(min, ecart(c, ts[a], ts[b]));
      }
      assert.ok(min > 36, `écart minimal de ${min.toFixed(0)} mm`);
      ts.forEach((t, i) =>
        assert.ok(t.d - d0[i] > 9000, `${t.n} n'a fait que ${(t.d - d0[i]).toFixed(0)} mm`),
      );
    }
  });
test('pas plus de trois trains, et moins si le circuit est court', () => {
  const ts = [...TRAINS, ...TRAINS].map(train);
  for (const c of CIRCUITS) assert.ok(quiTient(c, ts).length <= MAX_TRAINS);
  assert.equal(quiTient({ path: [], len: 1000 }, ts).length, 1);
});
test('chaque forme de train se dessine, avec ou sans wagons', () => {
  for (const f of Object.keys(FORMES))
    for (const w of [0, 1, 4]) {
      const p = portrait({ f, c1: '#FF4A2B', c2: '#FFD02E', w });
      assert.equal(rame({ f, w }).length, w + 1);
      assert.ok(p.faces.length > 20 && [p.x, p.y, p.w, p.h].every(Number.isFinite), f);
    }
});
test('le train choisi dans la cabine roule toujours, et garde les autres quand c’est possible', () => {
  const [a, b, d, e] = TRAINS.map((t) => t.id),
    grand = CIRCUITS.find((c) => c.id === 'russes')!;
  assert.deepEqual(surPiste(grand, TRAINS, [a, b], b, a), [a, b], 'déjà sur les rails');
  assert.deepEqual(surPiste(grand, TRAINS, [a], b, a), [a, b], 'il reste de la place');
  assert.deepEqual(surPiste(grand, TRAINS, [a, b, d], e, b), [a, e, d], 'il remplace celui que l’on quitte');
  assert.deepEqual(surPiste(grand, TRAINS, [], a, 'c'), [a]);
  assert.deepEqual(surPiste(grand, [], [], 'c', 'c'), [], 'sans collection, la locomotive d’office');
  for (const c of CIRCUITS)
    for (const x of TRAINS)
      for (const y of TRAINS) {
        const l = surPiste(c, TRAINS, [a, b, d], x.id, y.id),
          ts = quiTient(
            c,
            l.map((id) => train(TRAINS.find((t) => t.id === id)!)),
          );
        assert.ok(
          ts.some((t) => t.id === x.id),
          `${c.flat} : ${x.n}`,
        );
        assert.equal(new Set(l).size, l.length);
      }
});
