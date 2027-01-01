import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { FAMILLES, VEHICULES, tracte } from '../shared/vehicules.ts';
import type { Point } from '../shared/types.ts';
import { decorer, obstacles } from '../src/decor.ts';
import { WAGONS, defile, portrait, rame, tirer, vueDessus } from '../src/modeles.ts';
import { ENGINS } from '../src/vehicules.ts';
import { surRoute } from '../src/vie.ts';

// Profil convexe, points donnés dans le sens inverse des aiguilles d'une montre.
const convexe = (p: Point[]) =>
  p.every((a, i) => {
    const b = p[(i + 1) % p.length],
      c = p[(i + 2) % p.length];
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-6;
  });
test('chaque véhicule a un dessin, une famille et un identifiant à lui', () => {
  const ids = [...VEHICULES, ...TRAINS].map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(VEHICULES.map((t) => t.f).sort(), Object.keys(ENGINS).sort());
  for (const t of VEHICULES) {
    assert.ok(FAMILLES[t.g], t.n);
    const p = portrait(t);
    assert.ok(p.faces.length > 20 && [p.x, p.y, p.w, p.h].every(Number.isFinite), t.n);
    assert.ok(tracte(t) || !t.w, `${t.n} : pas de wagon sans aimant`);
    assert.ok(!t.wag || WAGONS[t.wag], t.n);
  }
});
test('les volumes des véhicules et des wagons sont convexes et passent sous les ponts', () => {
  for (const t of [...VEHICULES, ...Object.keys(WAGONS).map((wag) => ({ f: 'jeep', w: 2, wag, n: wag }))])
    for (const v of rame(t))
      for (const q of v.v) {
        assert.ok(convexe(q.p), `${t.n} : ${JSON.stringify(q.p)}`);
        for (const [, z] of q.p) assert.ok(z >= -0.01 && z <= 58, `${t.n} : hauteur ${z}`);
        for (const m of q.d || []) assert.ok(convexe(m.p), `${t.n}, motif : ${JSON.stringify(m.p)}`);
      }
});
test('un wagon choisi remplace ceux du train', () => {
  for (const t of TRAINS) {
    const l = rame({ ...t, w: 2, wag: 'citerne' });
    assert.equal(l.length, 3);
    assert.equal(l[1].l, rame({ f: 'jeep', w: 1, wag: 'citerne' })[1].l);
  }
});
test('la station essence trouve sa place sur chaque circuit, sans rien toucher', () => {
  for (const c of CIRCUITS) {
    const d = decorer(c, true),
      [s] = d.pompes;
    assert.ok(s, c.flat);
    assert.ok(Math.hypot(s.x - c.cx, s.y - c.cy) + 57 < c.rad + 62, c.flat);
    for (const o of obstacles(c)) assert.ok(Math.hypot(o[0] - s.x, o[1] - s.y) > 57 + o[2], c.flat);
    for (const m of d.maisons) assert.ok(Math.hypot(m.x - s.x, m.y - s.y) > 107, c.flat);
    for (const r of d.routes)
      for (let i = 0; i < 80; i++) {
        const q = surRoute(r, (i / 80) * 2 * (r.L + 17 * Math.PI));
        assert.ok(Math.hypot(q[0] - s.x, q[1] - s.y) > 71, `${c.flat} : station sur la route`);
      }
    assert.equal(decorer(c).pompes.length, 0);
  }
});
test('le logo fait passer un train vu de dessus, jamais deux fois le même de suite', () => {
  const mien = { id: 'm1', n: 'Le mien', f: 'vapeur', c1: '#123456', w: 1 },
    jaune = { ...TRAINS[0], c1: '#FFCB1F' },
    l = defile([mien, jaune, VEHICULES.find((v) => v.g === 'voiture')!]);
  assert.ok(l.includes(mien) && l.includes(jaune) && !l.includes(TRAINS[0]));
  assert.ok(l.every((t) => !('g' in t) || t.g === 'train'));
  assert.equal(new Set(l.map((t) => t.id)).size, l.length);
  for (const t of l) {
    for (const h of [0, 0.5, 0.999]) assert.notEqual(tirer(l, t.id, () => h).id, t.id);
    const v = vueDessus(t);
    assert.equal(v[0].recul, 0);
    for (const q of v) {
      assert.ok(q.faces.length > 3, t.n);
      for (const f of q.faces)
        for (const [x, y] of f.s) assert.ok(Math.abs(x) < 62 && Math.abs(y) <= 21, `${t.n} : ${x}, ${y}`);
    }
  }
});
