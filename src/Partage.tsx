import { useState } from 'react';
import Feuille from './Feuille.tsx';
import { trad } from '../shared/langue.ts';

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
      titre={trad`Partager ce circuit`}
      fermer={fermer}
      pied={
        <button className="gros" onClick={copier}>
          {etat === 'ok' ? trad`Lien copié` : trad`Copier le lien`}
        </button>
      }
    >
      <p className="aide">{trad`Envoie ce lien à une autre famille. Elle verra « ${nom} » en relief et saura s’il lui manque des rails, sans créer de compte.`}</p>
      <label className="champ">
        {trad`Lien du circuit`}
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <p role="status" className={etat === 'non' ? 'err' : 'lu'}>
        {etat === 'ok' && trad`Lien copié`}
        {etat === 'non' && trad`La copie n’a pas marché. Touche le lien, puis copie-le toi-même.`}
      </p>
    </Feuille>
  );
}

export function LienCasse({ fermer }: { fermer: () => void }) {
  return (
    <Feuille
      titre={trad`Ce lien est incomplet`}
      fermer={fermer}
      pied={<button className="gros" onClick={fermer}>{trad`Voir les autres circuits`}</button>}
    >
      <p className="aide">{trad`Le circuit n’a pas pu être lu : une partie du lien a dû se perdre en route. Demande à la personne de te l’envoyer à nouveau.`}</p>
    </Feuille>
  );
}
