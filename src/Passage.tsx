// Le train qui traverse le logo de l'écran d'ouverture, vu de dessus. Un autre, tiré au sort, le suit.
import { useMemo, useState } from 'react';
import { INK } from '../shared/data.ts';
import type { Point, Train } from '../shared/types.ts';
import { tirer, vueDessus } from './modeles.ts';

const VITESSE = 190, // unités du logo par seconde
  MARGE = 62; // plus que la moitié de la plus longue voiture : elle entre et sort hors de l'écran
const trace = (s: Point[]) => 'M' + s.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';

// `x0` et `x1` : bords gauche et droit de l'écran, dans le repère du logo.
export default function Passage({
  trains,
  x0,
  x1,
  fixe,
}: {
  trains: Train[];
  x0: number;
  x1: number;
  fixe: boolean;
}) {
  const [{ t, n }, setPassage] = useState(() => ({ t: tirer(trains), n: 0 })),
    voitures = useMemo(() => vueDessus(t), [t]),
    [a, b] = [Math.round(x0 - MARGE), Math.round(x1 + MARGE)],
    virage = 78 * Math.PI,
    long = 282 - a + virage + 174 + virage + b - 108,
    // Sans animation, le train reste posé au milieu du logo.
    pose = 282 - a + virage + 130;
  return (
    <div aria-hidden="true">
      {voitures.map((v, i) => (
        <svg
          key={n + '-' + i}
          className="passage"
          width={v.l}
          height="44"
          viewBox={`${-v.l / 2} -22 ${v.l} 44`}
          style={{
            offsetPath: `path('M${a} 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H${b}')`,
            offsetDistance: `${pose - v.recul}px`,
            animation: fixe
              ? undefined
              : `ttRide ${(long / VITESSE).toFixed(2)}s ${(v.recul / VITESSE).toFixed(2)}s linear both`,
          }}
          onAnimationEnd={
            i === voitures.length - 1
              ? () => setPassage((p) => ({ t: tirer(trains, p.t.id), n: p.n + 1 }))
              : undefined
          }
        >
          <path
            d={v.faces.map((f) => trace(f.s)).join('')}
            fill={INK}
            stroke={INK}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {v.faces.map((f, k) => (
            <path key={k} d={trace(f.s)} fill={f.c} stroke={f.c} strokeWidth="0.4" />
          ))}
        </svg>
      ))}
    </div>
  );
}
