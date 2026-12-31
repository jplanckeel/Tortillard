// Informations que seul l'éditeur connaît. Elles viennent de l'environnement, pas du dépôt, qui est public.
export const CHAMPS = {
  HEBERGEUR_NOM: 'nom de l’hébergeur',
  HEBERGEUR_ADRESSE: 'adresse de l’hébergeur',
  HEBERGEUR_TEL: 'téléphone de l’hébergeur',
  CONTACT: 'adresse e-mail de contact',
  JOURNAUX_JOURS: 'durée de conservation des journaux du serveur',
};

export function mentions(env = process.env) {
  const m = Object.fromEntries(Object.keys(CHAMPS).map((k) => [k, (env[k] || '').trim()]));
  if (m.CONTACT && !/^[^\s@:?]+@[^\s@:?]+\.[^\s@:?]+$/.test(m.CONTACT))
    throw new Error(`CONTACT doit être une adresse e-mail, reçu : ${m.CONTACT}`);
  if (m.JOURNAUX_JOURS && !/^\d+$/.test(m.JOURNAUX_JOURS))
    throw new Error(
      `JOURNAUX_JOURS doit être un nombre de jours, 0 sans journal, reçu : ${m.JOURNAUX_JOURS}`,
    );
  return m;
}
export const manquantes = (m) => Object.keys(CHAMPS).filter((k) => !m[k]);
