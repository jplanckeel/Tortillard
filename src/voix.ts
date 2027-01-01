// Lecture à voix haute par la voix de synthèse de l'appareil.
// Certains navigateurs proposent aussi des voix en ligne, qui envoient le texte à un autre site : on ne les prend jamais.
import { langue } from '../shared/langue.ts';

type Voix = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'name'>;

// Voix fantaisie d'Apple, difficiles à comprendre pour un enfant.
const DROLES = /^(eddy|flo|grandma|grandpa|jacques|reed|rocko|sandy|shelley)\b/i,
  BELLES = /premium|enhanced|améliorée|natural|siri/i;
const note = (v: Voix) =>
  (/^(fr[-_]fr|en[-_](gb|us))/i.test(v.lang) ? 4 : 0) +
  (BELLES.test(v.name) ? 2 : 0) -
  (DROLES.test(v.name) ? 8 : 0);
export const choisirVoix = <V extends Voix>(l: V[]): V | undefined =>
  l
    .filter((v) => v.localService && v.lang.slice(0, 2).toLowerCase() === langue())
    .reduce<V | undefined>((a, v) => (a && note(a) >= note(v) ? a : v), undefined);

const synthese = () => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis);
export const peutLire = () => !!choisirVoix(synthese()?.getVoices() || []);

// La liste des voix arrive souvent après la page. Renvoie de quoi arrêter d'écouter.
export function ecouterVoix(changer: () => void) {
  const s = synthese();
  // Les vieux Safari n'ont pas addEventListener ici.
  if (!s?.addEventListener) return () => {};
  s.addEventListener('voiceschanged', changer);
  return () => s.removeEventListener('voiceschanged', changer);
}

// Gardée ici : sans référence, Chrome peut l'oublier avant la fin et ne jamais la signaler.
let enCours: SpeechSynthesisUtterance | null = null;
export function taire() {
  if (!enCours) return;
  enCours = null;
  synthese()?.cancel();
}
// Lit le texte une fois. Renvoie false si l'appareil n'a pas de voix dans la langue de l'application.
export function lire(texte: string, debit: number, fini: () => void) {
  taire();
  const s = synthese(),
    voix = s && choisirVoix(s.getVoices());
  if (!s || !voix) return false;
  const u = new SpeechSynthesisUtterance(texte.replace(/«\s*|\s*»/g, ''));
  u.voice = voix;
  u.lang = voix.lang.replace('_', '-');
  u.rate = debit;
  u.onend = u.onerror = () => {
    // Une lecture remplacée par une autre se termine aussi : elle ne compte plus.
    if (enCours !== u) return;
    enCours = null;
    fini();
  };
  enCours = u;
  s.speak(u);
  return true;
}
