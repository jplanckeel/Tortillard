// Pages publiques en HTML, lisibles sans JavaScript par les moteurs de recherche et les assistants IA.
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import catalogue from '../catalogue/catalogue-rails.json';
import { CIRCUITS, MISSIONS, NAMES, RAY, SETS } from '../shared/data.ts';
import { Etapes, Pieces, Plan } from '../src/Impression.tsx';
import {
  NOM,
  chemin,
  coffretsPour,
  faisables,
  image,
  nombre,
  rails,
  resume,
  slug,
  voisins,
} from './contenu.ts';
import type { Circuit as Modele, Code } from '../shared/types.ts';
import { CHAMPS, type Champ, type Mentions as Infos } from './mentions.ts';

const AGES = ['2-3 ans', '4-5 ans', '6 ans et plus'];
const GUIDE = '/guides/rails-compatibles/';
const MENTIONS = '/mentions-legales/';
const min = (k: Code, n: number) => NAMES[k][n > 1 ? 1 : 0].toLowerCase();

const Json = ({ d }: { d: object }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', ...d }).replace(/</g, '\\u003c'),
    }}
  />
);
// Commun à toutes les pages : adresse du site, vide si elle n'est pas connue, et feuille de style.
interface Commun {
  site: string;
  css: string;
}
function Page({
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
            <a href={GUIDE}>Compatibilité</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bas">
          <p>
            {NOM} est un site indépendant, sans lien avec BRIO, IKEA ni Lidl. BRIO, LILLABO, LUPILU et WOOD N
            PLAY appartiennent à leurs propriétaires.
          </p>
          <a href={MENTIONS}>Mentions légales et vie privée</a>
        </footer>
      </body>
    </html>
  );
}
const Appel = ({ href = '/', children }: { href?: string; children: ReactNode }) => (
  <a className="appel" href={href}>
    {children}
  </a>
);
const Cartes = ({ liste }: { liste: Modele[] }) => (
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

function Circuit({ c, ...p }: Commun & { c: Modele }) {
  const coffrets = coffretsPour(c);
  return (
    <Page
      {...p}
      url={chemin(c)}
      titre={`${c.flat} : plan de circuit de train en bois, ${c.pieces.length} rails`}
      description={`${resume(c)} Plan numéroté, liste des pièces et idées de jeu.`}
      img={image(c)}
      fond={c.bg}
      texte={c.fg}
      fil={[
        ['Circuits', '/circuits/'],
        [c.flat, chemin(c)],
      ]}
    >
      <h1>{c.flat}</h1>
      <p className="chapo">{resume(c)}</p>
      <img
        className="vue"
        src={image(c)}
        alt={`Circuit de train en bois ${c.flat} vu de dessus`}
        width="1200"
        height="630"
      />
      <Appel href={`/?circuit=${c.id}`}>Voir le circuit en relief</Appel>
      <h2>Les pièces</h2>
      <Pieces c={c} />
      <h2>La place à prévoir</h2>
      <p>
        Le circuit occupe {c.espace.l} × {c.espace.p} cm. Pour s’asseoir et jouer autour, compte{' '}
        {c.espace.jeu.join(' × ')} cm.
      </p>
      <h2>Le montage, rail par rail</h2>
      <Plan c={c} numeros />
      <Etapes c={c} />
      <h2>Avec quels coffrets ?</h2>
      {coffrets.length ? (
        <>
          <p>
            {coffrets[0].length > 1
              ? 'Aucun coffret ne suffit seul. Ces paires contiennent tous les rails :'
              : 'Ces coffrets contiennent tous les rails :'}
          </p>
          <ul>
            {coffrets.slice(0, 6).map((l) => (
              <li key={l.map((s) => s.id).join()}>
                {l.map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && ' + '}
                    <a href={`/coffrets/#${slug(s.n)}`}>{s.n}</a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Il faut réunir au moins trois coffrets, ou compléter avec des rails vendus seuls ou d’occasion.</p>
      )}
      <p>
        Les rails de marques différentes sont comptés comme équivalents quand leur forme est la même.{' '}
        <a href={GUIDE}>Voir ce qui va vraiment ensemble</a>.
      </p>
      <h2>Trois idées de jeu</h2>
      <ul className="jeux">
        {MISSIONS[c.id].map(([t, ...etapes], i) => (
          <li key={t}>
            <small>{AGES[i]}</small>
            <h3>{t}</h3>
            <p>{etapes.join(' ')}</p>
          </li>
        ))}
      </ul>
      <h2>Des circuits de taille proche</h2>
      <Cartes liste={voisins(c)} />
    </Page>
  );
}
function Liste(p: Commun) {
  const n = CIRCUITS.map((c) => c.pieces.length);
  return (
    <Page
      {...p}
      url="/circuits/"
      titre={`${CIRCUITS.length} plans de circuits de train en bois | ${NOM}`}
      description={`${CIRCUITS.length} idées de circuits de train en bois de ${Math.min(...n)} à ${Math.max(...n)} rails, avec plan, liste des pièces et place à prévoir. Pour BRIO, LILLABO et LUPILU.`}
      img={image(CIRCUITS[0])}
      fil={[['Circuits', '/circuits/']]}
    >
      <h1>{CIRCUITS.length} circuits de train en bois à monter</h1>
      <p className="chapo">
        De {Math.min(...n)} à {Math.max(...n)} rails. Chaque plan indique les pièces, l’ordre de montage et la
        place au sol, et un calcul vérifie que la boucle se referme.
      </p>
      <Appel>Trouver ceux que mes rails permettent</Appel>
      <Cartes liste={[...CIRCUITS].sort((a, b) => a.pieces.length - b.pieces.length)} />
    </Page>
  );
}
function Coffrets(p: Commun) {
  return (
    <Page
      {...p}
      url="/coffrets/"
      titre="Que construire avec un coffret BRIO, LILLABO ou LUPILU ?"
      description={`Le détail des rails de ${SETS.length} coffrets de train en bois et les circuits que chacun permet de monter seul.`}
      img={image(CIRCUITS[0])}
      fond="#8FD3FF"
      fil={[['Coffrets', '/coffrets/']]}
    >
      <h1>Que construire avec ton coffret ?</h1>
      <p className="chapo">
        Voici les rails de {SETS.length} coffrets et les circuits de {NOM} que chacun permet sans rien
        ajouter.
      </p>
      <Appel>Additionner plusieurs coffrets</Appel>
      {SETS.map((s) => {
        const l = faisables(s);
        return (
          <section key={s.id} id={slug(s.n)}>
            <h2>{s.n}</h2>
            <p>
              Rails :{' '}
              {rails(s)
                .map(([k, n]) => `${n} ${min(k, n)}`)
                .join(', ')}
              .{s.estime && ' La marque ne publie pas tout le détail : cette liste est en partie estimée.'}
            </p>
            {l.length ? (
              <ul>
                {l.map((c) => (
                  <li key={c.id}>
                    <a href={chemin(c)}>{c.flat}</a>, {c.pieces.length} rails, {c.age}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Aucun de nos circuits ne se monte avec ce coffret seul : il complète un autre coffret.</p>
            )}
          </section>
        );
      })}
    </Page>
  );
}

// Ce que le guide lit d'une pièce du catalogue.
interface Piece {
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
const REFERENCES: Record<string, { url: string; title: string }> = catalogue.sources;
const MARQUES: Record<string, string> = { brio: 'BRIO', lillabo: 'LILLABO', lidl: 'LUPILU' };
const COTES = (catalogue.pieces as Piece[]).filter(
  (q) =>
    MARQUES[q.brand] &&
    !q.retired &&
    (RAYON(q) || (q.kind === 'droit' && q.length && !/plastique|gare|niveau|adaptateur/i.test(q.name))),
);
function RAYON(q: Piece) {
  return q.kind === 'courbe' && q.radius && q.angle;
}
const SOURCES = [...new Set([...COTES.flatMap((q) => q.sources), ...catalogue.compatibility_sources])];
function Guide(p: Commun) {
  const tour = (r: number) => Math.ceil((2 * (r + 20)) / 10);
  return (
    <Page
      {...p}
      url={GUIDE}
      titre="Rails BRIO, LILLABO et LUPILU : sont-ils compatibles ?"
      description="Oui pour BRIO et LUPILU, avec quelques réserves pour LILLABO. Les longueurs et rayons des rails des trois marques, avec leurs sources."
      img={image(CIRCUITS[0])}
      fond="#FFC2E2"
      fil={[['Rails compatibles', GUIDE]]}
    >
      <h1>Les rails BRIO, LILLABO et LUPILU sont-ils compatibles ?</h1>
      <p className="chapo">
        Oui, on peut les mélanger dans un même circuit. BRIO et LUPILU s’emboîtent, d’après Lidl. Les rails
        LILLABO ont presque les mêmes courbes, mais leur raccord est un peu plus court et peut coincer.
      </p>
      <h2>Ce qui change d’une marque à l’autre</h2>
      <ul>
        <li>
          <b>BRIO et LUPILU :</b> les longueurs sont à quelques millimètres près les mêmes. Le jeu entre les
          rails absorbe l’écart.
        </li>
        <li>
          <b>LILLABO avec les autres :</b> le col du tenon mesure 11 mm, contre 12 mm chez BRIO. Les avis
          d’utilisateurs sont partagés sur la facilité à les raccorder.
        </li>
        <li>
          <b>La courbe courte LILLABO :</b> elle ne tourne que de 22,5°. Il en faut deux pour remplacer une
          grande courbe.
        </li>
      </ul>
      <h2>Combien de courbes pour faire un cercle ?</h2>
      <p>
        Huit courbes de 45° font un tour complet. Avec huit grandes courbes BRIO, le cercle mesure environ{' '}
        {tour(RAY.E)} cm de large. Avec huit petites courbes, il mesure environ {tour(RAY.E1)} cm. Avec les
        courbes courtes LILLABO, il en faut seize.
      </p>
      <h2>Les cotes des rails</h2>
      <p>
        Pour reconnaître un rail sans marque, mesure sa longueur sans compter le tenon. Le rayon d’une courbe
        se mesure au milieu de la voie.
      </p>
      <div className="defile">
        <table>
          <thead>
            <tr>
              <th scope="col">Marque</th>
              <th scope="col">Rail</th>
              <th scope="col">Cote</th>
              <th scope="col">Fiabilité</th>
            </tr>
          </thead>
          <tbody>
            {COTES.map((q) => (
              <tr key={q.id}>
                <td>{MARQUES[q.brand]}</td>
                <td>{q.name}</td>
                <td>
                  {RAYON(q)
                    ? `rayon ${q.radius} mm, ${nombre(q.angle!).replace(',0', '')}°`
                    : `${q.length} mm`}
                </td>
                <td>{q.confidence === 'sourcé' ? 'publiée' : 'estimée'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Sources</h2>
      <ul>
        {SOURCES.map((k) => (
          <li key={k}>
            <a href={REFERENCES[k].url}>{REFERENCES[k].title}</a>
          </li>
        ))}
      </ul>
      <p>
        Relevé du{' '}
        <time dateTime={catalogue.date}>
          {new Date(catalogue.date).toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })}
        </time>
        . Les cotes marquées « estimée » sont calculées ou relevées sur photo.
      </p>
      <Appel href="/circuits/">Voir les circuits</Appel>
    </Page>
  );
}
function Mentions({ mentions: m, ...p }: Commun & { mentions: Infos }) {
  const val = (k: Champ) => m[k] || <mark>À compléter : {CHAMPS[k]}</mark>,
    contact = m.CONTACT ? <a href={`mailto:${m.CONTACT}`}>{m.CONTACT}</a> : val('CONTACT'),
    jours = +m.JOURNAUX_JOURS;
  return (
    <Page
      {...p}
      url={MENTIONS}
      titre={`Mentions légales et vie privée | ${NOM}`}
      description={`Qui édite et héberge ${NOM}, ce qui reste sur ton appareil et les marques citées.`}
      img={image(CIRCUITS[0])}
      fil={[['Mentions légales', MENTIONS]]}
    >
      <h1>Mentions légales et vie privée</h1>
      <p className="chapo">
        {NOM} est gratuit, sans compte et sans publicité. Ton bac reste enregistré sur ton appareil.
      </p>
      <h2>Qui édite ce site ?</h2>
      <p>
        {NOM} est édité par un particulier, à titre non professionnel. Comme le permet l’article 1-1 de la loi
        n° 2004-575 du 21 juin 2004, son identité n’est pas publiée ici : il l’a communiquée à l’hébergeur.
      </p>
      <p>Contact : {contact}</p>
      <h2>Qui héberge ce site ?</h2>
      <p>
        {val('HEBERGEUR_NOM')}
        <br />
        {val('HEBERGEUR_ADRESSE')}
        <br />
        Téléphone : {val('HEBERGEUR_TEL')}
      </p>
      <h2>Les marques citées</h2>
      <p>
        {NOM} n’est ni affilié à BRIO, IKEA ou Lidl, ni approuvé ou financé par eux. Il n’a pas non plus de
        lien avec les vendeurs des autres jouets cités. BRIO, LILLABO (IKEA), LUPILU (Lidl) et WOOD N PLAY
        appartiennent à leurs propriétaires. Leurs noms servent seulement à dire quels rails et quels coffrets
        vont dans un circuit.
      </p>
      <h2>Ce qui reste sur ton appareil</h2>
      <p>
        Ton bac, tes trains avec leurs photos, la tranche d’âge choisie pour les missions et les circuits que
        tu construis ou inventes sont enregistrés dans le navigateur de ton appareil. {NOM} ne les envoie pas
        au serveur. Un circuit que tu as construit ne quitte ton appareil que si tu le partages toi-même, et
        le partage ne contient ni ton bac ni tes trains. L’application y garde aussi une copie de ses propres
        fichiers, pour marcher sans connexion.
      </p>
      <p>
        Les missions sont lues par une voix déjà installée sur ton appareil. L’application n’utilise pas les
        voix en ligne que certains navigateurs proposent.
      </p>
      <p>
        Cet enregistrement sert seulement à faire marcher l’application. Il n’y a ni cookie, ni mesure
        d’audience, ni publicité, donc pas de bandeau à accepter. Pour tout effacer, supprime les données de
        ce site dans les réglages de ton navigateur.
      </p>
      <h2>Ce que le serveur reçoit</h2>
      <p>
        Pour envoyer une page, le serveur reçoit l’adresse IP de ton appareil, comme sur tout site.{' '}
        {!m.JOURNAUX_JOURS ? (
          <>Conservation : {val('JOURNAUX_JOURS')}.</>
        ) : jours ? (
          <>
            Il la garde au plus {jours} jour{jours > 1 && 's'} dans un journal technique, avec la page
            demandée et l’heure, pour repérer les pannes et les attaques. C’est l’intérêt légitime de
            l’éditeur, et seuls lui et l’hébergeur peuvent y accéder.
          </>
        ) : (
          <>L’éditeur ne la garde dans aucun journal.</>
        )}
      </p>
      <p>
        Tu peux demander à voir, corriger ou effacer les données qui te concernent, ou t’opposer à leur usage,
        en écrivant à l’adresse de contact. Si la réponse ne te convient pas, tu peux adresser une plainte à
        la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.
      </p>
      <h2>Les circuits et les cotes</h2>
      <p>
        Les circuits sont vérifiés par calcul, pas tous montés en vrai, et certaines cotes sont estimées. Une
        erreur à signaler ? Écris à l’adresse de contact.
      </p>
    </Page>
  );
}
function Perdue(p: Commun) {
  return (
    <Page {...p} noindex titre={`Page introuvable | ${NOM}`} description="Cette page n’existe pas.">
      <h1>Fin de la voie</h1>
      <p className="chapo">Cette page n’existe pas ou a changé d’adresse.</p>
      <Appel href="/circuits/">Voir tous les circuits</Appel>
    </Page>
  );
}
// Contenu de l'accueil avant le démarrage de l'application, qui le remplace.
const Accueil = () => (
  <main className="attente">
    <h1>Tortillard, des circuits de train en bois avec les rails que tu as déjà</h1>
    <p>
      Indique tes coffrets BRIO, LILLABO, LUPILU ou WOOD N PLAY et tes rails d’occasion. Tortillard montre les
      circuits que tu peux monter, avec le plan, l’ordre de montage, la place à prévoir et des idées de jeu
      selon l’âge. C’est gratuit et sans compte.
    </p>
    <ul>
      <li>
        <a href="/circuits/">Les {CIRCUITS.length} plans de circuits</a>
      </li>
      <li>
        <a href="/coffrets/">Que construire avec ton coffret</a>
      </li>
      <li>
        <a href={GUIDE}>Les rails BRIO, LILLABO et LUPILU sont-ils compatibles ?</a>
      </li>
    </ul>
  </main>
);
const TeteAccueil = ({ site }: { site: string }) => (
  <>
    <link rel="canonical" href={site + '/'} />
    <meta property="og:url" content={site + '/'} />
    <meta property="og:image" content={site + image(CIRCUITS[0])} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <Json d={{ '@type': 'WebSite', name: NOM, url: site + '/', inLanguage: 'fr' }} />
    <Json
      d={{
        '@type': 'WebApplication',
        name: NOM,
        url: site + '/',
        inLanguage: 'fr',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Tout navigateur récent',
        description: 'Trouve des circuits de train en bois à monter avec les rails que tu possèdes.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      }}
    />
  </>
);

export function pages({ site, css, mentions }: Commun & { mentions: Infos }) {
  const p = { site, css },
    html = (e: ReactElement) => '<!doctype html>' + renderToStaticMarkup(e),
    indexees: Record<string, string> = {
      '/circuits/': html(<Liste {...p} />),
      ...Object.fromEntries(CIRCUITS.map((c) => [chemin(c), html(<Circuit c={c} {...p} />)])),
      '/coffrets/': html(<Coffrets {...p} />),
      [GUIDE]: html(<Guide {...p} />),
      [MENTIONS]: html(<Mentions mentions={mentions} {...p} />),
    };
  return {
    indexees,
    perdue: html(<Perdue {...p} />),
    accueil: renderToStaticMarkup(<Accueil />),
    tete: site ? renderToStaticMarkup(<TeteAccueil site={site} />) : '',
    images: CIRCUITS.map((c): [string, Modele] => [image(c), c]),
  };
}
