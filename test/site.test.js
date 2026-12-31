import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIRCUITS, SETS } from '../shared/data.js';
import { chemin, coffretsPour, faisables, slug } from '../site/contenu.js';
import { manquantes, mentions } from '../site/mentions.js';
import { adresse } from '../site/plugin.js';
import { circuitDemande } from '../src/lien.js';

test('chaque circuit et chaque coffret a une adresse unique et propre', () => {
  assert.equal(new Set(CIRCUITS.map(chemin)).size, CIRCUITS.length);
  assert.equal(new Set(SETS.map((s) => slug(s.n))).size, SETS.length);
  for (const c of CIRCUITS) assert.match(chemin(c), /^\/circuits\/[a-z0-9]+(-[a-z0-9]+)*\/$/);
  assert.equal(slug('Le Nœud papillon'), 'le-noeud-papillon');
});
test('les coffrets conseillés contiennent bien les rails', () => {
  const chantier = SETS.find((s) => s.id === 'cha');
  assert.ok(faisables(chantier).some((c) => c.id === 'chantier'));
  const gare = CIRCUITS.find((c) => c.id === 'quartier');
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
