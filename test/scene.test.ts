import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { SAISONS } from '../src/saisons.ts';
import type { Scene } from '../src/scene.ts';
import { circuit, scene } from './aide.ts';

const cadrer = (sc: Scene) => {
  sc.fit(195, 420, 370, 500, 41, null);
  Object.assign(sc.cam, sc.to);
};

for (const saison of SAISONS)
  test(`chaque circuit se dessine sans coordonnée fausse : ${saison}`, () => {
    const { sc, compte } = scene();
    sc.saison = saison;
    for (const c of CIRCUITS) {
      sc.load(c);
      cadrer(sc);
      const avant = compte.fill || 0;
      let now = performance.now();
      for (let i = 0; i < 4; i++) sc.frame((now += 400), 0.05);
      assert.ok(compte.fill - avant > 200, `${c.flat} : ${compte.fill - avant} aplats`);
    }
  });
test('le montage ne montre que les rails déjà posés', () => {
  const { sc, compte } = scene(),
    c = circuit('huit'),
    dessins = [];
  sc.load(c);
  cadrer(sc);
  for (const step of [1, c.steps.length]) {
    sc.step = step;
    sc.ts = performance.now() - 5000;
    const avant = compte.fill || 0;
    sc.frame(performance.now(), 0.05);
    dessins.push(compte.fill - avant);
  }
  assert.ok(dessins[0] < dessins[1], `${dessins}`);
});
test('la télécommande agit sur le bon train', () => {
  const { sc } = scene();
  sc.load(circuit('tour'));
  const [a, b] = sc.trains;
  sc.commander({ [a.id]: { sens: 0, feux: true } });
  assert.deepEqual([a.sens, a.feux, b.sens, b.feux], [0, true, 1, false]);
  // L'ordre tient quand la collection change.
  sc.atteler(TRAINS.slice(0, 2));
  assert.equal(sc.trains.find((t) => t.id === a.id)?.sens, 0);
});
for (const calme of [false, true])
  test(`sans train choisi, une locomotive du circuit ${calme ? 'attend si l’appareil demande moins de mouvement' : 'roule'}`, () => {
    const { sc } = scene(calme);
    sc.load(circuit('huit'));
    sc.atteler([]);
    assert.equal(sc.trains.length, 1);
    cadrer(sc);
    const d = sc.trains[0].d;
    for (let i = 0; i < 60; i++) sc.frame(performance.now() + 5000 + i * 33, 1 / 30);
    assert.equal(sc.trains[0].d > d, !calme);
  });
test('changer de circuit attend la fin de l’animation, sauf si l’appareil demande moins de mouvement', () => {
  const calme = scene().sc;
  calme.load(circuit('huit'));
  calme.change(circuit('tour'));
  assert.equal(calme.c.id, 'tour');

  const { sc } = scene(false),
    onload = mock.fn();
  sc.load(circuit('huit'));
  cadrer(sc);
  sc.onload = onload;
  sc.change(circuit('tour'));
  assert.equal(sc.c.id, 'huit');
  for (let i = 1; i < 60; i++) sc.frame(performance.now() + i * 50, 0.05);
  assert.equal(sc.c.id, 'tour');
  assert.equal(onload.mock.callCount(), 1);
});
test('la pause arrête le train et le décor, la relance les fait repartir', () => {
  const { sc } = scene(false);
  sc.load(circuit('huit'), true);
  cadrer(sc);
  let now = performance.now() + 20000;
  const avance = (n: number) => {
    const d = sc.trains[0].d;
    for (let i = 0; i < n; i++) sc.frame((now += 50), 0.05);
    return sc.trains[0].d !== d;
  };
  const roule = () => {
    avance(60); // le train freine et démarre en douceur
    return avance(3);
  };
  assert.ok(roule());
  sc.pause = true;
  assert.ok(sc.fige && !roule());
  sc.pause = false;
  assert.ok(roule());
});
