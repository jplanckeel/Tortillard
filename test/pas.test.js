import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS } from '../shared/data.js';
import '../shared/geometry.js';
import { cases, couleur, pagesLivret, pasAPas } from '../src/pas.js';

for (const c of CIRCUITS)
  test(`${c.flat} : le livret pose tout, dans l’ordre, par petites étapes`, () => {
    const pas = pasAPas(c);
    assert.deepEqual(
      pas.flatMap((e) => e.rails),
      c.pieces.map((_, i) => i),
    );
    assert.equal(new Set(pas.flatMap((e) => e.piles)).size, c.piles.length);
    assert.equal(pas.flatMap((e) => e.piles).length, c.piles.length);
    assert.equal(pas.filter((e) => e.acc != null).length, c.acc.length);
    for (const e of pas) {
      const formes = new Set(e.rails.map((i) => c.pieces[i].t + c.pieces[i].s));
      assert.ok(e.rails.length <= (formes.size > 1 ? 2 : 3));
    }
    assert.ok(pagesLivret(c) >= 3);
    for (const p of c.pieces) assert.notEqual(couleur(p.t), couleur('?'), `${p.t} sans couleur`);
    const n = Object.values(c.need).reduce((a, b) => a + b, 0),
      k = cases(n);
    assert.ok(Math.ceil(n / k) * (186 / k) * 0.72 <= 222);
  });
