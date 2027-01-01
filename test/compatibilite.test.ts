// Ce qui est déjà chez les familles : bacs enregistrés et liens envoyés.
// Ces textes sont figés. Si un test échoue ici, c'est le code qu'il faut corriger, pas le texte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { versCircuit } from '../shared/atelier.ts';
import { circuitDemande, ecrire } from '../src/lien.ts';
import { charger, enregistrer } from '../src/memoire.ts';
import { sur } from './aide.ts';

const BAC =
  '{"v":2,"pret":true,"sets":{"cha":1,"gar":2},"extra":{"D":-1,"SE":1},"occ":[{"id":"o1","k":"E","q":3,"b":"BRIO","note":"brocante"}],' +
  '"trains":[{"id":"t2","n":"Loco","f":"vapeur","b":"BRIO","pow":"push","c1":"#E5362B","c2":"#FFD02E","w":2},{"id":"x1","n":"Jeep","f":"jeep","c1":"#3E7BFA","c2":"#fff","w":0,"feux":true,"photo":"data:image/jpeg;base64,AA=="}],' +
  '"piste":["t2","x1"],"persos":[{"id":"m1","nom":"Le mien","ton":"rose","m":[{"t":"E","s":1},{"t":"L","s":-1,"b":[{"t":"A","s":1}]}]},{"id":"m2","nom":"Inventé","ton":"bleu","m":[{"t":"D","s":1}],"inv":true}],"brouillon":[{"t":"D","s":1}]}';

test('un bac déjà enregistré est relu puis réécrit à l’identique, sans la station essence supprimée', () => {
  let ecrit = '';
  const boite = {
    getItem: (cle: string) => (cle === 'tortillard.v1' ? BAC : null),
    setItem: (cle: string, v: string) => {
      assert.equal(cle, 'tortillard.v1');
      ecrit = v;
    },
  };
  assert.ok(enregistrer(charger(boite), boite));
  assert.deepEqual(JSON.parse(ecrit), JSON.parse(BAC.replace(',"SE":1', '')));
});
test('un lien envoyé avec une station essence s’ouvre sans elle', () => {
  const { recu } = circuitDemande([], {
    search: '',
    hash: '#nom=Plein&ton=bleu&rails=D*SE.D.E.E.E.E.D*SEd.D*TU.E.E.E.E',
  });
  assert.equal(ecrire(sur(recu).m), 'D.D.E.E.E.E.D.D*TU.E.E.E.E');
});

const LIENS: [hash: string, nom: string, rails: number][] = [
  ['#nom=Rond&ton=bleu&rails=E.E.E.E.E.E.E.E', 'Rond', 8],
  ['#nom=Huit+de+L%C3%A9o&ton=rose&rails=H.A.E.E.E.E.E.E.A.A.Ed.Ed.Ed.Ed.Ed.Ed.A', 'Huit de Léo', 17],
  ['#nom=Pont&ton=vert&inv=1&rails=N.A.N.E.E.E.E.D.A.D.E.E.E.E', 'Pont', 14],
  ['#nom=Gare&ton=jaune&rails=Ld%2CE%2CE.A.A.Md.E.E.E.E.D.A.D.E.E.E.E'.replaceAll('%2C', ','), 'Gare', 15],
  ['#nom=D%C3%A9p%C3%B4t&ton=bleu&rails=D*ROd.D.E.E.E.E.D*TU.D.E.E.E.E', 'Dépôt', 12],
];
for (const [hash, nom, rails] of LIENS)
  test(`le lien déjà envoyé s’ouvre : ${nom}`, () => {
    const { screen, recu } = circuitDemande([], { search: '', hash }),
      p = sur(recu);
    assert.deepEqual([screen, p.nom, p.m.length, !!p.inv], ['detail', nom, rails, hash.includes('inv=1')]);
    assert.ok(versCircuit(p));
    assert.equal(ecrire(p.m), hash.split('rails=')[1]);
  });
