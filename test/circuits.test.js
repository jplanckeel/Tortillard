import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, CIRCUITS, MISSIONS, NAMES, SETS } from '../shared/data.js';
import '../shared/geometry.js';

// Jeu réel admis entre des rails en bois, réparti sur tous les joints de la boucle.
const JEU_MAX = 20;

for (const c of CIRCUITS) {
  test(`${c.flat} : la boucle se referme`, () => {
    assert.ok(c.gap <= JEU_MAX, `écart de ${c.gap.toFixed(1)} mm`);
    assert.ok((c.gap2 || 0) <= JEU_MAX, `écart de ${(c.gap2 || 0).toFixed(1)} mm sur la voie secondaire`);
  });
  test(`${c.flat} : pièces connues et trois missions`, () => {
    for (const k of Object.keys(c.need)) assert.ok(NAMES[k], `pièce inconnue : ${k}`);
    assert.equal(MISSIONS[c.id].length, 3);
  });
}

test('le coffret Chantier et la gare suffisent pour les quatre circuits LUPILU', () => {
  const bac = {};
  for (const s of SETS.filter((q) => ['cha', 'gar'].includes(q.id)))
    for (const [k, n] of Object.entries(s.p)) bac[k] = (bac[k] || 0) + n;
  const lupilu = CIRCUITS.filter((c) => c.lu);
  assert.equal(lupilu.length, 4);
  for (const c of lupilu)
    for (const [k, n] of Object.entries(c.need))
      if (!ACC.includes(k)) assert.ok((bac[k] || 0) >= n, `${c.flat} : il manque ${k}`);
});
