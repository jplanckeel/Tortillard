import type { Vue } from './App.tsx';
import { trad } from '../shared/langue.ts';

type Props = { v: Vue['mission'] };

export const Ages = ({ v }: Props) => (
  <div className="ages" role="group" aria-label={trad`Âge des joueurs`}>
    {v.ages.map((a) => (
      <button key={a.n} onClick={a.choisir} aria-pressed={a.on}>
        {a.n}
      </button>
    ))}
  </div>
);
export const Ecouter = ({ v }: Props) =>
  v.ecouter && (
    <button className="ecoute" onClick={v.ecouter}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path
          d={v.parle ? 'M7 7h10v10H7z' : 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12'}
        />
      </svg>
      {v.parle ? trad`Stop` : trad`Écouter`}
    </button>
  );
// L'histoire à jouer, une étape à la fois.
export default function Mission({ v }: Props) {
  return (
    <div className="mis">
      <div className="mis-t">
        <h3>{v.fini ? trad`Mission réussie !` : v.titre}</h3>
        {!v.fini && <span className="mis-n">{trad`${v.etape + 1} sur ${v.total}`}</span>}
      </div>
      <p key={v.etape} aria-live="polite">
        {v.texte}
      </p>
      {v.fini ? (
        <Ages v={v} />
      ) : (
        <div className="mis-b">
          <Ecouter v={v} />
          <button className="fait" onClick={v.suivant}>{trad`C’est fait`}</button>
        </div>
      )}
    </div>
  );
}
