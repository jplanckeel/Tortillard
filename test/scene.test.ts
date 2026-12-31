import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { SAISONS } from '../src/saisons.ts';
import { Scene } from '../src/scene.ts';
import { circuit } from './aide.ts';

// Faux canvas : compte les dessins et refuse toute coordonnée qui n'est pas un nombre.
function toile() {
  const compte: Record<string, number> = {};
  const noter = (nom: string, args: unknown[]) => {
    compte[nom] = (compte[nom] || 0) + 1;
    for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${nom}(${args})`);
    if (/Gradient$/.test(nom)) return { addColorStop() {} };
  };
  const x = new Proxy({} as Record<string, unknown>, {
    get: (o, k: string) => (k in o ? o[k] : (...args: unknown[]) => noter(k, args)),
    set: (o, k: string, v: unknown) => {
      if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} = ${v}`);
      if (typeof v === 'string') assert.doesNotMatch(v, /NaN|undefined/, k);
      o[k] = v;
      return true;
    },
  });
  return { compte, canvas: { getContext: () => x } as unknown as HTMLCanvasElement };
}
function scene(calme = true) {
  globalThis.matchMedia = () => ({ matches: calme }) as MediaQueryList;
  const { compte, canvas } = toile(),
    sc = new Scene(canvas);
  sc.dpr = 1;
  sc.garage = TRAINS.slice(0, 3);
  return { sc, compte };
}
const cadrer = (sc: Scene) => {
  sc.fit(195, 420, 370, 500, 41, null);
  Object.assign(sc.cam, sc.to);
};

for (const saison of SAISONS)
  test(`chaque circuit se dessine sans coordonnée fausse : ${saison}`, () => {
    const { sc, compte } = scene();
    sc.saison = saison;
    sc.station = true;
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
