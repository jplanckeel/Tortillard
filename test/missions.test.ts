import { afterEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, MISSIONS_PERSO } from '../shared/data.ts';
import { charger } from '../src/memoire.ts';
import { choisirVoix, ecouterVoix, lire, peutLire, taire } from '../src/voix.ts';

test('chaque mission a un titre et trois étapes assez courtes pour être écoutées', () => {
  for (const [id, l] of Object.entries({ ...MISSIONS, perso: MISSIONS_PERSO })) {
    assert.equal(l.length, 3, id);
    for (const m of l) {
      assert.equal(m.length, 4, `${id} : ${m[0]}`);
      for (const t of m) assert.ok(t && t.length <= 110 && !t.includes("'"), `${id} : ${t}`);
      for (const t of m.slice(1)) assert.match(t, /[.!?»]$/, `${id} : ${t}`);
    }
  }
});
test('l’âge choisi est gardé, sauf valeur abîmée', () => {
  const lu = (age: unknown) => charger({ getItem: () => JSON.stringify({ v: 2, age }) }).age;
  assert.deepEqual([0, 2, 7, 'x', null, undefined].map(lu), [0, 2, 1, 1, 1, 1]);
});

const voix = (name: string, lang: string, localService = true) =>
  ({ name, lang, localService }) as SpeechSynthesisVoice;
test('la voix est française et installée sur l’appareil, jamais en ligne', () => {
  const nom = (...l: SpeechSynthesisVoice[]) => choisirVoix(l)?.name;
  assert.equal(nom(voix('Google français', 'fr-FR', false), voix('Samantha', 'en-US')), undefined);
  assert.equal(nom(voix('Google français', 'fr-FR', false), voix('Hortense', 'fr-FR')), 'Hortense');
  assert.equal(nom(voix('Amélie', 'fr-CA'), voix('Thomas', 'fr-FR')), 'Thomas');
  assert.equal(nom(voix('Grandpa', 'fr-FR'), voix('Amélie', 'fr-CA')), 'Amélie');
  assert.equal(nom(voix('Thomas', 'fr-FR'), voix('Audrey (Premium)', 'fr-FR')), 'Audrey (Premium)');
  assert.equal(nom(voix('Android', 'fr_FR')), 'Android');
});

type Phrase = { text: string; lang: string; onend: () => void };
function appareil(l: SpeechSynthesisVoice[]) {
  const dites: Phrase[] = [],
    s = Object.assign(new EventTarget(), {
      getVoices: () => l,
      speak: (u: Phrase) => dites.push(u),
      cancel: mock.fn(),
    });
  Object.assign(globalThis, {
    speechSynthesis: s,
    SpeechSynthesisUtterance: class {
      text: string;
      constructor(t: string) {
        this.text = t;
      }
    },
  });
  return { s, dites };
}
afterEach(() => {
  taire();
  Reflect.deleteProperty(globalThis, 'speechSynthesis');
});
test('lire, interrompre, et ne signaler que la fin de la lecture en cours', () => {
  const { s, dites } = appareil([voix('Android', 'fr_FR')]),
    fini = mock.fn();
  assert.ok(lire('Dis « tout beau » !', 0.9, fini));
  assert.deepEqual([dites[0].text, dites[0].lang], ['Dis tout beau !', 'fr-FR']);
  lire('La suite', 0.9, fini);
  assert.equal(s.cancel.mock.callCount(), 1);
  dites[0].onend();
  assert.equal(fini.mock.callCount(), 0);
  dites[1].onend();
  assert.equal(fini.mock.callCount(), 1);
});
test('sans voix française, ou sans synthèse, pas de lecture', () => {
  assert.equal(peutLire(), false);
  assert.equal(
    lire('Bonjour', 1, () => {}),
    false,
  );
  const l: SpeechSynthesisVoice[] = [],
    { s } = appareil(l),
    change = mock.fn(),
    fin = ecouterVoix(change);
  assert.equal(peutLire(), false);
  l.push(voix('Thomas', 'fr-FR'));
  s.dispatchEvent(new Event('voiceschanged'));
  assert.ok(change.mock.callCount() === 1 && peutLire());
  fin();
  s.dispatchEvent(new Event('voiceschanged'));
  assert.equal(change.mock.callCount(), 1);
});
