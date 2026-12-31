// Le bac et la collection restent sur l'appareil, dans le stockage du navigateur.
import { nettoyer } from '../shared/atelier.js';
import { NAMES, TRAINS } from '../shared/data.js';

const CLE = 'tortillard.v1';
export const DEFAUT = {
  pret: false, // vrai dès que la famille a répondu à « Quels coffrets as-tu ? »
  sets: {},
  extra: {},
  occ: [],
  trains: [],
  piste: [],
  persos: [], // circuits construits ou inventés : { id, nom, ton, m, inv }
  brouillon: [], // construction en cours
};
const V = 2;

export function charger(boite = globalThis.localStorage) {
  try {
    const d = JSON.parse(boite.getItem(CLE)) || {};
    const objet = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    // Avant la version 2, les trains de départ étaient moins ressemblants et un seul roulait.
    if (Array.isArray(d.trains) && d.v !== V) {
      const neuf = (t) => TRAINS.find((x) => x.id === t.id);
      d.trains = [
        ...d.trains.map((t) => neuf(t) || { ...t, f: t.f === 'tram' ? 'navette' : t.f }),
        ...TRAINS.filter((t) => t.id === 't5'),
      ];
    }
    return {
      // Un bac enregistré avant l'écran d'accueil est déjà rempli.
      pret: d.pret ?? !!d.sets,
      sets: objet(d.sets),
      extra: objet(d.extra),
      occ: Array.isArray(d.occ) ? d.occ.filter((o) => o && NAMES[o.k] && o.q > 0) : [],
      trains: Array.isArray(d.trains) ? d.trains.filter((t) => t && t.id && t.c1) : DEFAUT.trains,
      piste: Array.isArray(d.piste) ? d.piste : DEFAUT.piste,
      persos: (Array.isArray(d.persos) ? d.persos : [])
        .filter((p) => p && typeof p.id === 'string' && typeof p.nom === 'string')
        .map((p) => ({ id: p.id, nom: p.nom, ton: p.ton, m: nettoyer(p.m), ...(p.inv && { inv: true }) })),
      brouillon: nettoyer(d.brouillon),
    };
  } catch {
    return { ...DEFAUT };
  }
}
// Renvoie false si l'appareil refuse d'enregistrer (mémoire pleine, navigation privée).
export function enregistrer(etat, boite = globalThis.localStorage) {
  const { pret, sets, extra, occ, trains, piste, persos, brouillon } = etat;
  try {
    boite.setItem(CLE, JSON.stringify({ v: V, pret, sets, extra, occ, trains, piste, persos, brouillon }));
    return true;
  } catch {
    return false;
  }
}
// Répond à la question de l'accueil : garde les coffrets et ajoute les trains vendus avec.
export function accueillir({ trains, piste }, sets, max) {
  const neufs = TRAINS.filter((t) => sets[t.set] > 0 && !trains.some((x) => x.id === t.id));
  return {
    pret: true,
    sets,
    trains: [...trains, ...neufs],
    piste: [...piste, ...neufs.map((t) => t.id)].slice(0, max),
  };
}
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
