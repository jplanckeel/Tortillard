import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAINS } from '../shared/data.ts';
import {
  ajouter,
  analyser,
  compter,
  inserer,
  nettoyer,
  refus,
  retirer,
  terminer,
  tourner,
  versCircuit,
} from '../shared/atelier.ts';
import { defauts } from '../shared/controle.ts';
import { voie } from '../shared/voie.ts';
import type { Quantites } from '../shared/types.ts';
import { longueur, rame } from '../src/modeles.ts';
import { avancer, placer, quiTient } from '../src/trafic.ts';
import { sur } from './aide.ts';

const m = (s: string) => nettoyer(voie(s).map(([t, d]) => ({ t, s: d })));
const BAC: Quantites = { D: 3, A: 2, A1: 4, E: 8, E1: 16, N: 2, L: 1, M: 1, L1: 1, M1: 1 };

test('une boucle se referme, et reste ouverte s’il manque un rail', () => {
  const a = analyser(m('D 4G D 4G'));
  assert.ok(a.bon);
  assert.deepEqual(a.bouts, []);
  const b = analyser(m('D 4G D 3G'));
  assert.ok(!b.ferme && b.gap > 100);
  assert.equal(b.bouts.length, 1);
  // Tant que la boucle est ouverte, chaque rail reste à sa vraie place.
  assert.ok(Math.abs(sur(sur(b.c).pieces.at(-1)).lines[0].at(-1)![0] - b.fin.x) < 1e-6);
});
test('les cotes LUPILU sont prises quand elles referment mieux', () => {
  const a = analyser(m('GA 2G A 2G P A1 2G PN 2G'));
  assert.ok(a.bon && a.c?.lu);
});
test('un huit traverse son croisement tout seul', () => {
  const a = analyser(m('H A 6G A A 6R A'));
  assert.ok(a.bon);
  assert.equal(a.c?.need.H, 1);
  assert.equal(a.c?.seq.filter((q) => q[0] === 'h').length, 1);
});
test('les rampes montent puis descendent, et un rail au sol est refusé en hauteur', () => {
  const a = analyser(m('N A N 4G D A D 4G'));
  assert.ok(a.bon);
  assert.equal(a.c?.piles.length, 2);
  assert.match(refus('L', analyser(m('N A')), null), /rampe/);
  assert.match(refus('VI', analyser(m('D')), null), /hauteur/);
  assert.deepEqual(analyser(m('N L')).rouges, ['1']);
});
test('deux rails qui se chevauchent sont signalés', () => {
  const a = analyser(m('D 8G D'));
  assert.ok(a.rouges.length >= 2 && !a.bon);
});
test('une voie d’évitement se raccorde, posée depuis la pointe ou depuis le talon', () => {
  const base = m('L> A A M> 4G D A D 4G');
  const pointe = ajouter(ajouter(base, 0, 'E', 1), 0, 'E', 1),
    talon = ajouter(ajouter(base, 3, 'E', -1), 3, 'E', -1);
  for (const l of [pointe, talon]) {
    const a = analyser(l);
    assert.ok(a.ferme, `écart ${a.gap}`);
    assert.equal(a.c?.tours, 2);
    assert.deepEqual(a.bouts, []);
    assert.ok(sur(a.c).gap2 <= 20);
  }
  assert.equal(analyser(base).bouts.length, 2);
  assert.equal(analyser(ajouter(ajouter(base, 0, 'A', 1), 0, 'BU', 1)).bouts.length, 1);
});
test('insérer, retourner et retirer un rail', () => {
  const l = m('D G A');
  assert.deepEqual(
    inserer(l, [0], 'E', -1).map((p) => p.t + p.s),
    ['D1', 'E-1', 'E1', 'A1'],
  );
  assert.equal(tourner(l, [1])[1].s, -1);
  assert.deepEqual(
    retirer(l, [1]).map((p) => p.t),
    ['D', 'A'],
  );
  assert.equal(l.length, 3);
});
test('« Fermer la boucle » trouve des rails du bac, sans chevauchement', () => {
  for (const s of ['D', 'D G G', 'D G r G A', 'N A N', 'N A', 'A g D', 'L> A A M> 2G']) {
    const l = terminer(m(s), null, BAC);
    assert.ok(l, s);
    const a = analyser(l);
    assert.ok(a.bon, s);
    for (const [k, n] of Object.entries(compter(l))) assert.ok(n <= BAC[k], `${s} : ${n} ${k}`);
  }
  assert.equal(terminer(m('D G'), null, { D: 1, E: 2 }), null);
});
test('« Relier la voie » rejoint l’autre aiguillage', () => {
  const l = terminer(m('L> A A M> 4G D A D 4G'), 0, { ...BAC, E: 12 });
  assert.ok(l);
  assert.equal(analyser(l).c?.tours, 2);
});
test('un circuit enregistré a tout ce qu’il faut pour être monté, imprimé et parcouru', () => {
  for (const s of ['D 4G D 4G', 'H A 6G A A 6R A', 'N A N 4G D A D 4G']) {
    const c = sur(versCircuit({ id: 'x', nom: 'Test', ton: 'rose', m: m(s) }), s);
    assert.deepEqual(defauts(c), []);
    assert.ok(c.steps.length && c.espace.l && c.missions?.length === 3 && c.trees);
    const ts = placer(
        c,
        quiTient(
          c,
          TRAINS.slice(0, 3).map((t) => ({ ...t, long: longueur(rame(t)) })),
        ),
      ),
      d = ts.map((t) => t.d);
    for (let i = 0; i < 1800; i++) avancer(c, ts, 420, 1 / 30);
    ts.forEach((t, i) => assert.ok(t.d - d[i] > 5000));
  }
  assert.equal(versCircuit({ id: 'x', nom: 'Test', ton: 'rose', m: m('D G') }), null);
});
test('une liste abîmée est nettoyée', () => {
  assert.deepEqual(nettoyer('oups'), []);
  assert.deepEqual(
    nettoyer([null, { t: 'ZZ' }, { t: 'E', s: 4 }, { t: 'L', s: -1, b: [{ t: 'N' }, { t: 'A' }] }]),
    [
      { t: 'E', s: 1 },
      { t: 'L', s: -1, b: [{ t: 'A', s: 1 }] },
    ],
  );
});
