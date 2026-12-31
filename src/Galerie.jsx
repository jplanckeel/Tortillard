import { useState } from 'react';
import { CIRCUITS } from '../shared/data.js';
import Feuille, { Choix } from './Feuille.jsx';
import { Plan } from './Impression.jsx';

const FILTRES = {
  tous: () => true,
  grands: (m, c) => c.grand,
  prets: (m) => !m,
  presque: (m) => m > 0 && m <= 3,
};
// Tous les circuits en un coup d'œil. `manque` donne le nombre de rails qui manquent au bac.
export default function Galerie({ v: { actuel, manque, choisir, fermer } }) {
  const [filtre, setFiltre] = useState('tous'),
    liste = CIRCUITS.map((c, i) => [c, i, manque[i]]).filter(([c, , m]) => FILTRES[filtre](m, c));
  return (
    <Feuille large titre="Tous les circuits" fermer={fermer}>
      <Choix
        titre="Afficher"
        options={[
          ['tous', `Tous (${CIRCUITS.length})`],
          ['grands', 'Très grands'],
          ['prets', 'Avec mon bac'],
          ['presque', 'Il manque 1 à 3 rails'],
        ]}
        v={filtre}
        set={setFiltre}
      />
      <div className="grille gp">
        {liste.map(([c, i, m]) => (
          <button key={c.id} className="tuile" aria-pressed={i === actuel} onClick={() => choisir(i)}>
            <Plan c={c} />
            <strong>{c.flat}</strong>
            <span>
              {c.pieces.length} rails, {c.age}, {c.espace.l} × {c.espace.p} cm
            </span>
            <span>{m ? `Il manque ${m} ${m > 1 ? 'rails' : 'rail'}` : 'Rails au complet'}</span>
          </button>
        ))}
      </div>
      {!liste.length && (
        <p className="aide">Aucun circuit ici pour l’instant. Ajoute des rails dans « Mon bac ».</p>
      )}
    </Feuille>
  );
}
