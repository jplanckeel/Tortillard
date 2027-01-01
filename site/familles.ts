// Pièces rangées par famille et produits par marque, pour les pages /pieces/ et /marques/.
// Toute nouvelle pièce de NAMES doit entrer dans une famille : un test le vérifie.
import { CIRCUITS, PRODUITS } from '../shared/data.ts';
import '../shared/geometry.ts';
import type { Circuit, Code, Produit } from '../shared/types.ts';
import { slug } from './contenu.ts';

export interface Famille {
  id: string;
  nom: string;
  titre: string; // début du titre de la page, suivi des marques qui vendent ces pièces
  codes: Code[];
  montre: Code[]; // pièces dessinées sur l'image de la page
  chapo: string;
  conseils: [titre: string, texte: string][];
  fond: string;
}
export const FAMILLES: Famille[] = [
  {
    id: 'rails-droits',
    nom: 'Rails droits',
    titre: 'Rails droits de train en bois',
    codes: ['D', 'A', 'A1', 'A2', 'A3', 'D4', 'P', 'K1', 'RJ'],
    montre: ['D', 'A', 'A1', 'A2', 'K1', 'P'],
    chapo:
      'Les rails droits BRIO existent surtout en 21,6, 14,4, 10,8 et 5,4 cm. Ceux de LUPILU sont presque identiques. LILLABO a ses propres longueurs, de 5 à 24 cm.',
    conseils: [
      [
        'Comment reconnaître un rail droit ?',
        'Mesure-le d’un bord à l’autre, sans compter le tenon rond qui dépasse. Compare ensuite avec les longueurs ci-dessus.',
      ],
      [
        'À quoi servent les petits droits ?',
        'Ils rattrapent l’écart quand une boucle se referme presque. Un mini droit suffit souvent à relier les deux derniers rails.',
      ],
    ],
    fond: '#FFD02E',
  },
  {
    id: 'rails-courbes',
    nom: 'Rails courbes',
    titre: 'Rails courbes de train en bois',
    codes: ['E', 'E1', 'EC', 'EE', 'E2', 'KP'],
    montre: ['E', 'E1', 'EC', 'EE', 'E2'],
    chapo:
      'Il faut 8 courbes de 45° pour faire un cercle, en grande ou en petite taille. La courbe courte LILLABO ne tourne que de 22,5° : il en faut 16.',
    conseils: [
      [
        'Grande ou petite courbe ?',
        'Un cercle de grandes courbes BRIO mesure environ 45 cm de large, et un cercle de petites courbes environ 26 cm. Les petites font tenir un circuit sur une table basse.',
      ],
      [
        'Peut-on mélanger les deux tailles ?',
        'Oui, à condition de garder la même taille pour deux virages opposés. Sinon, la boucle risque de ne plus se refermer.',
      ],
    ],
    fond: '#8FD3FF',
  },
  {
    id: 'aiguillages',
    nom: 'Aiguillages',
    titre: 'Aiguillages de train en bois',
    codes: 'L M L1 M1 O1 P1 YD YA YB YC I3 J3 Q5 T F0 F1 F2 K2 ES'.split(' '),
    montre: ['L', 'M', 'YB', 'T', 'I3', 'F1'],
    chapo:
      'Un aiguillage sépare la voie en deux ou plus. Pour que la seconde voie revienne sur la première, il en faut deux : un au départ et un à l’arrivée.',
    conseils: [
      [
        'Pourquoi les aiguillages vont-ils par paires ?',
        'Leurs bouts ne sont pas pareils : celui du départ et celui de l’arrivée ont leurs tenons et leurs trous inversés. Avec deux aiguillages identiques, il faut souvent un adaptateur.',
      ],
      [
        'Que faire avec un seul aiguillage ?',
        'Une voie de garage. La voie secondaire s’arrête sur un butoir, et un wagon peut y attendre.',
      ],
      [
        'Et chez LILLABO ?',
        'Les branches en Y mesurent 14,6 cm et n’ont pas de partie mobile. C’est l’enfant qui pousse le train du bon côté.',
      ],
    ],
    fond: '#C9B2FF',
  },
  {
    id: 'croisements',
    nom: 'Croisements',
    titre: 'Croisements de rails en bois',
    codes: ['H', 'H2', 'XT', 'X4'],
    montre: ['H', 'H2', 'XT', 'X4'],
    chapo:
      'Un croisement laisse deux voies se couper à plat, sans pont. C’est la pièce qui permet de faire un huit avec peu de rails.',
    conseils: [
      [
        'Croisement ou aiguillage ?',
        'Sur un croisement à 90°, le train va tout droit. Sur une double courbe tangente, deux courbes se touchent et le train peut passer de l’une à l’autre.',
      ],
      [
        'Comment jouer à deux ?',
        'Chacun conduit un train et un joueur fait le feu. C’est l’occasion d’inventer une règle de priorité.',
      ],
    ],
    fond: '#FF7A59',
  },
  {
    id: 'ponts-et-rampes',
    nom: 'Ponts et rampes',
    titre: 'Ponts et rampes de train en bois',
    codes: 'N N1 RS VI PL PS PC PA PX PW PI'.split(' '),
    montre: ['N', 'PS', 'PA', 'PC', 'PX', 'PW'],
    chapo:
      'Un pont demande presque toujours deux rampes, une pour monter et une pour descendre. Chez BRIO, une rampe mesure 21,6 cm et monte d’environ 6,4 cm.',
    conseils: [
      [
        'Quelle place faut-il pour un pont ?',
        'Le pont levant BRIO mesure 66,5 cm avec ses rampes et le double pont suspendu 113 cm. Le côté opposé du circuit doit avoir la même longueur pour que la boucle se referme.',
      ],
      [
        'Comment passer une voie sous le pont ?',
        'La voie du bas se pose entre les deux rampes, là où le pont est au plus haut. On peut aussi y mettre une rivière ou une route.',
      ],
    ],
    fond: '#FFC2E2',
  },
  {
    id: 'tunnels',
    nom: 'Tunnels',
    titre: 'Tunnels de train en bois',
    codes: ['TU'],
    montre: ['TU'],
    chapo:
      'Un tunnel se pose par-dessus les rails déjà montés. Il ne change pas le tracé, on peut donc l’ajouter à n’importe quel circuit.',
    conseils: [
      [
        'Où poser le tunnel ?',
        'Sur une ligne droite, c’est le plus simple. Vérifie que le train passe avec son chargement avant de lancer la partie.',
      ],
      [
        'À quoi jouer avec un tunnel ?',
        'Cache une figurine dedans et demande qui va ressortir. Les plus petits adorent attendre le train à la sortie.',
      ],
    ],
    fond: '#4CCB83',
  },
  {
    id: 'gares',
    nom: 'Gares',
    titre: 'Gares de train en bois',
    codes: ['GA', 'GB'],
    montre: ['GA', 'GB'],
    chapo:
      'Il y a deux sortes de gares. Certaines ont un rail dans leur quai et font partie de la boucle. Les autres se posent à côté de la voie.',
    conseils: [
      [
        'Comment placer une gare avec un rail intégré ?',
        'Compte son quai comme un rail droit. La gare LUPILU de 23 pièces remplace un droit d’environ 21,5 cm, une longueur estimée sur photo.',
      ],
      [
        'Où mettre la gare ?',
        'Dans la plus longue ligne droite, pour que tout le train tienne devant le quai.',
      ],
    ],
    fond: '#FFD02E',
  },
  {
    id: 'depots-et-plaques-tournantes',
    nom: 'Dépôts et plaques tournantes',
    titre: 'Dépôts et plaques tournantes de train en bois',
    codes: ['RO', 'RB', 'GG', 'TQ'],
    montre: ['RO', 'TQ', 'RB', 'GG'],
    chapo:
      'Le dépôt range les locomotives, la plaque tournante les oriente vers la bonne voie. Les deux se placent au bout d’une voie ou au centre du circuit.',
    conseils: [
      [
        'Combien de voies a une plaque tournante ?',
        'Chez BRIO, la plaque mécanique (33361) a 6 voies et celle avec personnage (33476) en a 7.',
      ],
      [
        'Comment la relier au circuit ?',
        'Pars d’un aiguillage : la voie secondaire mène à la plaque, et chaque autre sortie devient une place de parking.',
      ],
    ],
    fond: '#8FD3FF',
  },
  {
    id: 'grues-et-chargement',
    nom: 'Grues et chargement',
    titre: 'Grues et chargement pour train en bois',
    codes: ['GR', 'QC', 'EN'],
    montre: ['GR', 'QC', 'EN'],
    chapo:
      'Une grue ou une station de chargement donne un but au trajet : le train apporte quelque chose et repart chargé. Elle se pose au bord de la voie ou au-dessus.',
    conseils: [
      [
        'Où poser la grue ?',
        'Le long d’un rail droit, avec un peu de place autour pour les mains et les chargements.',
      ],
      [
        'À quoi jouer ?',
        'Un enfant commande un chargement, l’autre le livre. Deux grues, une au départ et une à l’arrivée, évitent les disputes.',
      ],
    ],
    fond: '#C9B2FF',
  },
  {
    id: 'passages-a-niveau-et-signaux',
    nom: 'Passages à niveau et signaux',
    titre: 'Passages à niveau et signaux de train en bois',
    codes: ['PN', 'PN1', 'SI', 'PO'],
    montre: ['PN', 'PN1', 'SI', 'PO'],
    chapo:
      'Le passage à niveau remplace un rail droit et laisse une route traverser la voie. Le signal et le poste d’aiguillage se posent à côté.',
    conseils: [
      [
        'Quel rail droit le passage à niveau remplace-t-il ?',
        'Compare sa longueur à celles de tes rails avant de démonter la boucle. Celui du coffret LUPILU Chantier mesure environ 15 cm, estimés sur photo.',
      ],
      ['À quoi jouer ?', 'Un joueur conduit le train, un autre une petite voiture. Qui doit attendre ?'],
    ],
    fond: '#FF7A59',
  },
  {
    id: 'adaptateurs-et-butoirs',
    nom: 'Adaptateurs et butoirs',
    titre: 'Adaptateurs et butoirs pour rails en bois',
    codes: ['B2', 'C2', 'BU', 'RA'],
    montre: ['B2', 'C2', 'BU', 'RA'],
    chapo:
      'Un adaptateur relie deux rails dont les bouts sont pareils, deux tenons ou deux trous. Un butoir ferme une voie de garage.',
    conseils: [
      [
        'Quel adaptateur choisir ?',
        'Entre deux trous, prends l’adaptateur à 2 tenons. Entre deux tenons, prends celui à 2 trous. Les deux mesurent entre 5 et 6 cm.',
      ],
      [
        'À quoi sert la rampe d’accès au sol ?',
        'Elle fait descendre le train des rails vers le tapis, ou monter une petite voiture sur la voie.',
      ],
    ],
    fond: '#FFC2E2',
  },
  {
    id: 'batiments-et-decors',
    nom: 'Bâtiments et décors',
    titre: 'Bâtiments et décors pour train en bois',
    codes: 'CA ET PG PK SE VO SS FU AV BA FE DN TE RV DI'.split(' '),
    montre: ['CA', 'ET', 'PK', 'VO', 'FE', 'AV'],
    chapo:
      'Caserne, étable, parking, volcan ou ferry : ces décors se posent autour du circuit, qui se monte aussi sans eux.',
    conseils: [
      [
        'Par quoi commencer ?',
        'Par ce que l’enfant aime déjà : pompiers, ferme ou dinosaures. Un seul décor suffit à lancer une histoire.',
      ],
      [
        'Quelle place prévoir ?',
        'Garde au moins 50 cm de chaque côté du circuit pour s’asseoir, et pose les grands bâtiments à l’intérieur de la boucle.',
      ],
    ],
    fond: '#4CCB83',
  },
];
export const cheminFamille = (f: Famille) => `/pieces/${f.id}/`;
export const imageFamille = (f: Famille) => `/images/pieces/${f.id}.png`;
export const famillesDe = (c: Circuit) => FAMILLES.filter((f) => f.codes.some((k) => c.need[k]));
export const circuitsAvec = (f: Famille) =>
  CIRCUITS.filter((c) => f.codes.some((k) => c.need[k])).sort((a, b) => a.pieces.length - b.pieces.length);
// Les produits les plus ciblés d'abord : un coffret de 70 pièces passe après un lot d'aiguillages.
export const produitsAvec = (f: Famille) =>
  PRODUITS.filter((p) => f.codes.some((k) => p.p[k])).sort(
    (a, b) =>
      +(a.c === 'coffrets') - +(b.c === 'coffrets') || Object.keys(a.p).length - Object.keys(b.p).length,
  );

export const MARQUES = ['BRIO', 'LILLABO', 'LUPILU'];
export const cheminMarque = (m: string) => `/marques/${slug(m)}/`;
// « Autre » n'est pas un nom de marque : pour ces coffrets, elle est au début du nom.
export const marque = (p: Produit): [marque: string, nom: string] => {
  const [, m, n] = p.b === 'Autre' ? /^([A-Z ]+) (.+)$/.exec(p.n) || [] : [];
  return m ? [m, n] : [p.b, p.n];
};
