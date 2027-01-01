import { useEffect, useRef, type CSSProperties } from 'react';
import type { Vue } from './App.tsx';
import { Portrait } from './Trains.tsx';
import { trad } from '../shared/langue.ts';

const Ic = ({ d, plein }: { d: string; plein?: boolean }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill={plein ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
// Sens de marche, phares, musique et klaxon du train choisi. Sert aussi de pupitre dans la cabine.
export function Commandes({ v }: { v: Vue['trains'] }) {
  return (
    <>
      <div className="tel-s" role="group" aria-label={trad`Sens de marche`}>
        {(
          [
            [-1, trad`Arrière`, 'M14 5l-8 7 8 7z'],
            [0, trad`Arrêt`, 'M7 7h10v10H7z'],
            [1, trad`Avant`, 'M10 5l8 7-8 7z'],
          ] as [number, string, string][]
        ).map(([s, n, d]) => (
          <button key={s} aria-pressed={v.sens === s} onClick={() => v.aller(s)}>
            {s < 1 && <Ic d={d} plein />}
            {n}
            {s > 0 && <Ic d={d} plein />}
          </button>
        ))}
      </div>
      {v.nez && (
        <p
          role="status"
          className="tel-n"
        >{trad`Deux trains sont nez à nez. Change le sens de l’un des deux.`}</p>
      )}
      <div className="tel-b">
        {v.aDesFeux && (
          <button aria-pressed={v.feux} onClick={v.allumer} className="feu">
            <Ic d="M4 6h5a6 6 0 0 1 0 12H4zM18 7l3-1M18.500 12H22M18 17l3 1" />
            {trad`Phares`}
          </button>
        )}
        <button aria-pressed={v.musique} onClick={v.jouer} aria-label={trad`Musique : ${v.air}`}>
          <Ic
            d={
              v.musique
                ? 'M7 7h10v10H7z'
                : 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'
            }
          />
          {v.musique ? trad`Stop` : trad`Musique`}
        </button>
        <button className="klx" onClick={v.klaxon} aria-label={trad`Klaxon : ${v.cri}`}>
          {v.cri}
        </button>
      </div>
    </>
  );
}
// Vitesse : la barre se remplit jusqu'au bouton, `--v` allant de 0 à 1.
export function Vitesse({ v, id }: { v: Vue; id: string }) {
  return (
    <div className="vit">
      <label htmlFor={id}>{trad`Vitesse`}</label>
      <input
        id={id}
        type="range"
        min="0"
        max="100"
        value={v.speed}
        onChange={v.setSpeed}
        style={{ '--v': v.speed / 100 } as CSSProperties}
      />
    </div>
  );
}
// Trains de la collection : toucher un train le commande, ou fait monter à son bord dans la cabine.
export function Choix({ v, abord }: { v: Vue['trains']; abord?: (id: string) => void }) {
  const ligne = useRef<HTMLDivElement>(null),
    actuel = v.t?.id;
  // Une longue collection s'ouvre sur le train commandé.
  useEffect(() => {
    const l = ligne.current,
      b = l?.querySelector<HTMLElement>('[aria-current]');
    if (!l || !b) return;
    const x = b.getBoundingClientRect().left - l.getBoundingClientRect().left;
    if (x < 0 || x + b.offsetWidth > l.clientWidth) l.scrollLeft += x - (l.clientWidth - b.offsetWidth) / 2;
  }, [actuel]);
  return (
    <div className="aig">
      <div
        ref={ligne}
        className="sc"
        role="group"
        aria-label={trad`Trains sur le circuit, ${v.max} au maximum`}
      >
        {v.liste.map((q) => {
          const on = v.piste.includes(q.id);
          return (
            <button
              key={q.id}
              aria-pressed={on}
              aria-current={q.id === actuel ? 'true' : undefined}
              disabled={!abord && !on && v.plein}
              aria-label={
                abord ? trad`Conduire : ${q.n}` : on ? trad`Commander : ${q.n}` : trad`Faire rouler : ${q.n}`
              }
              onClick={() => (abord || v.choisir)(q.id)}
            >
              <Portrait t={{ ...q, w: 0 }} />
            </button>
          );
        })}
      </div>
      {!abord && v.trop && <small>{v.trop}</small>}
    </div>
  );
}
// Télécommande des trains qui roulent : choix du train, sens de marche, phares, klaxon et musique.
export default function Telecommande({ v }: { v: Vue['trains'] }) {
  const { t } = v;
  return (
    <div className="tel">
      {v.liste.length > 0 && <Choix v={v} />}
      {t && (
        <>
          <div className="tel-t">
            <strong>{t.n}</strong>
            <button className="leger" aria-pressed={v.suivi} onClick={v.suivre}>{trad`Suivre`}</button>
            {v.retirer && <button className="leger" onClick={v.retirer}>{trad`Retirer`}</button>}
          </div>
          <Commandes v={v} />
        </>
      )}
    </div>
  );
}
