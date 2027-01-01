import { useEffect, useRef, type ReactNode } from 'react';
import type { Code, Icone } from '../shared/types.ts';
import { trad } from '../shared/langue.ts';

// Fenêtre qui monte du bas sur téléphone et se centre sur grand écran.
export default function Feuille({
  titre,
  fermer,
  children,
  pied,
  large,
}: {
  titre: string;
  fermer: () => void;
  children: ReactNode;
  pied?: ReactNode;
  large?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    ref.current!.showModal();
    // La fenêtre fermée, on revient au bouton qui l'a ouverte.
    return () => {
      if (avant?.isConnected) avant.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={'fe' + (large ? ' fe-l' : '')}
      aria-label={titre}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        fermer();
      }}
      onClick={(e) => e.target === ref.current && fermer()}
    >
      <div className="fe-c">
        <header>
          <h2>{titre}</h2>
          <button onClick={fermer} aria-label={trad`Fermer`} className="rond">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="fe-b sc">{children}</div>
        <footer>{pied}</footer>
      </div>
    </dialog>
  );
}
export function Rail({ k, l = 90, h = 50, icone }: { k: Code; l?: number; h?: number; icone: Icone }) {
  const p = icone;
  return (
    <svg width={l} height={h} viewBox={p.vb} aria-hidden="true" data-rail={k}>
      <path d={p.d} fill="none" stroke="#C48A4C" strokeWidth="44" />
      <path d={p.d} fill="none" stroke={p.wo} strokeWidth="38" />
      <path d={p.d} fill="none" stroke="#B0763B" strokeWidth="30" />
      <path d={p.d} fill="none" stroke={p.wo} strokeWidth="19" />
      <path d={p.pa} fill="#77718A" />
      <path d={p.pb} fill="#2E9BE6" />
    </svg>
  );
}
export const Compteur = ({
  q,
  set,
  min = 1,
  max = 99,
  nom,
}: {
  q: number;
  set: (q: number) => void;
  min?: number;
  max?: number;
  nom: string;
}) => (
  <div className="cpt">
    <button className="rond" onClick={() => set(Math.max(min, q - 1))} aria-label={trad`Moins : ${nom}`}>
      −
    </button>
    <strong aria-live="polite">{q}</strong>
    <button className="rond" onClick={() => set(Math.min(max, q + 1))} aria-label={trad`Plus : ${nom}`}>
      +
    </button>
  </div>
);
export const Choix = <T extends string | number | boolean>({
  titre,
  options,
  v,
  set,
}: {
  titre: string;
  options: [valeur: T, nom: string][];
  v: T;
  set: (v: T) => void;
}) => (
  <fieldset className="chx">
    <legend>{titre}</legend>
    {options.map(([k, n]) => (
      <button key={String(k)} type="button" aria-pressed={v === k} onClick={() => set(k)}>
        {n}
      </button>
    ))}
  </fieldset>
);
