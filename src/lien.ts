// Liens vers un circuit. Ceux de l'application s'ouvrent avec /?circuit=identifiant.
// Ceux de la famille tiennent entiers dans l'adresse, après le # : /#nom=…&ton=…&rails=D.E.Ed
// Ce qui suit le # n'est jamais envoyé au serveur.
import { TONS } from '../shared/circuits.ts';
import { analyser, nettoyer, versCircuit } from '../shared/atelier.ts';
import { CIRCUITS } from '../shared/data.ts';
import type { Perso, Rail } from '../shared/types.ts';
import { trad } from '../shared/langue.ts';

// Ce que l'adresse demande à l'application, à fondre dans son état de départ.
export interface Demande {
  screen?: 'home' | 'detail';
  casse?: boolean;
  lien?: string;
  recu?: Perso;
}

const MAX = 300; // rails lus dans un lien
export const RECU = 'recu'; // identifiant du circuit reçu tant qu'il n'est pas gardé

// Rails séparés par des points, « d » pour ceux qui tournent à droite. La voie d'un aiguillage suit, après des virgules.
// Un bâtiment suit son rail après une étoile, avec « d » s'il est à droite de la voie : D*ROd.
const mot = (p: Rail): string =>
  p.t + (p.s === -1 ? 'd' : '') + (p.a ? '*' + mot({ t: p.a[0], s: p.a[1] }) : '');
const lu = (x: string): Rail => (x.endsWith('d') ? { t: x.slice(0, -1), s: -1 } : { t: x, s: 1 });
const rail = (x: string): Rail => {
  const [r, a] = x.split('*').map(lu);
  return a ? { ...r, a: [a.t, a.s] } : r;
};
export const ecrire = (m: Rail[]) => m.map((p) => [p, ...(p.b || [])].map(mot).join()).join('.');
const lireRails = (recu: string) => {
  // La station essence (SE) n'existe plus : les liens déjà envoyés s'ouvrent sans elle.
  const texte = recu.replace(/\*SEd?(?=[.,]|$)/g, '');
  const l = texte.split('.').map((x) => x.split(','));
  if (l.flat().length > MAX) return null;
  const m = nettoyer(l.map(([a, ...b]) => ({ ...rail(a), b: b.map(rail) })));
  // Un rail inconnu ou mal écrit est retiré par nettoyer() : le lien est alors abîmé.
  return ecrire(m) === texte ? m : null;
};

export const estPartage = (ancre?: string) => new URLSearchParams(ancre?.replace(/^#/, '')).has('rails');

// Circuit contenu dans un lien, ou null si le lien est abîmé ou si le circuit ne se monte pas.
export function lirePartage(ancre: string): Perso | null {
  const q = new URLSearchParams(ancre.replace(/^#/, '')),
    m = lireRails(q.get('rails') || ''),
    ton = q.get('ton') ?? '';
  if (!m || !analyser(m).bon) return null;
  const p: Perso = {
    id: RECU,
    nom: (q.get('nom') || '').replace(/\s+/g, ' ').trim().slice(0, 40) || trad`Circuit reçu`,
    ton: Object.hasOwn(TONS, ton) ? ton : 'jaune',
    m,
    ...(q.has('inv') && { inv: true }),
  };
  return versCircuit(p) ? p : null;
}

// Adresse à envoyer. `p` est un circuit de la famille ; sans lui, `id` est celui d'un circuit de l'application.
export function adresse(id: string, p?: Perso | null, origine = globalThis.location?.origin) {
  if (!p) return `${origine}/?circuit=${id}`;
  const q = new URLSearchParams({ nom: p.nom, ton: p.ton, ...(p.inv && { inv: '1' }) });
  return `${origine}/#${q}&rails=${ecrire(p.m)}`;
}

// Ce que l'adresse demande d'ouvrir : `lien` est le circuit à montrer, `recu` un circuit pas encore gardé.
export function circuitDemande(
  persos: Perso[] = [],
  { search, hash }: { search?: string; hash?: string } = globalThis.location || {},
): Demande {
  if (hash && estPartage(hash)) {
    const recu = lirePartage(hash);
    if (!recu) return { screen: 'home', casse: true };
    const deja = persos.find((p) => p.nom === recu.nom && ecrire(p.m) === ecrire(recu.m));
    return deja ? { screen: 'detail', lien: deja.id } : { screen: 'detail', lien: RECU, recu };
  }
  const id = new URLSearchParams(search).get('circuit');
  return id && CIRCUITS.some((c) => c.id === id) ? { screen: 'detail', lien: id } : {};
}
