import { langue, trad } from '../shared/langue.ts';
// Liens vers les pages publiques, générées au build par site/plugin.ts.
export default function Liens() {
  return (
    <nav aria-label={trad`Pages à lire`} className="liens">
      {/* Ces pages n'existent qu'en français. */}
      {langue() !== 'fr' && <p>{trad`Pages à lire`}</p>}
      <a href="/circuits/">{trad`Tous les plans à lire`}</a>
      <a href="/coffrets/">{trad`Que construire avec un coffret`}</a>
      <a href="/pieces/">{trad`Aiguillages, ponts, gares : les pièces`}</a>
      <a href="/trains/">{trad`Les trains par marque`}</a>
      <a href="/guides/rails-compatibles/">{trad`Quelles marques vont ensemble`}</a>
      <a href="/mentions-legales/">{trad`Mentions légales et vie privée`}</a>
    </nav>
  );
}
