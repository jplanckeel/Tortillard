import { useState } from 'react';
import { MARQUES, NAMES, mesure } from '../shared/data.ts';
import { icon } from '../shared/geometry.ts';
import type { Occasion as Piece } from '../shared/types.ts';
import { nouvelId } from './memoire.ts';
import Feuille, { Choix, Compteur, Rail } from './Feuille.tsx';
import { minuscule, pluriel, trad } from '../shared/langue.ts';

function Formulaire({ ajouter, fermer }: { ajouter: (o: Piece) => void; fermer: () => void }) {
  const [k, setK] = useState('E'),
    [q, setQ] = useState(1),
    [b, setB] = useState('BRIO'),
    [note, setNote] = useState('');
  return (
    <Feuille
      titre={trad`Pièce d’occasion`}
      fermer={fermer}
      pied={
        <button
          className="gros"
          onClick={() => {
            ajouter({ id: nouvelId(), k, q, b, note: note.trim() });
            fermer();
          }}
        >{trad`Ajouter ${q} ${minuscule(NAMES[k][+pluriel(q)])}`}</button>
      }
    >
      <p className="aide">{trad`Compare ta pièce au dessin, puis vérifie sa taille avec une règle.`}</p>
      <div className="grille" role="group" aria-label={trad`Quelle pièce ?`}>
        {Object.keys(NAMES).map((c) => (
          <button key={c} aria-pressed={c === k} onClick={() => setK(c)} className="tuile">
            <Rail k={c} icone={icon(c)} />
            <strong>{NAMES[c][0]}</strong>
            <span>{mesure(c)}</span>
          </button>
        ))}
      </div>
      <div className="ligne">
        <strong>{trad`Combien ?`}</strong>
        <Compteur q={q} set={setQ} nom={NAMES[k][0]} />
      </div>
      <Choix
        titre={trad`Marque`}
        options={MARQUES.map((m): [string, string] => [m, trad(m)])}
        v={b}
        set={setB}
      />
      <label className="champ">
        {trad`Où l’as-tu trouvée ? (facultatif)`}
        <input
          value={note}
          maxLength={60}
          onChange={(e) => setNote(e.target.value)}
          placeholder={trad`Brocante, voisin…`}
        />
      </label>
    </Feuille>
  );
}

export default function Occasion({ occ, changer }: { occ: Piece[]; changer: (occ: Piece[]) => void }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <h3 className="tt3">{trad`Mes pièces d’occasion`}</h3>
      <ul className="occ">
        {occ.map((o) => (
          <li key={o.id}>
            <Rail k={o.k} icone={icon(o.k)} l={64} h={40} />
            <span>
              <strong>
                {o.q} {minuscule(NAMES[o.k][+pluriel(o.q)])}
              </strong>
              <small>{[o.b && trad(o.b), o.note].filter(Boolean).join(', ')}</small>
            </span>
            <button
              className="rond"
              aria-label={trad`Supprimer : ${o.q} ${NAMES[o.k][0]}`}
              onClick={() => changer(occ.filter((x) => x.id !== o.id))}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <button className="ajout" onClick={() => setOuvert(true)}>
        <b aria-hidden="true">+</b> {trad`Ajouter une pièce d’occasion`}
      </button>
      {ouvert && <Formulaire fermer={() => setOuvert(false)} ajouter={(o) => changer([...occ, o])} />}
    </>
  );
}
