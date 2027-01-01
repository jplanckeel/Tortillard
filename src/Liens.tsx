// Liens vers les pages publiques, générées au build par site/plugin.ts.
export default function Liens() {
  return (
    <nav aria-label="Pages à lire" className="liens">
      <a href="/circuits/">Tous les plans à lire</a>
      <a href="/coffrets/">Que construire avec un coffret</a>
      <a href="/pieces/">Aiguillages, ponts, gares : les pièces</a>
      <a href="/trains/">Les trains par marque</a>
      <a href="/guides/rails-compatibles/">Quelles marques vont ensemble</a>
      <a href="/mentions-legales/">Mentions légales et vie privée</a>
    </nav>
  );
}
