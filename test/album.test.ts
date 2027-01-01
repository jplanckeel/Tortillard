// L'album : dates, tri, relecture et enregistrement, avec une fausse base du navigateur.
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateLongue,
  empreinte,
  jour,
  lireAlbum,
  nouveau,
  ranger,
  relire,
  retirer,
  trier,
  type Souvenir,
} from '../src/album.ts';
import { circuit } from './aide.ts';

const c = empreinte(circuit('huit')),
  s = (id: string, date: string, o: Partial<Souvenir> = {}): Souvenir => ({ id, date, enfants: '', c, ...o });

// Juste ce que src/album.ts demande à IndexedDB. `plein` : l'appareil refuse d'écrire.
function fausseBase({ plein = false } = {}) {
  const table = new Map<string, Souvenir>();
  let creee = false;
  const transaction = (_: string, mode: string) => {
    const t: Record<string, unknown> = { error: null },
      demande = (f: () => unknown) => {
        const r: Record<string, unknown> = { error: null };
        queueMicrotask(() => {
          if (plein && mode === 'readwrite') {
            t.error = new Error('QuotaExceededError');
            return (t.onabort as () => void)();
          }
          r.result = f();
          (t.oncomplete as () => void)();
        });
        return r;
      };
    t.objectStore = () => ({
      getAll: () => demande(() => [...table.values()]),
      put: (v: Souvenir) => demande(() => table.set(v.id, v)),
      delete: (id: string) => demande(() => table.delete(id)),
    });
    return t;
  };
  const base = { transaction, close() {}, createObjectStore: () => (creee = true) };
  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    value: {
      open: () => {
        const r: Record<string, unknown> = { result: base };
        queueMicrotask(() => {
          if (!creee) (r.onupgradeneeded as () => void)();
          (r.onsuccess as () => void)();
        });
        return r;
      },
    },
  });
}
afterEach(() => Reflect.deleteProperty(globalThis, 'indexedDB'));

test('le jour est celui de l’appareil, et la date se lit en français', () => {
  assert.equal(jour(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
  assert.equal(jour(new Date(2027, 10, 30, 23, 55)), '2027-11-30');
  assert.equal(dateLongue('2027-01-01'), '1er janvier 2027');
  assert.equal(dateLongue('2027-08-21'), '21 août 2027');
});
test('le plus récent vient en premier, et le dernier ajouté le même jour', () => {
  const l = trier([s('a', '2026-12-30'), s('b', '2027-01-01'), s('c', '2027-01-01')]);
  assert.deepEqual(
    l.map((x) => x.id),
    ['c', 'b', 'a'],
  );
});
test('un souvenir abîmé est écarté sans perdre les autres', () => {
  const photo = new Blob(['x']),
    l = relire([
      null,
      {},
      s('sans-date', ''),
      { ...s('sans-circuit', '2027-01-01'), c: undefined },
      s('bon', '2027-01-01', { photo }),
      { ...s('photo-perdue', '2026-01-01'), photo: 'abc', enfants: 3 },
    ]);
  assert.deepEqual(
    l.map((x) => x.id),
    ['bon', 'photo-perdue'],
  );
  assert.equal(l[0].photo, photo);
  assert.deepEqual([l[1].photo, l[1].enfants], [undefined, '']);
});
test('un nouveau souvenir reprend les enfants du dernier et décrit le circuit', () => {
  const n = nouveau(circuit('huit'), [s('a', '2026-12-30', { enfants: 'Léa' })]);
  assert.deepEqual([n.enfants, n.date, n.c.nom], ['Léa', jour(), circuit('huit').flat]);
  assert.ok(n.c.d && n.c.vb && n.c.rails === circuit('huit').pieces.length);
});
test('un souvenir se garde, se remplace et se supprime', async () => {
  fausseBase();
  assert.deepEqual(await lireAlbum(), []);
  await ranger(s('a', '2026-12-30'));
  await ranger(s('b', '2027-01-01'));
  await ranger(s('a', '2026-12-30', { enfants: 'Tom' }));
  assert.deepEqual(
    (await lireAlbum()).map((x) => [x.id, x.enfants]),
    [
      ['b', ''],
      ['a', 'Tom'],
    ],
  );
  await retirer('b');
  assert.equal((await lireAlbum()).length, 1);
});
test('un appareil plein ou sans base le dit', async () => {
  fausseBase({ plein: true });
  await assert.rejects(ranger(s('a', '2027-01-01')), /Quota/);
  Reflect.deleteProperty(globalThis, 'indexedDB');
  await assert.rejects(lireAlbum());
});
