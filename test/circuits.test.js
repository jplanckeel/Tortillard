import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, CIRCUITS, MISSIONS, NAMES, SETS } from '../shared/data.js';
import '../shared/geometry.js';
import { voie } from '../shared/voie.js';
import { defauts } from '../shared/controle.js';

// Jeu réel admis entre des rails en bois, réparti sur tous les joints de la boucle.
const JEU_MAX = 20;

for (const c of CIRCUITS) {
  test(`${c.flat} : la boucle se referme`, () => {
    assert.ok(c.gap <= JEU_MAX, `écart de ${c.gap.toFixed(1)} mm`);
    assert.ok((c.gap2 || 0) <= JEU_MAX, `écart de ${(c.gap2 || 0).toFixed(1)} mm sur la voie secondaire`);
  });
  test(`${c.flat} : rien ne se chevauche, ponts et croisements tombent juste`, () => {
    assert.deepEqual(defauts(c), []);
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

test('45 circuits différents, avec des noms uniques', () => {
  assert.equal(CIRCUITS.length, 45);
  assert.equal(new Set(CIRCUITS.map((c) => c.id)).size, 45);
  assert.equal(new Set(CIRCUITS.map((c) => c.flat)).size, 45);
  assert.equal(new Set(CIRCUITS.map((c) => JSON.stringify([c.seq, c.sides.map((v) => v.seq)]))).size, 45);
});
test('les dix très grands circuits ont au moins 28 rails et tiennent dans tous les coffrets réunis', () => {
  const tout = {},
    grands = CIRCUITS.filter((c) => c.grand);
  for (const s of SETS) for (const [k, n] of Object.entries(s.p)) tout[k] = (tout[k] || 0) + n;
  assert.equal(grands.length, 10);
  for (const c of grands) {
    assert.ok(c.pieces.length >= 28, `${c.flat} : ${c.pieces.length} rails`);
    for (const [k, n] of Object.entries(c.need))
      assert.ok(ACC.includes(k) || tout[k] >= n, `${c.flat} : ${k}`);
  }
});
test('chaque circuit courant se monte avec trois coffrets au plus parmi ceux de l’application', () => {
  const suffit = (c, l) =>
    Object.entries(c.need).every(
      ([k, n]) => ACC.includes(k) || l.reduce((a, s) => a + (s.p[k] || 0), 0) >= n,
    );
  for (const c of CIRCUITS.filter((q) => !q.grand))
    assert.ok(
      SETS.some((a) =>
        SETS.some(
          (b) => suffit(c, [...new Set([a, b])]) || SETS.some((d) => suffit(c, [...new Set([a, b, d])])),
        ),
      ),
      c.flat,
    );
});
test('l’écriture courte des rails', () => {
  assert.deepEqual(voie('2G r N+ A^ N- L>'), [
    ['E', 1],
    ['E', 1],
    ['E1', -1],
    ['N', 1, 72],
    ['A', 1, 72],
    ['N', 1, 0],
    ['L', -1, 0],
  ]);
});
