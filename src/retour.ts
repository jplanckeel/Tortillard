import type { Etat } from './App.tsx';
import { estPartage } from './lien.ts';

type Fenetre =
  | 'souvenir'
  | 'fiche'
  | 'aideInst'
  | 'partage'
  | 'casse'
  | 'print'
  | 'accueil'
  | 'invente'
  | 'galerie'
  | 'atelier'
  | 'cabine';
// Seule la présence d'une fenêtre compte ici, pas ce qu'elle contient.
export type Niveau = Pick<Etat, 'screen'> & { [K in Fenetre]?: unknown };
type Entree = { visite: string; p: number } | null;

// Bouton Retour du téléphone ou du navigateur : une entrée d'historique par niveau ouvert.
const ECRANS: Partial<Record<Etat['screen'], number>> = {
  detail: 1,
  bac: 1,
  trains: 1,
  album: 1,
  build: 2,
  play: 2,
};
const FENETRES: Fenetre[] = [
  'souvenir',
  'fiche',
  'aideInst',
  'partage',
  'casse',
  'print',
  'accueil',
  'invente',
  'galerie',
  'atelier',
  'cabine',
];

// Nombre de retours possibles avant de quitter l'application.
export const niveau = (s: Niveau) => (ECRANS[s.screen] || 0) + FENETRES.filter((k) => s[k]).length;

// Ce qui change quand on recule d'un niveau : la fenêtre du dessus se ferme, sinon l'écran précédent revient.
export function reculer(s: Niveau): Partial<Etat> {
  const f = FENETRES.find((k) => s[k]);
  if (f) return { [f]: f === 'galerie' || f === 'invente' || f === 'cabine' ? false : null };
  if (s.screen === 'build' || s.screen === 'play') return { screen: 'detail', fol: 0 };
  return ECRANS[s.screen] ? { screen: 'home', view: '3d', fol: 0 } : {};
}

export class Historique {
  lire: () => Etat;
  changer: (o: Partial<Etat>) => void;
  visite: string;
  place: number;
  base: number;
  ecoute: (e: PopStateEvent) => void;
  // `lire` donne l'état actuel, `changer` applique ce que renvoie reculer().
  constructor(lire: () => Etat, changer: (o: Partial<Etat>) => void) {
    this.lire = lire;
    this.changer = changer;
    this.visite = Math.random().toString(36).slice(2);
    this.place = 0; // entrées ajoutées au-dessus de la page d'arrivée
    this.base = niveau(lire()); // une adresse /?circuit= ouvre directement une fiche
    history.replaceState(this.entree(0), '');
    this.ecoute = (e) => this.retour(e.state);
    addEventListener('popstate', this.ecoute);
  }
  entree(p: number): Entree {
    return { visite: this.visite, p };
  }
  // À appeler après chaque changement d'état.
  suivre() {
    const n = niveau(this.lire());
    this.base = Math.min(this.base, n);
    const but = n - this.base;
    if (but < this.place) history.go(but - this.place);
    for (let p = this.place + 1; p <= but; p++) history.pushState(this.entree(p), '');
    this.place = but;
  }
  retour(etat: Entree) {
    // Lien de partage collé dans l'onglet : App recharge la page pour l'ouvrir.
    if (!etat && estPartage(location.hash)) return;
    // Entrée laissée par une visite précédente, avant un rechargement : on la passe.
    if (etat?.visite !== this.visite) return void history.back();
    if (etat.p === this.place) return;
    // « Suivant » ne rouvre rien.
    if (etat.p > this.place) return void history.go(this.place - etat.p);
    // Une fenêtre ouverte par un écran (nouveau train, pièce d'occasion…) se ferme avant l'écran lui-même.
    const s = this.lire(),
      fenetre = !FENETRES.some((k) => k !== 'atelier' && s[k]) && document.querySelector('dialog[open]');
    if (fenetre) {
      history.go(this.place - etat.p);
      return void fenetre.dispatchEvent(new Event('cancel', { cancelable: true }));
    }
    let suite: Etat = s;
    while (niveau(suite) - this.base > etat.p) suite = { ...suite, ...reculer(suite) };
    this.place = etat.p;
    // Les coffrets cochés à l'accueil sont gardés : la fenêtre se ferme elle-même, comme avec sa croix.
    const accueil = s.accueil && document.querySelector('dialog[open]');
    if (accueil) return void accueil.dispatchEvent(new Event('cancel', { cancelable: true }));
    this.changer(suite);
  }
  fin() {
    removeEventListener('popstate', this.ecoute);
  }
}
