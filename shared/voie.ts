// Écriture courte d'une suite de rails : « N+ A1^ N- 4G D L> ».
// G et R : grande courbe à gauche ou à droite. g et r : petite courbe.
// N+ monte, N- descend, ^ : rail posé en hauteur. < et > : branche de l'aiguillage à gauche ou à droite.
// H puis h : premier et second passage sur le même croisement. Un nombre devant répète le rail.
import type { Etape } from './types.ts';

const COURBES: Record<string, Etape> = { G: ['E', 1], R: ['E', -1], g: ['E1', 1], r: ['E1', -1] };
export const voie = (s: string): Etape[] =>
  s
    .trim()
    .split(/\s+/)
    .flatMap((m) => {
      const [, n, t, f] = m.match(/^(\d*)([A-Za-z]+\d?)([\^<>+-]?)$/)!,
        r: Etape = COURBES[t] || [t, f === '>' ? -1 : 1, f === '^' || f === '+' ? 72 : 0];
      return Array.from({ length: +n || 1 }, () => r);
    });
