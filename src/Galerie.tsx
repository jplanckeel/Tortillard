import { useState } from 'react';
import type { Circuit } from '../shared/types.ts';
import Feuille, { Choix } from './Feuille.tsx';
import { Plan } from './Impression.tsx';
import { pluriel, trad } from '../shared/langue.ts';

const FILTRES: Record<string, (manque: number, c: Circuit) => unknown> = {
  tous: () => true,
  miens: (_, c) => c.perso,
  grands: (_, c) => c.grand,
  prets: (m) => !m,
  presque: (m) => m > 0 && m <= 3,
};
// Tous les circuits en un coup d'œil. `manque` donne le nombre de rails qui manquent au bac.
export default function Galerie({
  v: { circuits, actuel, manque, vide, choisir, construire, fermer },
}: {
  v: {
    circuits: Circuit[];
    actuel: number;
    manque: number[];
    vide: boolean;
    choisir: (i: number) => void;
    construire: () => void;
    fermer: () => void;
  };
}) {
  const [filtre, setFiltre] = useState('tous'),
    liste = circuits
      .map((c, i): [Circuit, number, number] => [c, i, manque[i]])
      .filter(([c, , m]) => FILTRES[filtre](m, c));
  return (
    <Feuille large titre={trad`Tous les circuits`} fermer={fermer}>
      <Choix
        titre={trad`Afficher`}
        options={[
          ['tous', trad`Tous (${circuits.length})`],
          ...(circuits.some((c) => c.perso) ? [['miens', trad`Les miens`] as [string, string]] : []),
          ['grands', trad`Très grands`],
          ['prets', trad`Avec mon bac`],
          ['presque', trad`Il manque 1 à 3 rails`],
        ]}
        v={filtre}
        set={setFiltre}
      />
      <button className="ajout" onClick={construire}>
        <b aria-hidden="true">+</b> {trad`Construire mon circuit`}
      </button>
      <div className="grille gp">
        {liste.map(([c, i, m]) => (
          <button key={c.id} className="tuile" aria-pressed={i === actuel} onClick={() => choisir(i)}>
            <Plan c={c} />
            <strong>{c.flat}</strong>
            <span>{trad`${c.pieces.length} rails, ${c.age}, ${c.espace.l} × ${c.espace.p} cm`}</span>
            {!vide && (
              <span>
                {m ? trad`Il manque ${m} ${pluriel(m) ? trad`rails` : trad`rail`}` : trad`Rails au complet`}
              </span>
            )}
          </button>
        ))}
      </div>
      {!liste.length && (
        <p className="aide">{trad`Aucun circuit ici pour l’instant. Ajoute des rails dans « Mon bac ».`}</p>
      )}
    </Feuille>
  );
}
