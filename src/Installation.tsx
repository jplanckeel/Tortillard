import type { ReactNode } from 'react';
import Feuille from './Feuille.tsx';
import type { Appareil } from './installation.ts';
import { trad } from '../shared/langue.ts';

const trait = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function BoutonInstaller({ installer }: { installer: false | (() => void) }) {
  if (!installer) return null;
  return (
    <button className="inst" onClick={installer}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...trait}>
        <path d="M12 3v11M7.5 10l4.5 4.5 4.5-4.5M4 20h16" />
      </svg>
      {trad`Installer sur cet appareil`}
    </button>
  );
}

const Partager = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" {...trait}>
    <path d="M12 15V3M8 7l4-4 4 4M8 11H5v10h14V11h-3" />
  </svg>
);

const PAS: Record<Appareil, ReactNode[]> = {
  ios: [
    <>
      {trad`Dans Safari, touche Partager`} <Partager />
      {trad`. S’il n’est pas visible, touche d’abord le bouton « ··· ».`}
    </>,
    trad`Fais défiler et choisis « Sur l’écran d’accueil ».`,
    trad`Touche « Ajouter ». L’icône Tortillard arrive avec tes autres applis.`,
  ],
  android: [
    trad`Ouvre le menu du navigateur, souvent « ⋮ » ou « ≡ ».`,
    trad`Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».`,
    trad`Confirme. L’icône Tortillard arrive avec tes autres applis.`,
  ],
};

export default function Installation({ quoi, fermer }: { quoi: Appareil; fermer: () => void }) {
  return (
    <Feuille
      titre={trad`Installer Tortillard`}
      fermer={fermer}
      pied={<button className="gros" onClick={fermer}>{trad`J’ai compris`}</button>}
    >
      <p className="aide">{trad`Tortillard s’ouvrira en plein écran, même sans connexion. Rien à télécharger dans un magasin d’applis.`}</p>
      <ol className="pas">
        {PAS[quoi].map((p, i) => (
          <li key={i}>
            <span>{p}</span>
          </li>
        ))}
      </ol>
      {quoi === 'ios' && (
        <p className="aide">{trad`Installe-la avant de remplir ton bac : l’appli installée ne reprend pas le bac enregistré dans Safari.`}</p>
      )}
    </Feuille>
  );
}
