import { useState } from 'react';
import { ACC, MARQUES, NAMES, PRODUITS, mesure } from '../shared/data.ts';
import { GENRES } from '../shared/extensions.ts';
import { icon } from '../shared/geometry.ts';
import type { Code, Icone, Produit as Article, Quantites } from '../shared/types.ts';
import Feuille, { Choix, Compteur, Rail } from './Feuille.tsx';
import { minuscule, pluriel, trad } from '../shared/langue.ts';

// Pièce du bac, avec sa quantité et de quoi la changer.
export interface PieceDuBac extends Icone {
  k: Code;
  speciale: boolean;
  sert: boolean; // utilisée par au moins un circuit de l'application
  n: string;
  q: number;
  lm: string;
  lp: string;
  minus: () => void;
  plus: () => void;
}
interface Props {
  sets: Quantites;
  changer: (sets: Quantites) => void;
  pieces: PieceDuBac[];
}

const nommer = (k: Code, q: number) => `${q} ${minuscule(NAMES[k][+pluriel(q)])}`;
// Trois sortes de pièces au plus sont nommées. Au-delà, on donne le nombre de rails.
const contenu = (t: Article) => {
  const l = Object.entries(t.p),
    rails = l.reduce((a, [k, q]) => a + (ACC.includes(k) ? 0 : q), 0),
    tout = t.estime || l.length > 3 ? trad`${rails} rails` : l.map(([k, q]) => nommer(k, q)).join(', ');
  if (t.estime) return tout + (t.estime[0] === ',' ? '' : ' ') + trad(t.estime);
  return t.note ? `${tout}, ${trad(t.note)}` : tout;
};
const simple = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ');
const TEXTES = new Map(
  PRODUITS.map((t) => [
    t.id,
    simple(
      [t.b, t.ref, t.n, t.mots && trad(t.mots), ...Object.keys(t.p).map((k) => NAMES[k][0])]
        .filter(Boolean)
        .join(' '),
    ),
  ]),
);

const Produit = ({ t, q, set }: { t: Article; q: number; set: (q: number) => void }) => (
  <li className={q ? 'pris' : ''}>
    <Rail k={Object.keys(t.p)[0]} icone={icon(Object.keys(t.p)[0])} l={64} h={40} />
    <span>
      <strong>{t.n}</strong>
      <small>{[t.b !== 'Autre' && t.b, t.ref].filter(Boolean).join(' ')}</small>
      <small>{contenu(t)}</small>
    </span>
    {q ? (
      <Compteur q={q} set={set} min={0} nom={t.n} />
    ) : (
      <button className="rond" onClick={() => set(1)} aria-label={trad`Ajouter : ${t.n}`}>
        +
      </button>
    )}
  </li>
);

// `accueil` : première visite. On montre d'abord les coffrets, avec le nombre de circuits qu'ils permettent.
export function Catalogue({
  sets,
  changer,
  pieces,
  fermer,
  accueil,
}: Props & { fermer: () => void; accueil?: { rails: number; texte: string } }) {
  const [mot, setMot] = useState(''),
    [tout, setTout] = useState(!accueil),
    [b, setB] = useState(''),
    [c, setC] = useState(''),
    mots = simple(mot).split(/\s+/).filter(Boolean),
    trouve = (x: string) => mots.every((m) => x.includes(m)),
    liste = PRODUITS.filter(
      (t) =>
        (!b || t.b === b) &&
        (!c || t.c === c) &&
        (tout || mot || t.c === 'coffrets' || sets[t.id] > 0) &&
        trouve(TEXTES.get(t.id)!),
    ),
    seules =
      tout && !b && (!c || c === 'unite') ? pieces.filter((p) => trouve(simple(NAMES[p.k].join(' ')))) : [];
  return (
    <Feuille
      large
      titre={accueil ? trad`Quels coffrets as-tu ?` : trad`Coffrets et extensions`}
      fermer={fermer}
      pied={
        <button className="gros" onClick={fermer}>
          {!accueil ? trad`C’est tout` : accueil.rails ? trad`Voir mes circuits` : trad`Je regarde d’abord`}
        </button>
      }
    >
      {accueil && (
        <p className="aide" aria-live="polite">
          {accueil.rails
            ? trad`${accueil.rails} rails dans ton bac. ${accueil.texte}`
            : trad`On te proposera des circuits à monter avec tes rails. Tu pourras changer plus tard dans «\u00a0Mon bac\u00a0».`}
        </p>
      )}
      <label className="champ">
        {trad`Nom ou référence`}
        <input
          type="search"
          value={mot}
          onChange={(e) => setMot(e.target.value)}
          placeholder={trad`33344, échangeur, pont…`}
        />
      </label>
      <Choix
        titre={trad`Marque`}
        options={[['', trad`Toutes`], ...MARQUES.map((m): [string, string] => [m, trad(m)])]}
        v={b}
        set={(x) => {
          setB(x);
          if (x && c === 'unite') setC('');
        }}
      />
      {tout && (
        <Choix
          titre={trad`Genre`}
          options={[['', trad`Tout`], ...Object.entries(GENRES), ['unite', trad`Pièces à l’unité`]]}
          v={c}
          set={(x) => {
            setC(x);
            if (x === 'unite') setB('');
          }}
        />
      )}
      {liste.length > 0 && (
        <ul className="occ prod">
          {liste.map((t) => (
            <Produit key={t.id} t={t} q={+sets[t.id] || 0} set={(q) => changer({ ...sets, [t.id]: q })} />
          ))}
        </ul>
      )}
      {!tout && (
        <button className="ajout" onClick={() => setTout(true)}>
          <b aria-hidden="true">+</b> {trad`J’ai aussi des extensions ou des rails à l’unité`}
        </button>
      )}
      {seules.length > 0 && (
        <>
          <h3 className="tt3">{trad`Pièces à l’unité`}</h3>
          <ul className="occ prod">
            {seules.map((p) => (
              <li key={p.k} className={p.q ? 'pris' : ''}>
                <Rail k={p.k} icone={icon(p.k)} l={64} h={40} />
                <span>
                  <strong>{NAMES[p.k][0]}</strong>
                  <small>{mesure(p.k)}</small>
                </span>
                {p.q > 0 ? (
                  <Compteur
                    q={p.q}
                    set={(q) => (q > p.q ? p.plus() : p.minus())}
                    min={0}
                    nom={NAMES[p.k][0]}
                  />
                ) : (
                  <button className="rond" onClick={p.plus} aria-label={trad`Ajouter : ${NAMES[p.k][0]}`}>
                    +
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {!liste.length && !seules.length && (
        <p className="aide">{trad`Rien à ce nom. Essaie la référence écrite sur la boîte, ou une autre marque.`}</p>
      )}
    </Feuille>
  );
}

export default function Extensions({ sets, changer, pieces }: Props) {
  const [ouvert, setOuvert] = useState(false),
    miens = PRODUITS.filter((t) => +sets[t.id] > 0);
  return (
    <>
      <h3 className="tt3 haut">{trad`Mes coffrets et extensions`}</h3>
      <ul className="occ prod">
        {miens.map((t) => (
          <Produit key={t.id} t={t} q={+sets[t.id]} set={(q) => changer({ ...sets, [t.id]: q })} />
        ))}
      </ul>
      <button className="ajout" onClick={() => setOuvert(true)}>
        <b aria-hidden="true">+</b> {trad`Ajouter un coffret ou une extension`}
      </button>
      {ouvert && <Catalogue {...{ sets, changer, pieces }} fermer={() => setOuvert(false)} />}
    </>
  );
}
