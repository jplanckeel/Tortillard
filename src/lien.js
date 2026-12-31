import { CIRCUITS } from '../shared/data.js';

// Une page publique ouvre l'application sur son circuit avec /?circuit=identifiant.
export function circuitDemande(recherche = globalThis.location?.search) {
  const id = new URLSearchParams(recherche).get('circuit'),
    i = CIRCUITS.findIndex((c) => c.id === id);
  return i < 0 ? {} : { i, screen: 'detail' };
}
