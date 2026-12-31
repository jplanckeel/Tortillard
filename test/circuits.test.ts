import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, CIRCUITS, MISSIONS, NAMES, PRODUITS, SETS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { voie } from '../shared/voie.ts';
import { defauts } from '../shared/controle.ts';
import type { Circuit, Coffret } from '../shared/types.ts';
import { coffret } from './aide.ts';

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
  const bac = coffret('cha', 'gar');
  const lupilu = CIRCUITS.filter((c) => c.lu);
  assert.equal(lupilu.length, 4);
  for (const c of lupilu)
    for (const [k, n] of Object.entries(c.need))
      if (!ACC.includes(k)) assert.ok((bac[k] || 0) >= n, `${c.flat} : il manque ${k}`);
});

test('60 circuits différents, avec des noms uniques', () => {
  assert.equal(CIRCUITS.length, 60);
  assert.equal(new Set(CIRCUITS.map((c) => c.id)).size, 60);
  assert.equal(new Set(CIRCUITS.map((c) => c.flat)).size, 60);
  assert.equal(new Set(CIRCUITS.map((c) => JSON.stringify([c.seq, c.sides.map((v) => v.seq)]))).size, 60);
});
test('les dix très grands circuits ont au moins 28 rails et tiennent dans tous les coffrets réunis', () => {
  const tout = coffret(...SETS.map((s) => s.id)),
    grands = CIRCUITS.filter((c) => c.grand);
  assert.equal(grands.length, 10);
  for (const c of grands) {
    assert.ok(c.pieces.length >= 28, `${c.flat} : ${c.pieces.length} rails`);
    for (const [k, n] of Object.entries(c.need))
      assert.ok(ACC.includes(k) || tout[k] >= n, `${c.flat} : ${k}`);
  }
});
test('chaque circuit courant se monte avec trois coffrets ou extensions au plus', () => {
  const suffit = (c: Circuit, l: Coffret[]) =>
    Object.entries(c.need).every(
      ([k, n]) => ACC.includes(k) || l.reduce((a, s) => a + (s.p[k] || 0), 0) >= n,
    );
  for (const c of CIRCUITS.filter((q) => !q.grand)) {
    // Une extension ne compte que si elle apporte un rail du circuit.
    const l = PRODUITS.filter((s) => Object.keys(s.p).some((k) => c.need[k] && !ACC.includes(k)));
    assert.ok(
      l.some((a) =>
        l.some((b) => suffit(c, [...new Set([a, b])]) || l.some((d) => suffit(c, [...new Set([a, b, d])]))),
      ),
      c.flat,
    );
  }
});
test('les rails particuliers se raccordent bout à bout, second passage compris', () => {
  for (const c of CIRCUITS) {
    const l = c.posees.map((p) => p.lines[0]);
    if (!c.need.XT && !c.need.T && !c.need.YB) continue;
    l.forEach((q, i) => {
      const [a, b] = [q.at(-1)!, l[(i + 1) % l.length][0]];
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 3, `${c.flat} : rail ${i + 1}`);
    });
    // Le second passage emprunte une double courbe déjà posée.
    for (const p of c.posees.filter((q) => q.t === 'xt'))
      for (const e of [p.lines[0][0], p.lines[0].at(-1)!])
        assert.ok(
          c.pieces.some(
            (q) =>
              q.t === 'XT' &&
              q.lines.flatMap((o) => [o[0], o.at(-1)!]).some((r) => Math.hypot(r[0] - e[0], r[1] - e[1]) < 1),
          ),
          c.flat,
        );
  }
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
  assert.deepEqual(voie('dr xt< D^*PS A*RO>'), [
    ['EC', -1],
    ['xt', 1, 0],
    ['D', 1, 72, null, ['PS', 1]],
    ['A', 1, 0, null, ['RO', -1]],
  ]);
});
