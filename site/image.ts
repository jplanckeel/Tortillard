// Image de partage d'un circuit, 1200 × 630, sans texte pour ne dépendre d'aucune police.
import { toD } from '../shared/geometry.ts';
import type { Circuit } from '../shared/types.ts';

export function affiche(c: Circuit) {
  const pts = c.pieces.flatMap((p) => p.out.flat()),
    x = pts.map((q) => q[0]),
    y = pts.map((q) => -q[1]),
    [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)],
    // Un circuit plus haut que large est couché pour remplir l'image.
    debout = y1 - y0 > x1 - x0,
    [w, h] = debout ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0],
    e = Math.min(1000 / w, 470 / h),
    ordre = [...c.pieces].sort((a, b) => +a.hi - +b.hi);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${c.bg}"/>
<rect x="40" y="40" width="1120" height="550" rx="70" fill="${c.rug}"/>
<g transform="translate(600 315) scale(${e}) rotate(${debout ? 90 : 0}) translate(${-(x0 + x1) / 2} ${-(y0 + y1) / 2})" stroke-linejoin="round">
${ordre
  .map(
    (p) =>
      `<path d="${toD(p.out)}" fill="#F0C48C" stroke="#2A1036" stroke-width="5"/><path d="${toD(p.gr)}" fill="none" stroke="#B0763B" stroke-width="5"/>`,
  )
  .join('\n')}
</g></svg>`;
}
