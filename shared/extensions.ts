// Extensions BRIO, LILLABO et LUPILU : pièces particulières et produits vendus à part.
// data.ts et geometry.ts s'en servent tous les deux : ce fichier ne les importe donc pas.
import type { Code, Produit, Quantites } from './types.ts';
import { trad } from './langue.ts';

// Un tronçon : droit, arc ou décalage. Une voie peut commencer par son départ [x, y, cap en degrés].
export type Troncon =
  ['l', longueur: number] | ['a', rayon: number, degres: number] | ['s', x: number, y: number];
export type Depart = [x: number, y: number, cap: number];
export type TraceVoie = [Depart | Troncon, ...Troncon[]];
export interface Dessin {
  voies?: TraceVoie[];
  pa?: string;
  pb?: string;
}
export type Speciale = [un: string, des: string, dessin: Dessin, taille?: string];

const l = (L: number): Troncon => ['l', L], // droit
  a = (R: number, d: number): Troncon => ['a', R, d], // arc, degrés positifs vers la gauche
  s = (x: number, y: number): Troncon => ['s', x, y]; // décalage en S
const voies = (...v: TraceVoie[]) => ({ voies: v });
const dessin = (pa: string, pb: string) => ({ pa, pb });
const DISQUE = 'M100 6A54 54 0 1 1 99.9 6Z';

