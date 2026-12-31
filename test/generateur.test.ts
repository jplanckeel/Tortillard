import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC } from '../shared/data.ts';
import { analyser, versCircuit } from '../shared/atelier.ts';
import { defauts } from '../shared/controle.ts';
import { empreinte, inventer, nommer } from '../shared/generateur.ts';
import type { Demande, Trouvaille } from '../shared/generateur.ts';
import type { Quantites } from '../shared/types.ts';
import { coffret, sur } from './aide.ts';

// Tirage reproductible.
const des = (g: number) => () => {
  g = (g * 1664525 + 1013904223) >>> 0;
  return g / 2 ** 32;
};
const MAISON = coffret('cha', 'gar', 'vil');
const essai = (q: Demande, assez = 8) => inventer(q, { duree: 8000, alea: des(7), assez });
const verifier = (l: Trouvaille[], stock: Quantites) => {
  assert.ok(l.length, 'aucun circuit trouvé');
  for (const { m } of l) {
    const c = versCircuit({ id: 'x', nom: 'Essai', ton: 'bleu', m, inv: true });
    assert.ok(c && c.inv);
    assert.deepEqual(defauts(c), []);
    assert.deepEqual(analyser(m).bouts, []);
    for (const [k, n] of Object.entries(c.need)) if (!ACC.includes(k)) assert.ok(n <= (stock[k] || 0), k);
  }
};

for (const [nom, stock] of [
  ['LUPILU Chantier', coffret('cha')],
  ['LILLABO de base', coffret('lil')],
  ['trois coffrets', MAISON],
] as [string, Quantites][])
  for (const age of [0, 1, 2])
    test(`circuits inventés montables : ${nom}, âge ${age}`, () => verifier(essai({ stock, age }), stock));

test('les souhaits et la place sont respectés', () => {
  const pont = essai({ stock: MAISON, avec: ['N', 'GA'], place: [100, 100] }, 3);
  verifier(pont, MAISON);
  for (const { m } of pont) {
    const { need, espace } = sur(analyser(m).c);
    assert.ok(need.N && need.GA && espace.l <= 100 && espace.p <= 100);
  }
  const aig = essai({ stock: MAISON, age: 2, avec: ['L'] }, 2);
  verifier(aig, MAISON);
  assert.ok(aig.every(({ m }) => m.some((p) => p.b?.length)));
  const stock = { ...coffret('b50'), H: 1 },
    croix = essai({ stock, avec: ['H'] }, 2);
  verifier(croix, stock);
  assert.ok(croix.every(({ m }) => m.some((p) => p.t === 'H')));
});
test('« D’autres idées » ne repropose pas les mêmes circuits', () => {
  const a = essai({ stock: MAISON }),
    b = essai({ stock: MAISON, sauf: a.map((q) => q.sig) });
  assert.ok(b.length && b.every((q) => !a.some((p) => p.sig === q.sig)));
});
test('un circuit garde son empreinte lu à l’envers, en miroir ou depuis un autre rail', () => {
  const m = ['D', 'E', 'E', 'A', 'E1'].map((t, i) => ({ t, s: i === 2 ? -1 : 1 })),
    miroir = m.map((p) => ({ ...p, s: -p.s }));
  for (const n of [miroir, miroir.toReversed(), [...m.slice(2), ...m.slice(0, 2)]])
    assert.equal(empreinte(n), empreinte(m));
});
test('sans assez de courbes, rien n’est proposé', () => {
  assert.deepEqual(inventer({ stock: { D: 9, E: 7 } }), []);
});
test('les noms ne se répètent pas', () => {
  const pris: string[] = [];
  for (let i = 0; i < 40; i++) pris.push(nommer([{ t: 'D', s: 1 }], pris));
  assert.equal(new Set(pris).size, 40);
});
