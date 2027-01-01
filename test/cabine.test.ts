import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { PRES, aire, decouper, projeter, type Oeil } from '../src/cabine.ts';
import { devant } from '../src/ordre.ts';
import { SAISONS } from '../src/saisons.ts';
import type { Scene } from '../src/scene.ts';
import { circuit, scene } from './aide.ts';

// Œil à 50 mm du sol, tourné vers les x positifs.
const oeil: Oeil = { p: [0, 0, 50], cap: 0, pique: 0, f: 300, x: 200, y: 200 };

test('la perspective garde la gauche à gauche et rapetisse ce qui est loin', () => {
  const g = projeter(oeil, [100, 20, 50]),
    d = projeter(oeil, [100, -20, 50]),
    loin = projeter(oeil, [400, 20, 50]);
  assert.ok(g[0] < 200 && d[0] > 200);
  assert.equal(g[1], 200);
  assert.ok(Math.abs(loin[0] - 200) < Math.abs(g[0] - 200));
  assert.ok(projeter(oeil, [100, 0, 0])[1] > 200, 'le sol est en bas');
});
test('ce qui passe derrière l’œil est découpé', () => {
  const sol = (x0: number, x1: number) =>
    [
      [x0, -20, 0],
      [x1, -20, 0],
      [x1, 20, 0],
      [x0, 20, 0],
    ].map((p) => projeter(oeil, p));
  assert.equal(decouper(oeil, sol(-300, -100)).length, 0);
  assert.equal(decouper(oeil, sol(100, 300)).length, 4);
  const coupe = decouper(oeil, sol(-100, 100));
  assert.equal(coupe.length, 4);
  assert.ok(coupe.every((p) => p.every(Number.isFinite)));
  assert.ok(Math.max(...coupe.map((p) => p[1])) <= 200 + (50 * 300) / PRES + 1e-6);
  // Vu d'au-dessus, le sol est tourné vers nous, même à cheval sur l'œil.
  for (const q of [sol(100, 300), sol(-100, 100)]) assert.ok(aire(q) < 0 && aire([...q].reverse()) > 0);
});
test('à bord, l’ordre de peinture dépend de la place de l’œil', () => {
  const cube = (x: number, z: number) => ({
    pts: [
      [x, -10],
      [x + 20, -10],
      [x + 20, 10],
      [x, 10],
    ],
    z0: z,
    z1: z + 20,
  });
  const [a, b] = [cube(100, 0), cube(200, 0)];
  assert.equal(devant(a, b, [0, 0, 50]), 1);
  assert.equal(devant(a, b, [400, 0, 50]), -1);
  assert.equal(devant(a, b, [150, 0, 50]), 0, 'entre les deux, aucun ne cache l’autre');
  const pont = cube(100, 72);
  assert.equal(devant(pont, a, [110, 0, 50]), 0);
  assert.equal(devant(pont, a, [110, 0, 200]), 1);
  assert.equal(devant(pont, a, [110, 0, -50]), -1);
});

const monter = (sc: Scene, id: string) => {
  sc.load(circuit(id));
  sc.t0 = -1e6;
  sc.bord = sc.trains[0].id;
};
for (const saison of SAISONS)
  test(`chaque circuit se traverse depuis la cabine sans coordonnée fausse : ${saison}`, () => {
    const { sc, compte } = scene();
    sc.saison = saison;
    sc.station = true;
    for (const c of CIRCUITS) {
      monter(sc, c.id);
      sc.commander({ [sc.bord!]: { feux: saison === 'hiver' } });
      for (let i = 0; i < 12; i++) {
        sc.trains[0].d = (i * c.len) / 12;
        const avant = compte.fill || 0;
        sc.frame(performance.now() + i * 50, 0.05);
        assert.ok(compte.fill - avant > 60, `${c.flat} à ${i}/12 : ${compte.fill - avant} aplats`);
        assert.equal(sc.oeil, null);
      }
    }
  });
test('l’œil suit la voie dans les deux sens, et le regard revient quand on lâche', () => {
  const { sc } = scene(false);
  monter(sc, 'tour');
  const t = sc.trains[0],
    cap = () => {
      sc.conduite = null;
      sc.frame(performance.now(), 0.03);
      return sc.conduite!.cap;
    };
  sc.speed = 0;
  const avant = cap();
  t.dir = t.sens = -1;
  // L'autre bout du train regarde vers l'arrière.
  t.d += t.long;
  assert.ok(Math.cos(cap() - avant) < 0);
  sc.orbit = 200;
  sc.held = 1;
  sc.frame(performance.now(), 0.03);
  assert.equal(sc.orbit, 80);
  sc.held = 0;
  for (let i = 0; i < 90; i++) sc.frame(performance.now() + i * 30, 0.03);
  assert.ok(Math.abs(sc.orbit) < 1);
});
test('en descendant, la vue en relief revient', () => {
  const { sc } = scene();
  monter(sc, 'tour');
  sc.frame(performance.now(), 0.03);
  assert.ok(sc.conduite);
  sc.bord = null;
  sc.fit(195, 420, 370, 500, 41, null);
  Object.assign(sc.cam, sc.to);
  sc.frame(performance.now(), 0.03);
  assert.equal(sc.conduite, null);
  assert.equal(sc.P([0, 0, 0]).length, 3);
});