// Rails, ponts et bâtiments qui ne sont pas dans les coffrets courants. geometry.ts sait poser T, XT, YB, YC, EC, D4, A3, B2 et C2.
// code : [singulier, pluriel, tracé ou dessin, taille à la règle si elle ne se déduit pas du tracé].
// Tracé : une liste par voie, avec un départ facultatif [x, y, cap en degrés]. Cotes en mm, voir catalogue/.
// Un code ne commence jamais par L ou M : ces lettres désignent les aiguillages des circuits.
export const SPECIALES: Record<Code, Speciale> = {
  D4: ['Très grand droit', 'Très grands droits', voies([l(240)])],
  A3: ['Droit de 7,2 cm', 'Droits de 7,2 cm', voies([l(72)])],
  B2: ['Adaptateur 2 tenons', 'Adaptateurs 2 tenons', voies([l(54)]), '5 à 6 cm de long'],
  C2: ['Adaptateur 2 trous', 'Adaptateurs 2 trous', voies([l(54)]), '5 à 6 cm de long'],
  EC: ['Demi-courbe', 'Demi-courbes', voies([a(200, 22.5)]), '7,8 cm d’un bout à l’autre'],
  XT: [
    'Double courbe tangente',
    'Doubles courbes tangentes',
    voies(
      [[-77.3, 15.4, -22.5], a(202, 45)],
      [[-77.3, -15.4, 22.5], a(202, -45)],
      [[-77.3, 15.4, -22.5], a(202, 22.5), a(202, -22.5)],
      [[-77.3, -15.4, 22.5], a(202, -22.5), a(202, 22.5)],
    ),
    '15,5 cm d’un bout à l’autre',
  ],
  H2: [
    'Croisement en biais',
    'Croisements en biais',
    voies([l(144)], [[21.1, -50.9, 45], l(144)]),
    '14,4 cm de long',
  ],
  T: [
    'Aiguillage en T',
    'Aiguillages en T',
    voies([l(216)], [a(108, -90)], [[216, 0, 180], a(108, 90)]),
    '21,6 cm de long',
  ],
  X4: [
    'Étoile à 4 directions',
    'Étoiles à 4 directions',
    voies(
      [l(216)],
      [[108, -108, 90], l(216)],
      [a(108, -90)],
      [a(108, 90)],
      [[216, 0, 180], a(108, 90)],
      [[216, 0, 180], a(108, -90)],
    ),
    '21,6 cm de long',
  ],
  YD: [
    'Aiguillage en Y départ',
    'Aiguillages en Y départ',
    voies([a(110, 45)], [a(110, -45)]),
    '8,4 cm par branche',
  ],
  YA: [
    'Aiguillage en Y arrivée',
    'Aiguillages en Y arrivée',
    voies([[0, 0, 180], a(110, 45)], [[0, 0, 180], a(110, -45)]),
    '8,4 cm par branche',
  ],
  YB: ['Branche en Y départ', 'Branches en Y départ', voies([s(146, 20)], [s(146, -20)]), '14,6 cm de long'],
  YC: [
    'Branche en Y arrivée',
    'Branches en Y arrivée',
    voies([[0, 0, 180], s(146, 20)], [[0, 0, 180], s(146, -20)]),
    '14,6 cm de long',
  ],
  I3: [
    'Aiguillage 3 voies départ',
    'Aiguillages 3 voies départ',
    voies([l(144)], [a(202, 45)], [a(202, -45)]),
    '14,4 cm de long',
  ],
  J3: [
    'Aiguillage 3 voies arrivée',
    'Aiguillages 3 voies arrivée',
    voies([[0, 0, 180], l(144)], [[0, 0, 180], a(202, 45)], [[0, 0, 180], a(202, -45)]),
    '14,4 cm de long',
  ],
  Q5: [
    'Aiguillage 5 voies',
    'Aiguillages 5 voies',
    voies([l(144)], [a(202, 45)], [a(202, -45)], [a(366, 22.5)], [a(366, -22.5)]),
    '14,4 cm de long',
  ],
  F0: ['Dédoublement centré', 'Dédoublements centrés', voies([s(150, 23)], [s(150, -23)]), '15 cm de long'],
  F1: ['Dédoublement décalé', 'Dédoublements décalés', voies([l(144)], [s(144, 46)]), '14,4 cm de long'],
  F2: [
    'Dédoublement 3 voies',
    'Dédoublements 3 voies',
    voies([l(144)], [s(144, 46)], [s(144, -46)]),
    '14,4 cm de long',
  ],
  K1: ['Double droit', 'Doubles droits', voies([l(216)], [[0, 46, 0], l(216)]), '21,6 cm de long'],
  K2: [
    'Double droit avec bretelle',
    'Doubles droits avec bretelle',
    voies([l(216)], [[0, 46, 0], l(216)], [s(216, 46)], [[0, 46, 0], s(216, -46)]),
    '21,6 cm de long',
  ],
  EE: [
    'Double grande courbe',
    'Doubles grandes courbes',
    voies([a(202, 45)], [[0, -46, 0], a(248, 45)]),
    '9,2 cm de large',
  ],
  E2: [
    'Double petite courbe',
    'Doubles petites courbes',
    voies([a(110, 45)], [[0, -46, 0], a(156, 45)]),
    '9,2 cm de large',
  ],
  N1: ['Rampe à 2 tenons', 'Rampes à 2 tenons', voies([s(210, 70)]), '21,6 cm de long'],
  RA: [
    'Rampe d’accès au sol',
    'Rampes d’accès au sol',
    dessin('M30 96L170 66V96Z', 'M30 96H170V104H30Z'),
    '5,4 à 6 cm de long',
  ],
  RS: ['Rampe en S', 'Rampes en S', voies([s(190, 60)]), 'Longueur non publiée'],
  KP: ['Courbe plastique', 'Courbes plastique', voies([a(110, 90)]), 'Longueur non publiée'],
  RJ: [
    'Rail de jeu',
    'Rails de jeu',
    { ...voies([l(150)]), pb: 'M40 -13H56V13H40ZM67 -13H83V13H67ZM94 -13H110V13H94Z' },
  ],
  ES: [
    'Échangeur de gare',
    'Échangeurs de gare',
    voies([l(300)], [[0, 60, 0], l(300)], [[60, 0, 0], s(180, 60)]),
    'Longueur non publiée',
  ],
  TQ: ['Plaque tournante', 'Plaques tournantes', dessin(DISQUE, 'M52 50H148V70H52Z'), 'Diamètre non publié'],
  PS: [
    'Pont suspendu',
    'Ponts suspendus',
    dessin(
      'M4 78H196V90H4ZM42 14H54V112H42ZM146 14H158V112H146Z',
      'M4 72Q26 60 45 18H51Q100 96 149 18H155Q174 60 196 72V78Q168 68 152 34Q100 112 48 34Q32 68 4 78Z',
    ),
    'Longueur non publiée',
  ],
  PC: [
    'Pont courbe',
    'Ponts courbes',
    dessin('M10 60Q100 6 190 60V76Q100 22 10 60ZM30 62H44V110H30ZM156 62H170V110H156Z', 'M92 42H108V110H92Z'),
    'Longueur non publiée',
  ],
  PA: [
    'Pont en arc',
    'Ponts en arc',
    dessin(
      'M6 84H194V98H6Z',
      'M14 84A86 74 0 0 1 186 84H174A74 62 0 0 0 26 84ZM62 34H70V84H62ZM96 22H104V84H96ZM130 34H138V84H130Z',
    ),
    'Longueur non publiée',
  ],
  PX: [
    'Pont catastrophe',
    'Ponts catastrophe',
    dessin(
      'M6 54H88L100 74L94 80L82 68H6ZM194 54H112L106 66L118 68H194ZM20 68H34V110H20ZM166 68H180V110H166Z',
      'M20 40H34V54H20ZM166 40H180V54H166Z',
    ),
    'Longueur non publiée',
  ],
  RO: [
    'Dépôt de trains',
    'Dépôts de trains',
    dessin(
      'M14 110V44H186V110Z',
      'M8 44L30 18H170L192 44ZM28 110V62H64V110ZM82 110V62H118V110ZM136 110V62H172V110Z',
    ),
    '27 × 21,5 cm chez LUPILU',
  ],
  RB: [
    'Grande rotonde',
    'Grandes rotondes',
    dessin(
      'M6 110V62Q100 8 194 62V110Z',
      'M2 62Q100 -8 198 62L190 70Q100 14 10 70ZM16 110V80H44V110ZM52 110V74H80V110ZM86 110V70H114V110ZM120 110V74H148V110ZM156 110V80H184V110Z',
    ),
    '43 × 43 cm',
  ],
  GG: [
    'Garage à trains',
    'Garages à trains',
    dessin('M40 110V48H160V110Z', 'M32 48L100 12L168 48ZM68 110V64H132V110Z'),
    '16,2 cm de long',
  ],
  PO: [
    'Poste d’aiguillage',
    'Postes d’aiguillage',
    dessin(
      'M74 110V62H126V110ZM60 62V32H140V62Z',
      'M52 32L70 12H130L148 32ZM70 40H96V56H70ZM104 40H130V56H104Z',
    ),
    '16 cm de large',
  ],
  QC: [
    'Station de chargement',
    'Stations de chargement',
    dessin(
      'M16 110V98H184V110ZM36 98V24H48V98ZM152 98V24H164V98Z',
      'M22 12H178V28H22ZM94 28H106V54H94ZM76 54H124V80H76Z',
    ),
    '18 × 14 cm chez BRIO',
  ],
  PW: [
    'Pont-levis',
    'Ponts-levis',
    dessin(
      'M34 110V20H48V110ZM152 110V20H166V110ZM28 12H172V24H28Z',
      'M8 100H192V110H8ZM52 84L96 52L100 58L56 90ZM148 84L104 52L100 58L144 90Z',
    ),
    'Longueur non publiée',
  ],
  PK: [
    'Parking',
    'Parkings',
    dessin('M30 110V92H170V110ZM30 70H170V80H30ZM38 80H48V92H38ZM152 80H162V92H152Z', 'M78 10H122V60H78Z'),
    '37 × 27,4 cm',
  ],
  PG: [
    'Poste de police',
    'Postes de police',
    dessin('M30 110V48H170V110Z', 'M22 48V34H178V48ZM88 34V16H112V34ZM86 110V70H114V110Z'),
  ],
  SE: [
    'Station essence',
    'Stations essence',
    dessin(
      'M22 110V98H178V110ZM42 98V34H52V98ZM148 98V34H158V98ZM26 34V20H174V34Z',
      'M64 98V52H94V98ZM106 98V52H136V98Z',
    ),
  ],
  VO: [
    'Volcan',
    'Volcans',
    dessin('M10 110L74 26H126L190 110Z', 'M74 26H126L136 40L124 52L112 38L100 62L88 40L78 48L64 40Z'),
  ],
  EN: [
    'Entrepôt à élévateur',
    'Entrepôts à élévateur',
    dessin(
      'M20 110V40H130V110ZM140 110V14H150V110ZM172 110V14H182V110Z',
      'M12 40L75 12L138 40ZM136 8H186V18H136ZM146 58H176V84H146ZM40 110V66H86V110Z',
    ),
  ],
  SS: [
    'Station spatiale',
    'Stations spatiales',
    dessin(
      'M22 110V96H178V110ZM48 96V70H112V96ZM140 96V34H152V96Z',
      'M42 70A38 38 0 0 1 118 70ZM130 34L146 6L162 34Z',
    ),
  ],
  FU: [
    'Fusée',
    'Fusées',
    dessin(
      'M60 110V98H140V110ZM84 98V44H116V98Z',
      'M84 44Q86 18 100 6Q114 18 116 44ZM84 72V98H64ZM116 72V98H136Z',
    ),
  ],
  AV: [
    'Avion',
    'Avions',
    dessin(
      'M14 66Q20 50 44 50H150L176 24H188L182 66Q178 78 160 78H34Q16 78 14 66Z',
      'M74 62H122L96 104H76ZM84 50L98 30H112L108 50Z',
    ),
  ],
  BA: [
    'Porte-conteneurs',
    'Porte-conteneurs',
    dessin(
      'M8 72H192L172 108H30ZM140 72V28H170V72Z',
      'M34 72V50H66V72ZM70 72V50H102V72ZM106 72V50H134V72ZM52 48V28H84V48Z',
    ),
  ],
  FE: [
    'Ferry',
    'Ferrys',
    dessin('M8 72H192L176 108H24ZM56 72V46H150V72Z', 'M66 46V26H136V46ZM92 26V8H108V26Z'),
  ],
  DN: [
    'Dinosaure',
    'Dinosaures',
    dessin(
      'M10 96Q44 92 62 66Q86 40 118 54Q136 50 140 22Q144 8 168 12L184 22L178 32H158Q160 66 144 80V110H128V88H92V110H76V86Q48 104 10 96Z',
      'M70 56L78 40L88 46L98 34L108 44L120 40L122 52Q92 44 70 56Z',
    ),
  ],
  TE: [
    'Tour Eiffel',
    'Tours Eiffel',
    dessin('M60 110L92 40H108L140 110H122Q100 74 78 110Z', 'M97 4H103V40H97ZM80 58H120V66H80Z'),
  ],
  RV: [
    'Lampadaire',
    'Lampadaires',
    dessin('M94 110V34H106V110ZM78 110H122V100H78Z', 'M80 34L88 10H112L120 34Z'),
  ],
  DI: ['Sapin', 'Sapins', dessin('M92 110V74H108V110Z', 'M100 8L148 80H52Z')],
};
export const DESSINEES = Object.keys(SPECIALES).filter((k) => !SPECIALES[k][2].voies);

