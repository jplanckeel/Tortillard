import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { FORMES, longueur, portrait, rame } from '../src/modeles.ts';
import { MAX_TRAINS, avancer, placer, position, quiTient, tour } from '../src/trafic.ts';

const train = (t) => {
  const voitures = rame(t);
  return { ...t, voitures, long: longueur(voitures) };
};
const ecart = (c, a, b) => {
  let m = 1e9;
  for (const u of a.voitures)
    for (const v of b.voitures)
      for (const x of [-0.4, 0, 0.4])
        for (const y of [-0.4, 0, 0.4]) {
          const p = position(c, a.d - u.o + x * u.l),
            q = position(c, b.d - v.o + y * v.l);
          if (Math.abs(p[2] - q[2]) < 45) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1]));
        }
  return m;
};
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
  assert.equal(quiTient({ len: 1000 }, ts).length, 1);
});
test('chaque forme de train se dessine, avec ou sans wagons', () => {
  for (const f of Object.keys(FORMES))
    for (const w of [0, 1, 4]) {
      const p = portrait({ f, c1: '#FF4A2B', c2: '#FFD02E', w });
      assert.equal(rame({ f, w }).length, w + 1);
      assert.ok(p.faces.length > 20 && [p.x, p.y, p.w, p.h].every(Number.isFinite), f);
    }
});
