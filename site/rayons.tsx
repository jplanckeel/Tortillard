// Pages par famille de pièces, par marque et sur les trains. Elles répondent à « aiguillage brio », « train lupilu »…
import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import donnees from '../catalogue/trains.json';
import { ACC, CIRCUITS, NAMES, PRODUITS, SETS, TRAINS as MODELES, mesure } from '../shared/data.ts';
import { GENRES } from '../shared/extensions.ts';
import { icon } from '../shared/geometry.ts';
import type { Code, Produit } from '../shared/types.ts';
import { Rail } from '../src/Feuille.tsx';
import { Portrait } from '../src/Trains.tsx';
import { Appel, Cartes, GUIDE, PIECES, Page, TRAINS, type Commun } from './cadre.tsx';
import { NOM, faisables, nombre } from './contenu.ts';
import { COTES, NOMS, RAYON } from './cotes.ts';
import {
  FAMILLES,
  MARQUES,
  cheminFamille,
  cheminMarque,
  circuitsAvec,
  imageFamille,
  marque,
  produitsAvec,
  type Famille,
} from './familles.ts';

interface FicheTrain {
  brand: string;
  ref: string;
  name: string;
  power: string;
  note: string | null;
}
const LISTE_TRAINS: FicheTrain[] = donnees.trains;
const MARCHE: Record<string, string> = {
  pile: 'à piles',
  rechargeable: 'rechargeable',
  tele: 'télécommandé',
  pousser: 'à pousser',
};
const IMAGE_TRAINS = '/images/trains.png';
const imageMarque = (m: string) => `/images/marques/${m.toLowerCase()}.png`;
const COULEURS: Record<string, [fond: string, texte: string]> = {
  BRIO: ['#FF7A59', '#2A1036'],
  LILLABO: ['#FFD02E', '#2A1036'],
  LUPILU: ['#8FD3FF', '#2A1036'],
};

