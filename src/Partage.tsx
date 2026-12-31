import { useState } from 'react';
import Feuille from './Feuille.tsx';

// Le lien à copier, pour les appareils sans menu de partage.
export default function Partage({ nom, url, fermer }: { nom: string; url: string; fermer: () => void }) {
  const [etat, setEtat] = useState('');
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setEtat('ok');
    } catch {
      setEtat('non');
    }
  };
  return (
    <Feuille
      titre="Partager ce circuit"
      fermer={fermer}
      pied={
        <button className="gros" onClick={copier}>
          {etat === 'ok' ? 'Lien copié' : 'Copier le lien'}
        </button>
      }
    >
      <p className="aide">
        Envoie ce lien à une autre famille. Elle verra « {nom} » en relief et saura s’il lui manque des rails,
        sans créer de compte.
      </p>
      <label className="champ">
        Lien du circuit
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <p role="status" className={etat === 'non' ? 'err' : 'lu'}>
        {etat === 'ok' && 'Lien copié'}
        {etat === 'non' && 'La copie n’a pas marché. Touche le lien, puis copie-le toi-même.'}
      </p>
    </Feuille>
  );
}

export function LienCasse({ fermer }: { fermer: () => void }) {
  return (
    <Feuille
      titre="Ce lien est incomplet"
      fermer={fermer}
      pied={
        <button className="gros" onClick={fermer}>
          Voir les autres circuits
        </button>
      }
    >
      <p className="aide">
        Le circuit n’a pas pu être lu : une partie du lien a dû se perdre en route. Demande à la personne de
        te l’envoyer à nouveau.
      </p>
    </Feuille>
  );
}
