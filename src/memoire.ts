// Le bac et la collection restent sur l'appareil, dans le stockage du navigateur.
import { nettoyer } from '../shared/atelier.ts';
import { NAMES, TRAINS } from '../shared/data.ts';
import type { Occasion, Perso, Quantites, Rail, Train } from '../shared/types.ts';

// Ce qui est gardé sur l'appareil.
export interface Memoire {
  pret: boolean;
  calme: boolean; // animations en pause
  age: number; // missions affichées : 0 pour 2-3 ans, 1 pour 4-5 ans, 2 pour 6 ans et plus
  sets: Quantites;
  extra: Quantites;
  occ: Occasion[];
  trains: Train[];
  piste: string[];
  persos: Perso[];
  brouillon: Rail[];
}
// Contenu relu : d'une ancienne version, ou abîmé. Rien n'y est sûr.
type Relu = { [K in keyof Memoire]?: Memoire[K] | null } & { v?: number };
type Boite = Pick<Storage, 'getItem' | 'setItem'>;

const CLE = 'tortillard.v1';
export const DEFAUT: Memoire = {
  pret: false, // vrai dès que la famille a répondu à « Quels coffrets as-tu ? »
  calme: false,
  age: 1,
  sets: {},
  extra: {},
  occ: [],
  trains: [],
  piste: [],
  persos: [], // circuits construits ou inventés : { id, nom, ton, m, inv }
  brouillon: [], // construction en cours
};
const V = 2;

export function charger(boite: Pick<Boite, 'getItem'> | undefined = globalThis.localStorage): Memoire {
  try {
    const d: Relu = JSON.parse(boite!.getItem(CLE)!) || {};
    const objet = (o?: Quantites | null) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
    // Avant la version 2, les trains de départ étaient moins ressemblants et un seul roulait.
    if (Array.isArray(d.trains) && d.v !== V) {
      const neuf = (t: Train) => TRAINS.find((x) => x.id === t.id);
      d.trains = [
        ...d.trains.map((t) => neuf(t) || { ...t, f: t.f === 'tram' ? 'navette' : t.f }),
        ...TRAINS.filter((t) => t.id === 't5'),
      ];
    }
    return {
      // Un bac enregistré avant l'écran d'accueil est déjà rempli.
      pret: d.pret ?? !!d.sets,
      calme: d.calme === true,
      age: [0, 1, 2].includes(d.age!) ? d.age! : DEFAUT.age,
      sets: objet(d.sets),
      // Une pièce retirée de l'application, comme la station essence, est oubliée.
      extra: Object.fromEntries(Object.entries(objet(d.extra)).filter(([k]) => NAMES[k])),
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
export function enregistrer(etat: Memoire, boite: Pick<Boite, 'setItem'> = globalThis.localStorage) {
  const { pret, calme, age, sets, extra, occ, trains, piste, persos, brouillon } = etat;
  try {
    // L'âge d'office n'est pas écrit : un bac enregistré avant ce choix est réécrit à l'identique.
    const choisi = age === DEFAUT.age ? undefined : age;
    boite.setItem(
      CLE,
      JSON.stringify({
        v: V,
        pret,
        calme: calme || undefined,
        age: choisi,
        sets,
        extra,
        occ,
        trains,
        piste,
        persos,
        brouillon,
      }),
    );
    return true;
  } catch {
    return false;
  }
}
// Répond à la question de l'accueil : garde les coffrets et ajoute les trains vendus avec.
export function accueillir(
  { trains, piste }: Pick<Memoire, 'trains' | 'piste'>,
  sets: Quantites,
  max: number,
) {
  const neufs = TRAINS.filter((t) => sets[t.set!] > 0 && !trains.some((x) => x.id === t.id));
  return {
    pret: true,
    sets,
    trains: [...trains, ...neufs],
    piste: [...piste, ...neufs.map((t) => t.id)].slice(0, max),
  };
}
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
