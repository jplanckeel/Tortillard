// Le bac et la collection restent sur l'appareil, dans le stockage du navigateur.
import { NAMES, TRAINS } from '../shared/data.js';

const CLE = 'tortillard.v1';
export const DEFAUT = { sets: { cha: 1, gar: 1, vil: 1 }, extra: {}, occ: [], trains: TRAINS, piste: null };

export function charger(boite = globalThis.localStorage) {
  try {
    const d = JSON.parse(boite.getItem(CLE)) || {};
    const objet = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    return {
      sets: { ...DEFAUT.sets, ...objet(d.sets) },
      extra: objet(d.extra),
      occ: Array.isArray(d.occ) ? d.occ.filter((o) => o && NAMES[o.k] && o.q > 0) : [],
      trains: Array.isArray(d.trains) ? d.trains.filter((t) => t && t.id && t.c1) : DEFAUT.trains,
      piste: d.piste || null,
    };
  } catch {
    return { ...DEFAUT };
  }
}
// Renvoie false si l'appareil refuse d'enregistrer (mémoire pleine, navigation privée).
export function enregistrer({ sets, extra, occ, trains, piste }, boite = globalThis.localStorage) {
  try {
    boite.setItem(CLE, JSON.stringify({ sets, extra, occ, trains, piste }));
    return true;
  } catch {
    return false;
  }
}
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
