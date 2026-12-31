import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAINS } from '../shared/data.ts';
import {
  adapter,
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
// Rails particuliers des extensions.
const PLUS: Quantites = { ...BAC, D: 5, A: 5, A2: 4, E: 12, XT: 2, T: 2, YB: 1, YC: 1, EC: 8, B2: 2, C2: 2 };
const branche = (s: string, i: number, v: string) => m(s).with(i, { ...m(s)[i], b: m(v) });

test('la double courbe se traverse deux fois toute seule', () => {
  for (const [s, n] of [
    ['XT< D 5g A1 A2 C2 D 5r A1 A2 B2', 1],
    ['XT< A G A XT> D 5r A1 A2 C2 A G A D 5r A1 A2 B2', 2],
  ] as [string, number][]) {
    const a = analyser(m(s));
    assert.ok(a.bon, s);
    assert.equal(a.c?.seq.filter((q) => q[0] === 'xt').length, n);
    assert.equal(a.c?.need.XT, n);
    assert.ok(!a.c?.need.xt);
  }
  // Boucle encore ouverte après le second passage : les rails restent à leur place.
  const b = analyser(m('XT< D 5g A1 A2 C2 D 3r')),
    fin = sur(sur(b.c).posees.at(-1)).lines[0].at(-1)!;
  assert.ok(!b.ferme && !b.rouges.length);
  assert.ok(Math.hypot(fin[0] - b.bouts[0].x, fin[1] - b.bouts[0].y) < 1e-6);
});
test('deux tenons ou deux trous face à face sont signalés, puis reliés par un adaptateur', () => {
  const l = m('XT< D 5g A1 A2 A2 D 5r D'),
    a = analyser(l);
  assert.ok(a.ferme && !a.bon);
  assert.deepEqual(
    a.pareils.map((q) => q.faut),
    ['C2', 'B2'],
  );
  const n = sur(adapter(l, PLUS));
  assert.ok(analyser(n).bon);
  assert.deepEqual([compter(n).B2, compter(n).C2], [1, 1]);
  assert.equal(adapter(l, { ...PLUS, B2: 0 }), null);
  assert.ok(analyser(m('D B2 G B2')).pareils[0].mal);
  assert.deepEqual(analyser(m('D 4G D 4G')).pareils, []);
});
test('la queue d’un T rejoint un autre T, une arrivée ou un départ', () => {
  const base = 'T< 2G A1 2G T< 2G A1 2G';
  assert.ok(analyser(branche(base, 0, 'A B2 A1')).bon);
  assert.ok(analyser(branche(base, 6, 'A B2 A1')).bon);
  assert.deepEqual(
    analyser(branche(base, 0, 'A A2 A1')).pareils.map((q) => q.faut),
    ['B2'],
  );
  // [boucle, rang des deux aiguillages]
  for (const [s, ...rangs] of [
    [base, 0, 6],
    ['D g G A1 R G M< g 2G T< D G A 2G', 6, 10],
    ['g A D 2G 2g T< L< 2G g', 7, 8],
  ] as [string, number, number][])
    for (const i of rangs) {
      const l = sur(terminer(m(s), i, PLUS), `${s} depuis ${i}`),
        a = analyser(l);
      assert.ok(a.bon && !a.bouts.length, s);
      assert.equal(a.c?.tours, 2);
      assert.deepEqual(defauts(sur(versCircuit({ id: 'x', nom: 'T', ton: 'rose', m: l }))), []);
    }
});
test('les branches en Y et les demi-courbes se posent', () => {
  const ile = 'YB< D4 2A A2 YC< 4G D4 2A A1 D4 4G';
  assert.equal(analyser(branche(ile, 0, 'G 2R G')).c?.tours, 2);
  assert.ok(analyser(branche(ile, 5, 'R 2G R')).bon);
  assert.ok(analyser(m('dg 2dr dg 4G dg 2dr dg 4G')).bon);
  assert.ok(!analyser(m('D 4G D 3G dg')).ferme);
  assert.ok(analyser(sur(terminer(m('dg'), null, PLUS))).bon);
});
test('« Fermer la boucle » passe deux fois sur la double courbe, avec les adaptateurs du bac', () => {
  for (const s of ['XT< D', 'XT> A 2R', 'XT< D 5g A1 A2 C2']) {
    const l = sur(terminer(m(s), null, PLUS), s),
      a = analyser(l);
    assert.ok(a.bon, s);
    assert.ok(
      a.c?.seq.some((q) => q[0] === 'xt'),
      s,
    );
    for (const [k, n] of Object.entries(compter(l))) assert.ok(n <= PLUS[k], `${s} : ${n} ${k}`);
  }
});
test('les rails particuliers sont refusés en hauteur', () => {
  for (const t of ['XT', 'T', 'YB']) assert.match(refus(t, analyser(m('N A')), null), /rampe/);
  assert.equal(refus('EC', analyser(m('N A')), null), '');
});
test('un circuit enregistré a tout ce qu’il faut pour être monté, imprimé et parcouru', () => {
  for (const s of ['D 4G D 4G', 'H A 6G A A 6R A', 'N A N 4G D A D 4G', 'XT< D 5g A1 A2 C2 D 5r A1 A2 B2']) {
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
