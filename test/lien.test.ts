import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../shared/geometry.ts';
import { versCircuit } from '../shared/atelier.ts';
import { inventer } from '../shared/generateur.ts';
import { RECU, adresse, circuitDemande, ecrire, lirePartage } from '../src/lien.ts';
import type { Perso } from '../shared/types.ts';
import { coffret, sur } from './aide.ts';

const rond = 'E.E.E.E.E.E.E.E'.split('.').map((t) => ({ t, s: 1 }));
const ouvrir = (url: string, persos?: Perso[]) => circuitDemande(persos, new URL(url));
const O = 'https://exemple.fr';

test('un circuit de la famille fait l’aller-retour par le lien', () => {
  const p = { id: 'm1', nom: 'L’été de Zoé & Léo #2 + 100 %', ton: 'bleu', m: rond },
    { screen, lien, recu } = ouvrir(adresse(p.id, p, O));
  assert.deepEqual([screen, lien], ['detail', RECU]);
  assert.deepEqual(recu, { ...p, id: RECU });
});
test('les circuits inventés, aiguillages compris, font l’aller-retour', () => {
  const stock = coffret('cha', 'gar', 'vil');
  const l = [[], ['L'], ['N']].flatMap((avec) => inventer({ stock, age: 2, avec }));
  assert.ok(l.some(({ m }) => m.some((p) => p.b?.length)));
  for (const { m } of l) {
    const p = { id: 'x', nom: 'Essai', ton: 'jaune', m, inv: true },
      url = adresse(p.id, p, O),
      { recu } = ouvrir(url);
    assert.ok(url.length < 400, url);
    assert.deepEqual(recu, { ...p, id: RECU });
    assert.equal(versCircuit(sur(recu))?.d, sur(versCircuit(p)).d);
  }
});
test('les rails particuliers font l’aller-retour par le lien', () => {
  const rails = 'XT.D.E1.E1.E1.E1.E1.A1.A2.C2.D.E1d.E1d.E1d.E1d.E1d.A1.A2.B2',
    recu = sur(lirePartage(`#nom=Sablier&ton=bleu&rails=${rails}`));
  assert.equal(ecrire(recu.m), rails);
  for (const r of ['T,A,B2,A1.E.E.A1.E.E.T.E.E.A1.E.E', 'EC.ECd.ECd.EC.E.E.E.E.EC.ECd.ECd.EC.E.E.E.E'])
    assert.equal(ecrire(sur(lirePartage(`#rails=${r}`), r).m), r);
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
  const p = sur(lirePartage(`#nom=${'a%0A'.repeat(90)}&ton=constructor&rails=${ecrire(rond)}`));
  assert.equal(p.ton, 'jaune');
  assert.ok(p.nom.length <= 40 && !p.nom.includes('\n'));
  assert.equal(lirePartage('#rails=' + ecrire(rond))?.nom, 'Circuit reçu');
});
test('un lien piégé ne bloque pas l’application', () => {
  // Trois cents pièces empilées : ce lien a demandé près de deux minutes de calcul.
  for (const motif of ['XT', 'XT.E1d.Ed', 'L.M']) {
    const n = motif.split('.').length,
      rails = Array(Math.floor(300 / n))
        .fill(motif)
        .join('.'),
      debut = performance.now();
    assert.equal(lirePartage('#rails=' + rails), null);
    assert.ok(performance.now() - debut < 3000, `${motif} : ${Math.round(performance.now() - debut)} ms`);
  }
});
