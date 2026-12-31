import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { decorer, obstacles } from '../src/decor.ts';
import { saisonDu, TEINTES, SAISONS, vent } from '../src/saisons.ts';
import { surRoute } from '../src/vie.ts';

test('la saison suit la date, aux changements du calendrier', () => {
  const s = (m: number, j: number) => saisonDu(new Date(2027, m - 1, j));
  assert.deepEqual(
    [s(1, 1), s(3, 19), s(3, 20), s(6, 20), s(6, 21), s(9, 21), s(9, 22), s(12, 20), s(12, 21), s(12, 31)],
    ['hiver', 'hiver', 'printemps', 'printemps', 'ete', 'ete', 'automne', 'automne', 'hiver', 'hiver'],
  );
  for (const n of SAISONS) assert.ok(TEINTES[n], n);
});
test('le vent souffle par moments, puis retombe', () => {
  const l = Array.from({ length: 150 }, (_, i) => vent(i / 10));
  assert.ok(Math.max(...l) > 0.95);
  assert.ok(l.filter((v) => v === 0).length > 90);
  assert.ok(l.every((v) => v >= 0 && v <= 1));
});
test('aucun décor ne touche les rails, les accessoires ou un autre décor', () => {
  for (const c of CIRCUITS) {
    const d = decorer(c),
      fixe = obstacles(c),
      // Les volumes ajoutés, en disques : [x, y, rayon, nom].
      l: [x: number, y: number, r: number, nom: string][] = [
        ...d.eaux
          .filter((e) => e.neuve)
          .map((e): [number, number, number, string] => [e.x, e.y, e.r, 'mare']),
        ...d.maisons.map((m): [number, number, number, string] => [m.x, m.y, 50, 'maison']),
        ...d.bonshommes.map((b): [number, number, number, string] => [b.x, b.y, b.r + 11, 'bonhomme']),
      ],
      voie = d.routes.flatMap((r) =>
        Array.from({ length: 80 }, (_, i) => surRoute(r, (i / 80) * 2 * (r.L + 17 * Math.PI))),
      );
    for (const [x, y, r, n] of l) {
      assert.ok(Math.hypot(x - c.cx, y - c.cy) + r < c.rad + 62, `${c.flat} : ${n} hors du tapis`);
      for (const o of fixe)
        assert.ok(Math.hypot(o[0] - x, o[1] - y) > r + o[2], `${c.flat} : ${n} sur la voie`);
      for (const q of voie)
        assert.ok(Math.hypot(q[0] - x, q[1] - y) > r + 14, `${c.flat} : ${n} sur la route`);
    }
    l.forEach((a, i) =>
      l
        .slice(i + 1)
        .forEach((b) =>
          assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > a[2] + b[2], `${c.flat} : ${a[3]} et ${b[3]}`),
        ),
    );
    for (const [x, y] of voie)
      for (const o of fixe)
        assert.ok(Math.hypot(o[0] - x, o[1] - y) > 14 + o[2], `${c.flat} : route sur la voie`);
  }
});
test('chaque circuit courant a de l’eau et une maison ou un moulin', () => {
  for (const c of CIRCUITS.filter((q) => q.rad > 200)) {
    assert.ok(decorer(c).eaux.length, c.flat);
    assert.ok(decorer(c).maisons.length, c.flat);
  }
});
