// Langue au démarrage : celle choisie dans l'application, sinon celle de l'appareil.
import { LANGUES, deviner, parler, trad, type Dictionnaire } from '../shared/langue.ts';

// Chargés à la demande, pour ne pas retarder l'ouverture en français. Le service worker les garde ensuite tous.
const DICTIONNAIRES: Record<string, () => Promise<{ default: Dictionnaire }>> = {
  en: () => import('./langues/en.ts'),
};
// BAC : la clé de memoire.ts, qui ne peut pas être importé ici car il lit déjà les données.
const CHOIX = 'tortillard.langue',
  BAC = 'tortillard.v1';
// Les moteurs de recherche se disent américains : ils doivent lire la page d'accueil en français, sa langue.
const ROBOT = /bot\b|crawl|spider|slurp|lighthouse/i;

type Boite = Pick<Storage, 'getItem'>;
export function choisir(boite: Boite | undefined, voulues: readonly string[], agent = '') {
  try {
    const garde = boite?.getItem(CHOIX);
    if (garde && Object.hasOwn(LANGUES, garde)) return garde;
    // Bac rempli avant les traductions : cette famille lit déjà l'application en français.
    if (boite?.getItem(BAC)) return 'fr';
  } catch {
    // Mémoire interdite : on suit l'appareil.
  }
  return ROBOT.test(agent) ? 'fr' : deviner(voulues);
}
export function retenir(langue: string) {
  try {
    localStorage.setItem(CHOIX, langue);
  } catch {
    // Mémoire interdite : le choix ne tient pas, l'application reste dans la langue de l'appareil.
  }
}
// À attendre avant d'importer App.tsx.
export async function preparerLangue() {
  let boite: Storage | undefined;
  try {
    boite = localStorage;
  } catch {
    // Mémoire interdite.
  }
  const code = choisir(boite, navigator.languages || [navigator.language], navigator.userAgent);
  if (code === 'fr') return;
  try {
    parler(code, (await DICTIONNAIRES[code]()).default);
  } catch {
    return; // Hors connexion avant la première copie : mieux vaut le français que rien.
  }
  retenir(code);
  document.documentElement.lang = code;
  document.title = trad`Tortillard : circuits de train en bois BRIO, LILLABO, LUPILU`;
}