export const GENRES: Record<string, string> = {
  rails: trad`Rails`,
  ponts: trad`Ponts et tunnels`,
  gares: trad`Gares et bâtiments`,
  grues: trad`Grues et signaux`,
  coffrets: trad`Coffrets`,
};
// Contenus relevés sur les fiches BRIO, IKEA et Lidl le 2026-12-31 (sources dans catalogue/).
// Le kit de deux aiguillages mécaniques a la même forme que les aiguillages L et M : il sert dans les mêmes circuits.
// `note` complète le contenu, `mots` aide la recherche.
const FICHES: [b: string, ref: string, n: string, c: string, p: Quantites, note?: string, mots?: string][] = [
  // BRIO, rails
  [
    'BRIO',
    '33344',
    'Aiguillages mécaniques',
    'rails',
    { L: 1, M: 1 },
    '',
    'mecanique levier aiguillage courbe',
  ],
  ['BRIO', '33346', 'Grands aiguillages', 'rails', { L: 1, M: 1 }, '', 'aiguillage courbe'],
  ['BRIO', '33341', 'Grands droits', 'rails', { D: 4 }],
  ['BRIO', '33335', 'Droits moyens', 'rails', { A: 4 }],
  ['BRIO', '33334', 'Droits courts', 'rails', { A1: 4 }],
  ['BRIO', '33333', 'Mini droits et adaptateurs', 'rails', { A2: 2, B2: 1, C2: 1 }],
  ['BRIO', '32931', 'Mini droit', 'rails', { A2: 1 }],
  ['BRIO', '32933', 'Droit moyen', 'rails', { A: 1 }],
  ['BRIO', '33342', 'Grandes courbes', 'rails', { E: 4 }],
  ['BRIO', '33337', 'Petites courbes', 'rails', { E1: 4 }],
  ['BRIO', '33332', 'Rampes montantes', 'rails', { N: 2 }],
  [
    'BRIO',
    '36099',
    'Lot de rails débutant',
    'rails',
    { D: 2, A: 4, A2: 4, L: 1, M: 1 },
    'types de rails déduits',
  ],
  ['BRIO', '33361', 'Plaque tournante mécanique', 'rails', { TQ: 1 }, '6 voies', 'pont tournant'],
  ['BRIO', '33476', 'Plaque tournante et personnage', 'rails', { TQ: 1 }, '7 voies', 'pont tournant'],
  ['BRIO', '33388', 'Passage à niveau', 'rails', { PN1: 1 }, 'et 1 droit de longueur non publiée'],
  ['BRIO', '33750', 'Passage à niveau magnétique', 'rails', { PN1: 1 }],
  // BRIO, ponts et tunnels
  ['BRIO', '33683', 'Double pont suspendu', 'ponts', { PS: 2, N: 2 }, '113 cm monté, avec 1 rail de liaison'],
  ['BRIO', '33391', 'Pont catastrophe', 'ponts', { PX: 1, N: 2 }],
  ['BRIO', '33699', 'Pont courbe', 'ponts', { PC: 1 }, '57,9 cm monté, avec 3 rails', 'incurve'],
  ['BRIO', '36107', 'Pont en arc', 'ponts', { PA: 1 }, '55,9 cm monté, 2 éléments et 1 rail'],
  ['BRIO', '33253', 'Supports empilables', 'ponts', { PI: 2 }, '', 'pile'],
  ['BRIO', '33254', 'Super supports', 'ponts', { PI: 2 }, '', 'pile'],
  ['BRIO', '33709', 'Tunnel flexible', 'ponts', { TU: 1 }, '3 éléments'],
  ['BRIO', '33735', 'Tunnel', 'ponts', { TU: 1 }],
  ['BRIO', '33481', 'Tunnel aventure', 'ponts', { TU: 1 }],
  ['BRIO', '36044', 'Tunnel explosif', 'ponts', { TU: 1 }],
  ['BRIO', '33889', 'Tunnel montagne et grue', 'ponts', { TU: 1, GR: 1, N: 2 }],
  // BRIO, gares et bâtiments
  ['BRIO', '33649', 'Gare centrale', 'gares', { GB: 1 }, '2 voies'],
  ['BRIO', '33973', 'Gare tunnel', 'gares', { GB: 1, TU: 1 }],
  ['BRIO', '33578', 'Gare qui enregistre la voix', 'gares', { GB: 1 }, '', 'record play'],
  ['BRIO', '33736', 'Grande rotonde et plaque tournante', 'gares', { RB: 1, TQ: 1 }, '', 'depot'],
  ['BRIO', '33574', 'Garage à trains', 'gares', { GG: 1 }, '', 'depot'],
  ['BRIO', '33833', 'Caserne de pompiers', 'gares', { CA: 1 }, 'avec 2 rails de longueur non publiée'],
  ['BRIO', '33813', 'Poste de police', 'gares', { PG: 1, RA: 1 }, 'et 1 rail de longueur non publiée'],
  ['BRIO', '33204', 'Parking', 'gares', { PK: 1, RA: 2 }, '', 'garage voitures'],
  ['BRIO', '36012', 'Étable', 'gares', { ET: 1 }, '', 'ferme'],
  ['BRIO', '36092', 'Volcan', 'gares', { VO: 1 }],
  ['BRIO', '36082', 'Dinosaures', 'gares', { DN: 1 }],
  ['BRIO', '33569', 'Ferry', 'gares', { FE: 1 }, '', 'bateau'],
  ['BRIO', '36150', 'Navette spatiale', 'gares', { FU: 1 }, '', 'fusee'],
  ['BRIO', '33306', 'Avion', 'gares', { AV: 1 }, '', 'aeroport'],
  // Coffrets dont BRIO ne détaille pas les rails : les ajouter un par un dans le bac.
  [
    'BRIO',
    '33061',
    'Port de marchandises, 16 pièces',
    'gares',
    { PW: 1, GR: 1, BA: 1 },
    'et 8 rails non détaillés par la marque',
    'pont levant pont levis bateau conteneur cargo',
  ],
  [
    'BRIO',
    '33887',
    'Entrepôt et élévateur, 32 pièces',
    'gares',
    { EN: 1, PI: 7 },
    'et 12 rails non détaillés, dont 2 courbes montantes',
    'chariot pont usine',
  ],
  [
    'BRIO',
    '36155',
    'Station spatiale, 40 pièces',
    'gares',
    { SS: 1 },
    'et 13 rails non détaillés par la marque',
    'espace fusee monorail rover',
  ],
  // BRIO, grues et signaux
  ['BRIO', '33280', 'Quai de chargement', 'grues', { QC: 1, RA: 1 }, '', 'gare marchandises'],
  ['BRIO', '33996', 'Grue à conteneurs', 'grues', { GR: 1 }],
  ['BRIO', '33827', 'Grue Smart Tech', 'grues', { GR: 1 }],
  ['BRIO', '33835', 'Grue de chantier lumineuse', 'grues', { GR: 1 }],
  ['BRIO', '33866', 'Petite grue', 'grues', { GR: 1 }],
  ['BRIO', '33674', 'Poste d’aiguillage', 'grues', { PO: 1 }, '', 'signalisation cabine'],
  ['BRIO', '33743', 'Feu de signalisation', 'grues', { SI: 1 }],
  ['BRIO', '33754', 'Cloche magnétique', 'grues', { SI: 1 }],
  ['BRIO', '33862', 'Signal de passage', 'grues', { SI: 1 }],
  ['BRIO', '33836', 'Lampadaire lumineux', 'grues', { RV: 1 }],
  // LILLABO (IKEA)
  ['LILLABO', '303.637.25', 'Rails, 10 pièces', 'rails', { E: 3, D: 2, D4: 3, YB: 1, YC: 1 }],
  ['LILLABO', '103.200.63', 'Pont, 5 pièces', 'ponts', { PA: 1 }, 'détail des rails non publié'],
  [
    'LILLABO',
    '103.200.77',
    'Circuit, 50 pièces',
    'coffrets',
    { D4: 5, D: 5, A: 5, A1: 5, A2: 2, B2: 2, C2: 2, E: 10, EC: 10, YB: 2, YC: 2 },
  ],
  // LUPILU et Playtive (Lidl)
  [
    'LUPILU',
    '100412274003',
    'Station et échangeur, 26 pièces',
    'gares',
    { QC: 1, ES: 1, RA: 4 },
    'd’après la photo Lidl',
    'echangeur gare aiguillage portique',
  ],
  [
    'LUPILU',
    '100412274001',
    'Dépôt de locomotives, 24 pièces',
    'gares',
    { RO: 1, TQ: 1, D: 1, E: 1, RA: 2 },
    'd’après la photo Lidl',
    'echangeur gare rotonde plaque tournante',
  ],
  [
    'LUPILU',
    '100412274004',
    'Grue de chargement, 17 pièces',
    'grues',
    { GR: 1, A: 1, RA: 3 },
    'd’après la photo Lidl',
  ],
  [
    'LUPILU',
    '100394870001',
    'Dépôt de locomotives, 13 pièces',
    'gares',
    { RO: 1 },
    'détail des rails non publié',
    'rotonde',
  ],
  ['LUPILU', '100394870002', 'Gare, 8 pièces', 'gares', { GB: 1 }, 'détail des rails non publié'],
  [
    'LUPILU',
    '100394870003',
    'Poste d’aiguillage, 4 pièces',
    'gares',
    { PO: 1, A1: 1 },
    '',
    'echangeur gare cabine',
  ],
  [
    'LUPILU',
    '100394870004',
    'Aire de chargement, 15 pièces',
    'grues',
    { QC: 1 },
    'détail des rails non publié',
  ],
  [
    'LUPILU',
    '100395067 gare',
    'Gare interactive',
    'gares',
    { GB: 1, TU: 1, SI: 1, A1: 1 },
    'droit de 10,7 cm',
    'sonore',
  ],
  [
    'LUPILU',
    '100395067 pompiers',
    'Caserne et tunnel',
    'gares',
    { CA: 1, TU: 1, A1: 2 },
    'nombre de rails supposé',
    'pompiers feu',
  ],
  ['LUPILU', '100394949 pompiers', 'Pompiers, 36 pièces', 'gares', { CA: 1 }, 'rails non détaillés par Lidl'],
  [
    'LUPILU',
    '100394949 passagers',
    'Train de voyageurs, 49 pièces',
    'gares',
    { GB: 1, QC: 1 },
    'rails non détaillés par Lidl',
    'gare chargement',
  ],
  [
    'LUPILU',
    '100394949 ferme',
    'Ferme, 50 pièces',
    'gares',
    { ET: 1 },
    'rails non détaillés par Lidl',
    'vache',
  ],
  [
    'LUPILU',
    '100395164 europe',
    'Voyage en Europe, 47 pièces',
    'gares',
    { TE: 1, TU: 1 },
    'rails non détaillés par Lidl',
    'monuments tour eiffel paris montagne',
  ],
  [
    'LUPILU',
    '100394898',
    'Table de jeu, 100 pièces',
    'coffrets',
    { RS: 2, E1: 20, L1: 1, M1: 1, A1: 2, A2: 5, RA: 2, PW: 1, GR: 1, TU: 1, PI: 6, GB: 1 },
    'sens des 2 aiguillages supposé',
    'pont levant pont levis',
  ],
  ['LUPILU', '100394943 grue', 'Grue-portique', 'grues', { GR: 1 }],
  ['LUPILU', '100394943 tunnel', 'Tunnel de métro', 'ponts', { TU: 1 }, '22 cm de long'],
  ['LUPILU', '100394943 pont', 'Pont en arc', 'ponts', { PA: 1 }, '32,4 cm de long'],
  ['LUPILU', '100394943 barrière', 'Passage à niveau mécanique', 'rails', { PN: 1 }],
  [
    'LUPILU',
    '100395147 parc',
    'Parc d’attractions, 32 pièces',
    'coffrets',
    { E: 4, E1: 6, A1: 2, A: 2, RS: 2, L: 1, A2: 1, TU: 1 },
    'sens de l’aiguillage supposé',
  ],
  [
    'LUPILU',
    '100412555',
    'Train en boîte, 42 pièces',
    'coffrets',
    { RS: 3, E1: 6, E: 2, A1: 1, A: 4, A2: 1, KP: 1, RJ: 1 },
    'détail partiel chez Lidl',
  ],
  [
    'LUPILU',
    '100412314',
    'Mon premier train Montessori, 47 pièces',
    'coffrets',
    { E1: 4, E: 4, A: 1, RJ: 3, RA: 2 },
    'rails tournant, puzzle et xylophone',
  ],
];
export const EXTENSIONS: Produit[] = FICHES.map(([b, ref, n, c, p, note, mots]) => ({
  id: (b.slice(0, 3) + ref).toLowerCase().replace(/[^a-z0-9]/g, ''),
  b,
  ref: ref.split(' ')[0],
  n,
  c,
  p,
  note,
  mots,
}));
