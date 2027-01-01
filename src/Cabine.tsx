import { useEffect, type CSSProperties } from 'react';
import type { Vue } from './App.tsx';
import { Choix, Commandes } from './Telecommande.tsx';
import { trad } from '../shared/langue.ts';

// Cabine du train : la vitre laisse voir la scène, dessinée par cabine.ts, et le pupitre la commande.
export default function Cabine({ v }: { v: Vue }) {
  const { ton, fermer, abord } = v.cabine as Exclude<Vue['cabine'], false>,
    { t } = v.trains;
  // Écouté sur la page : toucher la vitre retire le focus des boutons.
  useEffect(() => {
    const touche = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    addEventListener('keydown', touche);
    return () => removeEventListener('keydown', touche);
  });
  return (
    <section
      aria-label={trad`Vue du conducteur`}
      data-ecran="cabine"
      className="cab"
      style={{ '--ton': ton } as CSSProperties}
    >
      <div className="cab-h">
        <h2 data-titre tabIndex={-1}>
          {t.n}
        </h2>
        <button onClick={fermer}>{trad`Descendre`}</button>
      </div>
      <div className="cab-v" />
      <div className="cab-p sc">
        {v.trains.liste.length > 1 && <Choix v={v.trains} abord={abord} />}
        <Commandes v={v.trains} />
        <div className="vit">
          <label htmlFor="tt-cab">{trad`Vitesse`}</label>
          <input id="tt-cab" type="range" min="0" max="100" value={v.speed} onChange={v.setSpeed} />
        </div>
      </div>
    </section>
  );
}
