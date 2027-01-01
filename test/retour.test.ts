import { test } from 'node:test';
import assert from 'node:assert/strict';
import { niveau, reculer } from '../src/retour.ts';
import type { Niveau } from '../src/retour.ts';

const suite = (s: Niveau & { fol?: number }) => {
  const o: string[] = [];
  while (niveau(s)) {
    const n = { ...s, ...reculer(s) };
    assert.equal(niveau(n), niveau(s) - 1);
    s = n;
    o.push(s.screen);
  }
  return o;
};
test('Retour remonte écran par écran jusqu’à l’accueil', () => {
  assert.deepEqual(suite({ screen: 'build' }), ['detail', 'home']);
  assert.deepEqual(suite({ screen: 'play', fol: 1 }), ['detail', 'home']);
  // De la cabine, on descend d'abord du train.
  assert.deepEqual(suite({ screen: 'play', cabine: true }), ['play', 'detail', 'home']);
  assert.deepEqual(suite({ screen: 'trains' }), ['home']);
  assert.deepEqual(suite({ screen: 'home' }), []);
  assert.deepEqual(suite({ screen: 'splash' }), []);
});
test('Retour ferme les fenêtres avant de changer d’écran', () => {
  assert.deepEqual(reculer({ screen: 'detail', print: { depart: 'huit' } }), { print: null });
  assert.deepEqual(reculer({ screen: 'home', galerie: true }), { galerie: false });
  assert.deepEqual(reculer({ screen: 'home', invente: true }), { invente: false });
  assert.deepEqual(reculer({ screen: 'detail', atelier: { m: [] } }), { atelier: null });
});
