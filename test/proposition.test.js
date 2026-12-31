import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS } from '../shared/data.js';
import '../shared/geometry.js';
import { collisions, construire, verifier } from '../shared/proposition.js';

const bac = { sets: { cha: 1, gar: 1 }, extra: {} };
const g = (n) => Array(n).fill('E:g');

for (const c of CIRCUITS) test(`${c.flat} : aucune collision`, () => assert.deepEqual(collisions(c), []));

test('accepte un circuit juste', () => {
  const r = verifier({ voie: ['GA', ...g(4), 'P', 'A1', ...g(4)] }, bac);
  assert.deepEqual(r.problemes, []);
  assert.equal(r.valide, true);
});
test('accepte une voie secondaire', () => {
  const r = verifier(
    { voie: ['L:d', 'A', 'M:d', ...g(4), 'P', 'A1', 'GA', ...g(4)], voie_secondaire: ['E1:g', 'E1:g'] },
    bac,
  );
  assert.deepEqual(r.problemes, []);
});
test('refuse une boucle ouverte et dit de combien', () => {
  const r = verifier({ voie: ['GA', ...g(4), 'P', ...g(4)] }, bac);
  assert.match(r.problemes[0], /108 mm devant/);
});
test('refuse une boucle mal tournée', () => {
  assert.match(verifier({ voie: ['A', ...g(7)] }, bac).problemes[0], /-45°/);
});
test('refuse des pièces absentes du bac', () => {
  assert.match(verifier({ voie: ['A', ...g(4), 'A', ...g(4)] }, bac).problemes.join(), /Il manque 1 × A/);
});
test('refuse des voies qui se croisent sans croisement', () => {
  const d = Array(6).fill('E:d');
  const voie = ['A1', 'A', ...g(6), 'A', 'A1', 'A', ...d, 'A'];
  const c = construire({ voie }, []);
  assert.ok(collisions(c).length);
});
test('refuse une gare posée sur la voie', () => {
  const c = construire({ lupilu: 1, voie: ['GA', ...Array(8).fill('E1:g')] }, []);
  assert.ok(collisions(c).some((t) => t.includes('gare')));
});
test('accepte un pont BRIO', () => {
  const r = verifier(
    { voie: ['N:monte', 'A', 'N:descend', ...g(4), 'D', 'A', 'D', ...g(4)] },
    { sets: { h8: 1, int: 1 } },
  );
  assert.deepEqual(r.problemes, []);
});
test('refuse les étapes illisibles', () => {
  assert.equal(verifier({ voie: ['Z', 'E', 'N:monte', 'A:g'] }, bac).valide, false);
});
