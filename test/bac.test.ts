import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, CIRCUITS, NAMES, PRODUITS, SETS, TRAINS, mesure } from '../shared/data.ts';
import { GENRES, SPECIALES } from '../shared/extensions.ts';
import { espace, icon } from '../shared/geometry.ts';
import { DEFAUT, accueillir, charger, enregistrer } from '../src/memoire.ts';
import { circuit, coffret, sur } from './aide.ts';

const boite = (v: string | null = null) => ({
  v,
  getItem() {
    return this.v;
  },
  setItem(_: string, x: string) {
    this.v = x;
  },
});

test('le bac, les pièces d’occasion et les trains sont retrouvés après enregistrement', () => {
  const b = boite(),
    d = {
      pret: true,
      calme: true,
      age: 2,
      sets: { cha: 0, gar: 1, vil: 1 },
      extra: { D: 2 },
      occ: [{ id: 'x', k: 'E', q: 3 }],
      trains: [],
      piste: ['t1', 't2'],
      persos: [{ id: 'm1', nom: 'Le mien', ton: 'rose', m: [{ t: 'L', s: -1, b: [{ t: 'A', s: 1 }] }] }],
      brouillon: [{ t: 'D', s: 1 }],
    };
  assert.equal(enregistrer(d, b), true);
  assert.deepEqual(charger(b), d);
});
test('une mémoire vide, abîmée ou refusée ne bloque pas l’application', () => {
  assert.deepEqual(charger(boite()), DEFAUT);
  assert.deepEqual(charger(boite('{oups')), DEFAUT);
  assert.deepEqual(charger(boite('{"occ":[{"k":"ZZ","q":1}],"extra":3}')), DEFAUT);
  assert.deepEqual(charger(undefined), DEFAUT);
  const pleine = {
    setItem() {
      throw new Error('quota');
    },
  };
  assert.equal(enregistrer(DEFAUT, pleine), false);
});
test('une première visite commence avec un bac vide, un bac déjà enregistré ne repasse pas par l’accueil', () => {
  assert.deepEqual([charger(boite()).pret, charger(boite()).sets, charger(boite()).trains], [false, {}, []]);
  const ancien = charger(boite('{"v":2,"sets":{"cha":1},"trains":[],"piste":[]}'));
  assert.deepEqual([ancien.pret, ancien.sets], [true, { cha: 1 }]);
});
test('l’accueil ajoute les trains vendus avec les coffrets, une seule fois', () => {
  const a = accueillir(DEFAUT, { cha: 1, gar: 0 }, 3);
  assert.deepEqual([a.pret, a.trains.map((t) => t.id), a.piste], [true, ['t3', 't5'], ['t3', 't5']]);
  assert.deepEqual(accueillir(a, { cha: 1 }, 3).trains, a.trains);
  for (const t of TRAINS.filter((t) => t.set))
    assert.ok(
      SETS.some((s) => s.id === t.set),
      t.id,
    );
});
test('le coffret Ville suffit pour La Grande Ville', () => {
  const p = coffret('vil');
  for (const [k, n] of Object.entries(circuit('ville').need)) if (!ACC.includes(k)) assert.ok(p[k] >= n, k);
});
test('les coffrets ne contiennent que des pièces connues et mesurables', () => {
  for (const s of SETS) for (const k of Object.keys(s.p)) assert.ok(NAMES[k], k);
  for (const k of Object.keys(NAMES).filter((k) => !SPECIALES[k]))
    assert.match(mesure(k), ACC.includes(k) ? /^Accessoire/ : /^\d+(,\d)? cm/, k);
  assert.equal(new Set(TRAINS.map((t) => t.id)).size, TRAINS.length);
});
test('chaque extension a un identifiant unique, une marque, un genre et des pièces connues', () => {
  assert.equal(new Set(PRODUITS.map((t) => t.id)).size, PRODUITS.length);
  for (const t of PRODUITS) {
    assert.ok(GENRES[t.c], t.n);
    assert.ok(['BRIO', 'LILLABO', 'LUPILU', 'Autre'].includes(t.b), t.n);
    assert.ok(Object.keys(t.p).length, t.n);
    for (const [k, q] of Object.entries(t.p)) assert.ok(NAMES[k] && q > 0, `${t.n} : ${k}`);
  }
});
test('chaque pièce particulière a un dessin et une taille', () => {
  for (const k of Object.keys(SPECIALES)) {
    // L et M désignent les aiguillages des circuits.
    assert.doesNotMatch(k, /^[LM]/);
    const i = icon(k);
    assert.ok(i.d.length > 10 || i.pa.length > 10, k);
    assert.doesNotMatch(i.d + i.vb + mesure(k), /NaN|undefined/, k);
  }
});
test('les aiguillages mécaniques BRIO 33344 servent dans les circuits', () => {
  const { p } = sur(PRODUITS.find((t) => t.ref === '33344'));
  assert.ok(CIRCUITS.some((c) => c.need.L <= p.L && c.need.M <= p.M));
});
test('la place à prévoir contient le circuit', () => {
  const droit = {
    t: 'D',
    lines: [
      [
        [0, 0, 0],
        [216, 0, 0],
      ],
    ],
  };
  assert.deepEqual(espace([droit]), { l: 25, p: 5, jeu: [125, 105] });
  for (const c of CIRCUITS) {
    assert.ok(c.espace.l >= c.espace.p && c.espace.l <= (c.grand ? 240 : 150), c.flat);
    // La surface ne peut pas être plus petite que la diagonale du tracé ne l'exige.
    assert.ok(Math.hypot(c.espace.l, c.espace.p) * 10 >= c.rad, c.flat);
  }
});

test('une collection de l’ancienne version reçoit les nouveaux modèles', () => {
  const m = charger(
    boite(
      '{"trains":[{"id":"t1","c1":"#4CCB83","f":"tram"},{"id":"a","c1":"#fff","f":"tram"}],"piste":"t1"}',
    ),
  );
  assert.deepEqual(
    m.trains.map((t) => [t.id, t.f]),
    [
      ['t1', 'tramway'],
      ['a', 'navette'],
      ['t5', 'camion'],
    ],
  );
  assert.deepEqual(m.piste, DEFAUT.piste);
});
