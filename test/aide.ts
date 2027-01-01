// Aides communes aux tests.
import assert from 'node:assert/strict';
import { CIRCUITS, SETS, TRAINS } from '../shared/data.ts';
import '../shared/geometry.ts';
import type { Circuit, Quantites, Train } from '../shared/types.ts';
import { longueur, rame } from '../src/modeles.ts';
import { Scene } from '../src/scene.ts';
import { position } from '../src/trafic.ts';
import type { Parcours, Roulant } from '../src/trafic.ts';

// Valeur qui doit exister : le test s'arrête ici sinon.
export function sur<T>(v: T, nom = 'valeur'): NonNullable<T> {
  assert.ok(v != null, `${nom} absente`);
  return v;
}
export const circuit = (id: string): Circuit =>
  sur(
    CIRCUITS.find((c) => c.id === id),
    id,
  );
// Pièces de plusieurs coffrets réunis.
export const coffret = (...ids: string[]): Quantites =>
  ids.reduce((o: Quantites, id) => {
    const s = sur(
      SETS.find((q) => q.id === id),
      id,
    );
    for (const [k, n] of Object.entries(s.p)) o[k] = (o[k] || 0) + n;
    return o;
  }, {});

// Train prêt à rouler, avec ses voitures.
export const train = (t: Train) => {
  const voitures = rame(t);
  return { ...t, voitures, long: longueur(voitures) };
};
type Convoye = ReturnType<typeof train> & Roulant;
// Plus petite distance entre deux trains, mesurée sur toutes leurs voitures.
export const ecart = (c: Parcours, a: Convoye, b: Convoye) => {
  let m = 1e9;
  for (const u of a.voitures)
    for (const v of b.voitures)
      for (const x of [-0.4, 0, 0.4])
        for (const y of [-0.4, 0, 0.4]) {
          const p = position(c, a.d - u.o + x * u.l),
            q = position(c, b.d - v.o + y * v.l);
          if (Math.abs(p[2] - q[2]) < 45) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1]));
        }
  return m;
};

// Faux canvas : compte les dessins et refuse toute coordonnée qui n'est pas un nombre.
function toile() {
  const compte: Record<string, number> = {};
  const noter = (nom: string, args: unknown[]) => {
    compte[nom] = (compte[nom] || 0) + 1;
    for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${nom}(${args})`);
    if (/Gradient$/.test(nom)) return { addColorStop() {} };
  };
  const x = new Proxy({} as Record<string, unknown>, {
    get: (o, k: string) => (k in o ? o[k] : (...args: unknown[]) => noter(k, args)),
    set: (o, k: string, v: unknown) => {
      if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} = ${v}`);
      if (typeof v === 'string') assert.doesNotMatch(v, /NaN|undefined/, k);
      o[k] = v;
      return true;
    },
  });
  return { compte, canvas: { getContext: () => x } as unknown as HTMLCanvasElement };
}
// Scène prête à dessiner. `calme` : l'appareil demande moins de mouvement.
export function scene(calme = true) {
  globalThis.matchMedia = () => ({ matches: calme }) as MediaQueryList;
  const { compte, canvas } = toile(),
    sc = new Scene(canvas);
  sc.dpr = 1;
  sc.garage = TRAINS.slice(0, 3);
  return { sc, compte };
}
