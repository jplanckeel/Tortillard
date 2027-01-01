// Langue de l'application. Le texte français sert de clé : une traduction absente laisse le français.
export type Dictionnaire = Record<string, string>;
// Chaque langue a son fichier dans src/langues/ et sa ligne ici.
export const LANGUES: Record<string, string> = { fr: 'Français', en: 'English' };

let code = 'fr',
  mots: Dictionnaire = {};
// À appeler avant d'importer les données et les écrans : beaucoup de textes sont lus à l'import.
export function parler(langue: string, dictionnaire: Dictionnaire = {}) {
  code = langue;
  mots = dictionnaire;
}
export const langue = () => code;

// trad`Il manque ${n} rails` cherche « Il manque {0} rails » ; trad(nom) cherche un texte de shared/.
export function trad(s: string | TemplateStringsArray, ...v: unknown[]): string {
  const cle = typeof s === 'string' ? s : s.reduce((a, q, i) => `${a}{${i - 1}}${q}`),
    texte = Object.hasOwn(mots, cle) ? mots[cle] : cle;
  return v.length ? texte.replace(/\{(\d+)\}/g, (_, i) => String(v[i])) : texte;
}
// « 0 rail » en français, « 0 rails » dans les autres langues.
export const pluriel = (n: number) => (code === 'fr' ? n > 1 : n !== 1);
// Nom de pièce au milieu d'une phrase : l'allemand garde ses majuscules.
export const minuscule = (nom: string) => (code === 'de' ? nom : nom.toLowerCase());
// 15,5 ou 15.5
export const nombre = (x: number, decimales = 1) =>
  code === 'en' ? x.toFixed(decimales) : x.toFixed(decimales).replace('.', ',');

// Première langue de l'appareil que l'application connaît. Ailleurs qu'en francophonie, l'anglais.
export const deviner = (voulues: readonly string[]) =>
  voulues.map((l) => l.slice(0, 2).toLowerCase()).find((l) => Object.hasOwn(LANGUES, l)) || 'en';
