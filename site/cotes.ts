// Cotes des rails relevées dans le catalogue, avec leurs sources.
import catalogue from '../catalogue/catalogue-rails.json' with { type: 'json' };

// Ce que le guide lit d'une pièce du catalogue.
export interface Piece {
  id: string;
  brand: string;
  kind: string;
  name: string;
  length?: number | null;
  radius?: number | null;
  angle?: number | null;
  retired?: boolean;
  confidence: string;
  sources: string[];
}
export const REFERENCES: Record<string, { url: string; title: string }> = catalogue.sources;
export const NOMS: Record<string, string> = { brio: 'BRIO', lillabo: 'LILLABO', lidl: 'LUPILU' };
export const COTES = (catalogue.pieces as Piece[]).filter(
  (q) =>
    NOMS[q.brand] &&
    !q.retired &&
    (RAYON(q) || (q.kind === 'droit' && q.length && !/plastique|gare|niveau|adaptateur/i.test(q.name))),
);
export function RAYON(q: Piece) {
  return q.kind === 'courbe' && q.radius && q.angle;
}
export const SOURCES = [...new Set([...COTES.flatMap((q) => q.sources), ...catalogue.compatibility_sources])];
