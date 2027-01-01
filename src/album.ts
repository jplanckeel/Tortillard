// L'album des circuits montés. Les photos sont trop lourdes pour localStorage : elles vont dans IndexedDB, sur l'appareil.
import { langue } from '../shared/langue.ts';
import type { Circuit } from '../shared/types.ts';
import { nouvelId } from './memoire.ts';

// Ce que l'album garde du circuit : il s'affiche encore si la famille supprime ce circuit.
export interface Empreinte {
  id: string;
  nom: string;
  rails: number;
  bg: string;
  fg: string;
  d: string;
  vb: string;
}
export interface Souvenir {
  id: string;
  date: string; // AAAA-MM-JJ
  enfants: string;
  c: Empreinte;
  photo?: Blob;
}
export const empreinte = (c: Circuit): Empreinte => ({
  id: c.id,
  nom: c.flat,
  rails: c.pieces.length,
  bg: c.bg,
  fg: c.fg,
  d: c.d,
  vb: c.vb,
});

// Le jour de l'appareil, et non celui de Londres que donnerait toISOString().
export const jour = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
export function dateLongue(date: string) {
  const [a, m, j] = date.split('-').map(Number);
  return new Date(a, m - 1, j)
    .toLocaleDateString(langue() === 'fr' ? 'fr-FR' : langue() === 'en' ? 'en-GB' : langue(), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .replace(/^1 /, langue() === 'fr' ? '1er ' : '1 ');
}
export const nouveau = (c: Circuit, album: Souvenir[]): Souvenir => ({
  id: nouvelId(),
  date: jour(),
  // Souvent les mêmes enfants que la dernière fois.
  enfants: album[0]?.enfants || '',
  c: empreinte(c),
});

// Du plus récent au plus ancien ; le même jour, le dernier ajouté d'abord.
export const trier = (l: Souvenir[]) =>
  [...l].sort((a, b) => (a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1));
// Écarte ce qui est abîmé, pour que le reste de l'album s'affiche.
export const relire = (l: unknown[]): Souvenir[] =>
  trier(
    (l as (Partial<Souvenir> | null)[]).flatMap((s) =>
      s && typeof s.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.date || '') && s.c?.nom && s.c.d && s.c.vb
        ? [
            {
              id: s.id,
              date: s.date!,
              enfants: typeof s.enfants === 'string' ? s.enfants : '',
              c: s.c,
              ...(s.photo instanceof Blob && s.photo.size > 0 && { photo: s.photo }),
            },
          ]
        : [],
    ),
  );

const BASE = 'tortillard.album',
  TABLE = 'souvenirs';
const ouvrir = () =>
  new Promise<IDBDatabase>((ok, non) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => non(r.error);
  });
// Attend la fin de la transaction : c'est là que l'appareil dit s'il reste de la place.
async function faire<T>(mode: IDBTransactionMode, f: (t: IDBObjectStore) => IDBRequest<T>) {
  const base = await ouvrir();
  try {
    return await new Promise<T>((ok, non) => {
      const t = base.transaction(TABLE, mode),
        r = f(t.objectStore(TABLE));
      t.oncomplete = () => ok(r.result);
      t.onabort = t.onerror = () => non(t.error || r.error);
    });
  } finally {
    base.close();
  }
}
// Ces trois fonctions échouent si l'appareil refuse : navigation privée, mémoire pleine.
export const lireAlbum = async () => relire(await faire('readonly', (t) => t.getAll()));
export const ranger = (s: Souvenir) => faire('readwrite', (t) => t.put(s));
export const retirer = (id: string) => faire('readwrite', (t) => t.delete(id));

// Une seule adresse par photo, tant que la page est ouverte.
const adresses = new WeakMap<Blob, string>();
export function adressePhoto(b: Blob) {
  let a = adresses.get(b);
  if (!a) adresses.set(b, (a = URL.createObjectURL(b)));
  return a;
}
export function oublierPhoto(b?: Blob) {
  const a = b && adresses.get(b);
  if (!a) return;
  URL.revokeObjectURL(a);
  adresses.delete(b);
}