// « Aiguillage en T » devient « aiguillage en T ».
const petit = (t: string) => t[0].toLowerCase() + t.slice(1);
// Contenu d'un produit. Dans un coffret ou un gros lot, seules les pièces de la famille sont citées.
const contenu = (p: Produit, codes?: Code[]) => {
  const cible = codes && (p.c === 'coffrets' || Object.keys(p.p).length > 3),
    l = Object.entries(p.p)
      .filter(([k]) => !cible || codes.includes(k))
      .map(([k, n]) => `${n} ${petit(NAMES[k][n > 1 ? 1 : 0])}`);
  return [(cible ? 'dont ' : '') + l.join(', '), !cible && p.note, p.estime && 'contenu en partie estimé']
    .filter(Boolean)
    .join(', ');
};
// Sur téléphone, `fiches` empile les cases de chaque ligne.
const Tableau = ({ tetes, lignes }: { tetes: string[]; lignes: ReactNode[][] }) => (
  <div className="defile">
    <table className="fiches">
      <thead>
        <tr>
          {tetes.map((t) => (
            <th key={t} scope="col">
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map((l, i) => (
          <tr key={i}>
            {l.map((c, k) => (
              <td key={k}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
const Figures = ({ codes }: { codes: Code[] }) => (
  <ul className="figures">
    {codes.map((k) => {
      const m = mesure(k);
      return (
        <li key={k}>
          <Rail k={k} icone={icon(k)} l={150} h={90} />
          <strong>{NAMES[k][0]}</strong>
          {m !== 'Accessoire' && <span>{m}</span>}
        </li>
      );
    })}
  </ul>
);

function PageFamille({ f, ...p }: Commun & { f: Famille }) {
  const produits = produitsAvec(f),
    circuits = circuitsAvec(f),
    n = circuits.length;
  return (
    <Page
      {...p}
      url={cheminFamille(f)}
      titre={`${f.titre} : références ${MARQUES.filter((m) => produits.some((q) => q.b === m)).join(', ')}`}
      description={f.chapo}
      img={imageFamille(f)}
      fond={f.fond}
      fil={[
        ['Pièces', PIECES],
        [f.nom, cheminFamille(f)],
      ]}
    >
      <h1>{f.nom}</h1>
      <p className="chapo">{f.chapo}</p>
      <img
        className="vue"
        src={imageFamille(f)}
        alt={`${f.nom} de train en bois : ${f.montre.map((k) => petit(NAMES[k][0])).join(', ')}`}
        width="1200"
        height="630"
      />
      <h2>Les modèles</h2>
      <Figures codes={f.codes} />
      <h2>Chez BRIO, LILLABO et LUPILU</h2>
      <Tableau
        tetes={['Produit', 'Référence', 'Contenu']}
        lignes={produits.map((q) => {
          const [m, nom] = marque(q);
          return [
            <>
              {MARQUES.includes(m) ? <a href={cheminMarque(m)}>{m}</a> : m} {nom}
            </>,
            q.ref,
            contenu(q, f.codes),
          ];
        })}
      />
      <p>
        Contenus relevés sur les sites des marques et des vendeurs. Un produit peut ne plus être vendu neuf :
        sa référence aide alors à le chercher d’occasion.
      </p>
      {f.conseils.map(([t, d]) => (
        <section key={t}>
          <h2>{t}</h2>
          <p>{d}</p>
        </section>
      ))}
      {n > 0 && (
        <>
          <h2>{n > 1 ? `${n} circuits qui s’en servent` : 'Un circuit qui s’en sert'}</h2>
          <Cartes liste={circuits.slice(0, 6)} />
          {n > 6 && <Appel href="/circuits/">Voir tous les circuits</Appel>}
        </>
      )}
    </Page>
  );
}
function PagePieces(p: Commun) {
  return (
    <Page
      {...p}
      url={PIECES}
      titre="Pièces de train en bois : rails, aiguillages, ponts, gares"
      description={`Les ${Object.keys(NAMES).length} sortes de rails et d’accessoires de train en bois, avec les références BRIO, LILLABO et LUPILU et les circuits où les poser.`}
      img={imageFamille(FAMILLES[2])}
      fil={[['Pièces', PIECES]]}
    >
      <h1>Les pièces de train en bois</h1>
      <p className="chapo">
        À quoi sert chaque pièce, comment la reconnaître, sous quelle référence la trouver et dans quel
        circuit la poser.
      </p>
      <ul className="cartes">
        {FAMILLES.map((f) => (
          <li key={f.id}>
            <a href={cheminFamille(f)}>
              <img
                src={imageFamille(f)}
                alt={`${f.nom} de train en bois`}
                width="1200"
                height="630"
                loading="lazy"
              />
              <strong>{f.nom}</strong>
              <span>{produitsAvec(f).length} produits et coffrets</span>
            </a>
          </li>
        ))}
      </ul>
      <h2>Par marque</h2>
      <ul>
        {MARQUES.map((m) => (
          <li key={m}>
            <a href={cheminMarque(m)}>Rails et trains {m}</a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

const TEXTES: Record<string, { chapo: string; melange: string; longueurs: string }> = {
  BRIO: {
    chapo:
      'Les rails BRIO servent de repère aux autres marques : 4 cm de large, des droits de 5,4 à 21,6 cm et deux tailles de courbes.',
    melange:
      'LUPILU se branche sur BRIO, d’après Lidl. LILLABO a presque les mêmes grandes courbes, mais son raccord est un peu plus court et peut coincer.',
    longueurs:
      'Les longueurs se combinent : deux droits courts valent un grand droit, et deux mini droits valent un droit court. Les rayons sont mesurés au milieu de la voie.',
  },
  LILLABO: {
    chapo:
      'LILLABO est la gamme de trains en bois d’IKEA. Elle tient en peu de références : un train de base, un lot de rails, un pont et un circuit de 50 pièces.',
    melange:
      'Les grandes courbes LILLABO ont le même rayon que celles de BRIO à 3 mm près. Le col du tenon mesure 11 mm contre 12 mm chez BRIO : certains raccords coincent, et les avis sont partagés.',
    longueurs:
      'Attention à la courbe courte : elle tourne de 22,5°, la moitié d’une courbe BRIO ou LUPILU. Il en faut deux pour remplacer une grande courbe.',
  },
  LUPILU: {
    chapo:
      'LUPILU est la marque de jouets de Lidl. Ses rails en bois ont presque les mêmes longueurs que ceux de BRIO, et ses coffrets reviennent par périodes en magasin.',
    melange:
      'Lidl annonce que ses rails et ses trains vont avec les circuits en bois du commerce. Les écarts avec BRIO sont de quelques millimètres, et le jeu entre les rails les absorbe.',
    longueurs:
      'Lidl publie les longueurs des droits. Les rayons des courbes sont estimés d’après ses photos, il peut donc manquer quelques millimètres.',
  },
};
function PageMarque({ m, ...p }: Commun & { m: string }) {
  const t = TEXTES[m],
    cotes = COTES.filter((q) => NOMS[q.brand] === m),
    produits = PRODUITS.filter((q) => q.b === m),
    trains = LISTE_TRAINS.filter((q) => q.brand === m),
    sets = SETS.filter((s) => s.n.startsWith(m + ' ')),
    circuits = CIRCUITS.filter((c) => sets.some((s) => faisables(s).includes(c))).sort(
      (a, b) => a.pieces.length - b.pieces.length,
    ),
    [fond, texte] = COULEURS[m];
  return (
    <Page
      {...p}
      url={cheminMarque(m)}
      titre={`Train en bois ${m} : rails, dimensions, références et circuits`}
      description={`${t.chapo} ${produits.length} références et ${trains.length} trains, avec les circuits à monter.`}
      img={imageMarque(m)}
      fond={fond}
      texte={texte}
      fil={[
        ['Pièces', PIECES],
        [m, cheminMarque(m)],
      ]}
    >
      <h1>Trains et rails en bois {m}</h1>
      <p className="chapo">{t.chapo}</p>
      <p>
        {NOM} n’est pas le site de la marque et ne vend rien. Cette page aide à reconnaître ses pièces et à
        trouver quoi construire avec.
      </p>
      <Appel>Voir les circuits que mes rails permettent</Appel>
      <h2>Quelles sont les dimensions des rails {m} ?</h2>
      <Tableau
        tetes={['Rail', 'Cote', 'Fiabilité']}
        lignes={cotes.map((q) => [
          q.name,
          RAYON(q) ? `rayon ${q.radius} mm, ${nombre(q.angle!).replace(',0', '')}°` : `${q.length} mm`,
          q.confidence === 'sourcé' ? 'publiée' : 'estimée',
        ])}
      />
      <p>{t.longueurs}</p>
      <h2>Avec quelles marques les mélanger ?</h2>
      <p>
        {t.melange} <a href={GUIDE}>Comparer les trois marques</a>.
      </p>
      {Object.entries(GENRES).map(([g, nom]) => {
        const l = produits.filter((q) => q.c === g);
        return (
          l.length > 0 && (
            <section key={g}>
              <h2>
                {nom} {m}
              </h2>
              <Tableau
                tetes={['Produit', 'Référence', 'Contenu']}
                lignes={l.map((q) => [q.n, q.ref, contenu(q)])}
              />
            </section>
          )
        );
      })}
      <h2>Trains {m}</h2>
      <ul>
        {trains.slice(0, 8).map((q) => (
          <li key={q.ref}>
            {q.name} ({q.ref}), {MARCHE[q.power]}
          </li>
        ))}
      </ul>
      <p>
        <a href={`${TRAINS}#${m.toLowerCase()}`}>
          {trains.length > 8 ? `Voir les ${trains.length} trains ${m}` : `Piles et fonctions des trains ${m}`}
        </a>
      </p>
      {circuits.length > 0 && (
        <>
          <h2>Que construire avec un seul coffret {m} ?</h2>
          <Cartes liste={circuits.slice(0, 9)} />
        </>
      )}
    </Page>
  );
}

const DESSINES = MODELES.filter((t) => t.b === 'LUPILU');
function PageTrains(p: Commun) {
  return (
    <Page
      {...p}
      url={TRAINS}
      titre="Trains et locomotives pour rails en bois : BRIO, LILLABO, LUPILU"
      description={`${LISTE_TRAINS.length} trains pour rails en bois, à piles, télécommandés ou à pousser, avec leurs références, leurs piles et ce qui va ensemble.`}
      img={IMAGE_TRAINS}
      fond="#4CCB83"
      fil={[['Trains', TRAINS]]}
    >
      <h1>Quel train pour des rails en bois ?</h1>
      <p className="chapo">
        À pousser, à piles, rechargeable ou télécommandé : voici {LISTE_TRAINS.length} trains et wagons BRIO,
        LILLABO et LUPILU, avec leur référence. Les rails des trois marques ont la même largeur, 4 cm.
      </p>
      <Appel>Faire rouler un train sur un circuit</Appel>
      <h2>À piles, télécommandé ou à pousser ?</h2>
      <ul>
        <li>
          <b>À pousser :</b> l’enfant décide de tout, et les wagons s’accrochent par des aimants. C’est le
          plus simple pour commencer.
        </li>
        <li>
          <b>À piles :</b> le train tourne seul pendant que l’enfant joue autour du circuit. Beaucoup avancent
          et reculent.
        </li>
        <li>
          <b>Télécommandé :</b> on le dirige et on l’arrête à distance, par exemple devant la gare. Les trains
          LUPILU télécommandés ont deux fréquences, pour en conduire deux à la fois.
        </li>
      </ul>
      <h2>Un train d’une marque roule-t-il sur les rails d’une autre ?</h2>
      <p>
        Lidl annonce que ses trains LUPILU vont sur les rails en bois du commerce. BRIO et IKEA ne parlent que
        de leur propre gamme. Les rainures de leurs rails ont pourtant presque le même écart : 26 mm chez BRIO
        et 25,7 mm chez LILLABO. <a href={GUIDE}>Voir aussi la compatibilité des rails</a>.
      </p>
      <h2>Un train à piles monte-t-il un pont ?</h2>
      <p>
        Les fiches que nous avons lues ne le disent pas. Essaie d’abord la locomotive seule, puis ajoute les
        wagons un par un.{' '}
        <a href={cheminFamille(FAMILLES.find((f) => f.id === 'ponts-et-rampes')!)}>
          Voir les ponts et rampes
        </a>
        .
      </p>
      {MARQUES.map((m) => (
        <section key={m} id={m.toLowerCase()}>
          <h2>Trains {m}</h2>
          {m === 'LUPILU' && (
            <ul className="figures trains">
              {DESSINES.map((t) => (
                <li key={t.id}>
                  <Portrait t={t} />
                  <strong>{t.n}</strong>
                </li>
              ))}
            </ul>
          )}
          <Tableau
            tetes={['Train', 'Référence', 'Fonctionnement']}
            lignes={LISTE_TRAINS.filter((t) => t.brand === m).map((t) => [
              t.name,
              t.ref,
              [MARCHE[t.power], t.note].filter(Boolean).join(', '),
            ])}
          />
          <p>
            <a href={cheminMarque(m)}>Rails et extensions {m}</a>
          </p>
        </section>
      ))}
      <h2>Sources</h2>
      <ul>
        {Object.values(donnees.sources).map((s) => (
          <li key={s.url}>
            <a href={s.url}>{s.title}</a>
          </li>
        ))}
      </ul>
      <p>
        Relevé du <time dateTime={donnees.date}>1er janvier 2027</time>. Les dessins sont les nôtres, pas ceux
        des marques.
      </p>
    </Page>
  );
}

// Image de partage sans texte : jusqu'à six dessins sur un tapis blanc.
function planche(dessins: ((l: number, h: number) => ReactElement)[], fond: string) {
  const n = dessins.length,
    col = n > 4 ? 3 : n === 4 ? 2 : n,
    lig = Math.ceil(n / col),
    [l, h] = [1040 / col, 490 / lig];
  return renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill={fond} />
      <rect x="40" y="40" width="1120" height="550" rx="70" fill="#fff" />
      {dessins.map((d, i) => (
        <g key={i} transform={`translate(${80 + (i % col) * l + 20} ${70 + Math.floor(i / col) * h + 15})`}>
          {d(l - 40, h - 30)}
        </g>
      ))}
    </svg>,
  );
}
const rail = (k: Code) => (l: number, h: number) => <Rail k={k} icone={icon(k)} l={l} h={h} />;
// Les pièces les plus parlantes de la marque : celles de ses produits, sans répéter une forme.
const pieces = (m: string) => {
  const l = [...new Set(PRODUITS.filter((p) => p.b === m).flatMap((p) => Object.keys(p.p)))];
  return [...l.filter((k) => !ACC.includes(k)).slice(0, 3), ...l.filter((k) => ACC.includes(k)).slice(0, 3)];
};

export function rayons(p: Commun) {
  const pages: Record<string, ReactElement> = {
      [PIECES]: <PagePieces {...p} />,
      ...Object.fromEntries(FAMILLES.map((f) => [cheminFamille(f), <PageFamille key={f.id} f={f} {...p} />])),
      ...Object.fromEntries(MARQUES.map((m) => [cheminMarque(m), <PageMarque key={m} m={m} {...p} />])),
      [TRAINS]: <PageTrains {...p} />,
    },
    images: [string, string][] = [
      ...FAMILLES.map((f): [string, string] => [imageFamille(f), planche(f.montre.map(rail), f.fond)]),
      ...MARQUES.map((m): [string, string] => [imageMarque(m), planche(pieces(m).map(rail), COULEURS[m][0])]),
      [
        IMAGE_TRAINS,
        planche(
          DESSINES.map((t) => (l, h) => (
            <svg width={l} height={h}>
              <Portrait t={t} />
            </svg>
          )),
          '#4CCB83',
        ),
      ],
    ];
  return { pages, images };
}
