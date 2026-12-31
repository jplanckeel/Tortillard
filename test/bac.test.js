import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, CIRCUITS, NAMES, SETS, TRAINS, mesure } from '../shared/data.js';
import { espace } from '../shared/geometry.js';
import { DEFAUT, charger, enregistrer } from '../src/memoire.js';

const boite = (v = null) => ({
  v,
  getItem() {
    return this.v;
  },
  setItem(_, x) {
    this.v = x;
  },
});

test('le bac, les pièces d’occasion et les trains sont retrouvés après enregistrement', () => {
  const b = boite(),
    d = {
      sets: { cha: 0, gar: 1, vil: 1 },
      extra: { D: 2 },
      occ: [{ id: 'x', k: 'E', q: 3 }],
      trains: [],
      piste: ['t1', 't2'],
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
test('le coffret Ville suffit pour La Grande Ville', () => {
  const p = SETS.find((s) => s.id === 'vil').p;
  for (const [k, n] of Object.entries(CIRCUITS.find((c) => c.id === 'ville').need))
    if (!ACC.includes(k)) assert.ok(p[k] >= n, k);
});
test('les coffrets ne contiennent que des pièces connues et mesurables', () => {
  for (const s of SETS) for (const k of Object.keys(s.p)) assert.ok(NAMES[k], k);
  for (const k of Object.keys(NAMES))
    assert.match(mesure(k), ACC.includes(k) ? /^Accessoire/ : /^\d+(,\d)? cm/, k);
  assert.equal(new Set(TRAINS.map((t) => t.id)).size, TRAINS.length);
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
