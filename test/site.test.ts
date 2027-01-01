import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, NAMES, PRODUITS, SETS } from '../shared/data.ts';
import { chemin, coffretsPour, faisables, slug } from '../site/contenu.ts';
import { FAMILLES, MARQUES, marque, produitsAvec } from '../site/familles.ts';
import { manquantes, mentions } from '../site/mentions.ts';
import { adresse } from '../site/plugin.ts';
import { circuitDemande } from '../src/lien.ts';
import { circuit, sur } from './aide.ts';

test('chaque circuit et chaque coffret a une adresse unique et propre', () => {
  assert.equal(new Set(CIRCUITS.map(chemin)).size, CIRCUITS.length);
  assert.equal(new Set(SETS.map((s) => slug(s.n))).size, SETS.length);
  for (const c of CIRCUITS) assert.match(chemin(c), /^\/circuits\/[a-z0-9]+(-[a-z0-9]+)*\/$/);
  assert.equal(slug('Le Nœud papillon'), 'le-noeud-papillon');
});
test('les coffrets conseillés contiennent bien les rails', () => {
  const chantier = sur(SETS.find((s) => s.id === 'cha'));
  assert.ok(faisables(chantier).some((c) => c.id === 'chantier'));
  const gare = circuit('quartier');
  assert.ok(coffretsPour(gare).some((l) => l.map((s) => s.id).join() === 'cha,gar'));
});
test('un lien ouvre l’application sur son circuit', () => {
  assert.equal(circuitDemande([], { search: '?circuit=huit' }).lien, 'huit');
  assert.deepEqual(circuitDemande([], { search: '?circuit=inconnu' }), {});
  assert.deepEqual(circuitDemande([], { search: '' }), {});
});
test('l’adresse du site est contrôlée', () => {
  assert.equal(adresse('https://exemple.fr/'), 'https://exemple.fr');
  assert.equal(adresse(''), '');
  assert.throws(() => adresse('https://exemple.fr/app'));
  assert.throws(() => adresse('exemple.fr'));
});
test('les mentions légales signalent ce qui manque', () => {
  const plein = {
    HEBERGEUR_NOM: 'Hébergeur',
    HEBERGEUR_ADRESSE: '1 rue du Rail',
    HEBERGEUR_TEL: '01',
    CONTACT: 'bonjour@exemple.fr',
    JOURNAUX_JOURS: '0',
  };
  assert.deepEqual(manquantes(mentions(plein)), []);
  assert.deepEqual(manquantes(mentions({ ...plein, CONTACT: ' ' })), ['CONTACT']);
  assert.throws(() => mentions({ CONTACT: 'exemple.fr' }));
  assert.throws(() => mentions({ JOURNAUX_JOURS: 'un an' }));
});
test('chaque pièce est rangée dans une seule famille, qui a au moins un produit', () => {
  const codes = FAMILLES.flatMap((f) => f.codes);
  assert.deepEqual([...codes].sort(), Object.keys(NAMES).sort(), 'ranger la pièce dans site/familles.ts');
  for (const f of FAMILLES) {
    assert.ok(produitsAvec(f).length, f.nom);
    assert.ok(f.montre.every((k) => f.codes.includes(k)) && f.montre.length <= 6, f.nom);
  }
});
test('chaque produit affiche un nom de marque', () => {
  for (const p of PRODUITS) assert.ok([...MARQUES, 'WOOD N PLAY'].includes(marque(p)[0]), p.n);
});
