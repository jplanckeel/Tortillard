import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETS } from '../shared/data.ts';
import '../shared/geometry.ts';
import { versCircuit } from '../shared/atelier.ts';
import { inventer } from '../shared/generateur.ts';
import { RECU, adresse, circuitDemande, ecrire, lirePartage } from '../src/lien.ts';

const rond = 'E.E.E.E.E.E.E.E'.split('.').map((t) => ({ t, s: 1 }));
const ouvrir = (url, persos) => circuitDemande(persos, new URL(url));
const O = 'https://exemple.fr';

test('un circuit de la famille fait l’aller-retour par le lien', () => {
  const p = { id: 'm1', nom: 'L’été de Zoé & Léo #2 + 100 %', ton: 'bleu', m: rond },
    { screen, lien, recu } = ouvrir(adresse(p.id, p, O));
  assert.deepEqual([screen, lien], ['detail', RECU]);
  assert.deepEqual(recu, { ...p, id: RECU });
});
test('les circuits inventés, aiguillages compris, font l’aller-retour', () => {
  const stock = {};
  for (const id of ['cha', 'gar', 'vil'])
    for (const [k, n] of Object.entries(SETS.find((s) => s.id === id).p)) stock[k] = (stock[k] || 0) + n;
  const l = [[], ['L'], ['N']].flatMap((avec) => inventer({ stock, age: 2, avec }));
  assert.ok(l.some(({ m }) => m.some((p) => p.b?.length)));
  for (const { m } of l) {
    const p = { id: 'x', nom: 'Essai', ton: 'jaune', m, inv: true },
      url = adresse(p.id, p, O),
      { recu } = ouvrir(url);
    assert.ok(url.length < 400, url);
    assert.deepEqual(recu, { ...p, id: RECU });
    assert.equal(versCircuit(recu).d, versCircuit(p).d);
  }
});
test('un circuit de l’application garde son adresse courte', () => {
  assert.equal(adresse('huit', null, O), O + '/?circuit=huit');
  assert.deepEqual(ouvrir(O + '/?circuit=huit'), { screen: 'detail', lien: 'huit' });
  assert.deepEqual(ouvrir(O + '/?circuit=inconnu'), {});
  assert.deepEqual(ouvrir(O + '/'), {});
});
test('un circuit déjà gardé n’est pas proposé deux fois', () => {
  const p = { id: 'm1', nom: 'Rond', ton: 'bleu', m: rond };
  assert.deepEqual(ouvrir(adresse(p.id, p, O), [p]), { screen: 'detail', lien: 'm1' });
});
test('un lien abîmé est refusé sans planter', () => {
  const r = ecrire(rond);
  for (const rails of [
    '',
    'E',
    r.slice(0, -2),
    r + '.ZZ',
    r + '.',
    'constructor',
    'D.D.D.D',
    'E.'.repeat(5000),
  ])
    assert.deepEqual(
      ouvrir(`${O}/#nom=a&rails=${rails}`),
      { screen: 'home', casse: true },
      rails.slice(0, 40),
    );
});
test('un nom ou une couleur imprévus sont corrigés', () => {
  const p = lirePartage(`#nom=${'a%0A'.repeat(90)}&ton=constructor&rails=${ecrire(rond)}`);
  assert.equal(p.ton, 'jaune');
  assert.ok(p.nom.length <= 40 && !p.nom.includes('\n'));
  assert.equal(lirePartage('#rails=' + ecrire(rond)).nom, 'Circuit reçu');
});
