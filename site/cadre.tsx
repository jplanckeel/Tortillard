// Cadre commun aux pages publiques : en-tête, pied, adresses et cartes de circuits.
import type { CSSProperties, ReactNode } from 'react';
import { NOM, chemin, image } from './contenu.ts';
import { MARQUES, cheminMarque } from './familles.ts';
import type { Circuit as Modele } from '../shared/types.ts';

export const GUIDE = '/guides/rails-compatibles/';
export const MENTIONS = '/mentions-legales/';
export const PIECES = '/pieces/';
export const TRAINS = '/trains/';

export const Json = ({ d }: { d: object }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', ...d }).replace(/</g, '\\u003c'),
    }}
  />
);
// Commun à toutes les pages : adresse du site, vide si elle n'est pas connue, et feuille de style.
export interface Commun {
  site: string;
  css: string;
}
export function Page({
  site,
  css,
  url,
  titre,
  description,
  img,
  fil = [],
  fond = '#FFD02E',
  texte = '#2A1036',
  noindex,
  children,
}: Commun & {
  url?: string;
  titre: string;
  description: string;
  img?: string;
  fil?: [nom: string, adresse: string][];
  fond?: string;
  texte?: string;
  noindex?: boolean;
  children: ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{titre}</title>
        <meta name="description" content={description} />
        {noindex && <meta name="robots" content="noindex" />}
        <meta name="theme-color" content={fond} />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={NOM} />
        <meta property="og:locale" content="fr_FR" />
        <meta property="og:title" content={titre} />
        <meta property="og:description" content={description} />
        {site && !noindex && (
          <>
            <link rel="canonical" href={site + url!} />
            <meta property="og:url" content={site + url} />
            <meta property="og:image" content={site + img} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta name="twitter:card" content="summary_large_image" />
            {fil.length > 0 && (
              <Json
                d={{
                  '@type': 'BreadcrumbList',
                  itemListElement: [['Accueil', '/'], ...fil].map(([name, u], i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name,
                    item: site + u,
                  })),
                }}
              />
            )}
          </>
        )}
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body style={{ '--fond': fond, '--texte': texte } as CSSProperties}>
        <header className="haut">
          <a className="logo" href="/">
            <img src="/favicon.svg" alt="" width="36" height="36" />
            {NOM}
          </a>
          <nav aria-label="Pages">
            <a href="/circuits/">Circuits</a>
            <a href="/coffrets/">Coffrets</a>
            <a href={PIECES}>Pièces</a>
            <a href={TRAINS}>Trains</a>
            <a href={GUIDE}>Compatibilité</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bas">
          <p>
            {NOM} est un site indépendant, sans lien avec BRIO, IKEA ni Lidl. BRIO, LILLABO, LUPILU et WOOD N
            PLAY appartiennent à leurs propriétaires.
          </p>
          <nav aria-label="Marques et informations">
            {MARQUES.map((m) => (
              <a key={m} href={cheminMarque(m)}>
                Rails et trains {m}
              </a>
            ))}
            <a href={MENTIONS}>Mentions légales et vie privée</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}
export const Appel = ({ href = '/', children }: { href?: string; children: ReactNode }) => (
  <a className="appel" href={href}>
    {children}
  </a>
);
export const Cartes = ({ liste }: { liste: Modele[] }) => (
  <ul className="cartes">
    {liste.map((c) => (
      <li key={c.id}>
        <a href={chemin(c)}>
          <img src={image(c)} alt={`Plan du circuit ${c.flat}`} width="1200" height="630" loading="lazy" />
          <strong>{c.flat}</strong>
          <span>
            {c.pieces.length} rails, {c.age}, {c.espace.l} × {c.espace.p} cm
          </span>
        </a>
      </li>
    ))}
  </ul>
);
