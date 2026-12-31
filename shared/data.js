// Données : couleurs, rails, circuits, missions et coffrets.
export const RAD = Math.PI / 180,
  INK = '#2A1036',
  RED = '#FF4A2B',
  YEL = '#FFD02E',
  PINK = '#FFC2E2',
  BLUE = '#2F3CFF';
export const NAMES = {
  D: ['Grand droit', 'Grands droits'],
  A: ['Droit moyen', 'Droits moyens'],
  A1: ['Droit court', 'Droits courts'],
  E: ['Grande courbe', 'Grandes courbes'],
  E1: ['Petite courbe', 'Petites courbes'],
  N: ['Rampe', 'Rampes'],
  H: ['Croisement', 'Croisements'],
  P: ['Rail de chantier', 'Rails de chantier'],
  GA: ['Gare', 'Gares'],
  PN: ['Passage à niveau', 'Passages à niveau'],
  L: ['Aiguillage départ', 'Aiguillages départ'],
  M: ['Aiguillage arrivée', 'Aiguillages arrivée'],
};
export const LEN = { D: 216, A: 144, A1: 108, N: 216, H: 108, L: 144, M: 144 },
  RAY = { E: 202, E1: 110 };
// Cotes LUPILU : longueurs Lidl, rayons relevés sur photo (catalogue). P et PN n'existent que dans le coffret Chantier. GA est la gare LUPILU 23 pièces : son quai porte un rail (215 estimé sur photo).
export const LU = { A: 150, A1: 107, D: 215, L: 148, M: 148, P: 107, PN: 150, GA: 215, E: 204, E1: 106 },
  dim = (t, c) => (c.lu && LU[t]) || LEN[t.toUpperCase()] || RAY[t] || LU[t];
// Une étape = [pièce, sens (1 gauche, -1 droite), altitude de fin]. Géométrie d'axe des rails, en mm.
export const rep = (n, x) => Array.from({ length: n }, () => x),
  G = ['E', 1],
  R = ['E', -1],
  G1 = ['E1', 1];
export const CIRCUITS = [
  {
    id: 'chantier',
    lu: 1,
    title: 'Le Grand\nChantier',
    age: 'dès 4 ans',
    bg: YEL,
    fg: INK,
    rug: BLUE,
    rug2: '#1F2ACB',
    loco: RED,
    seq: [['P'], G, G, ['L', 1], ['A'], G, G, ['P'], G, G, ['PN'], ['M', 1], G, G],
    side: [['A1'], G1, ['P'], G1, ['A1']],
    trees: [
      [-240, 40],
      [345, 20],
      [-60, 160],
      [350, 690],
    ],
  },
  {
    id: 'quartier',
    lu: 1,
    title: 'La Gare\ndu quartier',
    age: 'dès 3 ans',
    bg: PINK,
    fg: INK,
    rug: '#23A566',
    rug2: '#1B8D55',
    loco: YEL,
    seq: [['GA'], G, G, ['A'], G, G, ['P'], ['A1'], G, G, ['PN'], G, G],
    trees: [
      [-90, 340],
      [250, 420],
      [480, 0],
      [330, 650],
    ],
  },
  {
    id: 'express',
    lu: 1,
    title: 'Le Long\nExpress',
    age: 'dès 3 ans',
    bg: BLUE,
    fg: '#ffffff',
    rug: PINK,
    rug2: '#F79CCB',
    loco: YEL,
    seq: [['GA'], ['A'], ['P'], ...rep(4, G), ['PN'], ['A1'], ['P'], ['A1'], ...rep(4, G)],
    trees: [
      [310, 190],
      [510, 210],
      [-90, 180],
      [730, -40],
    ],
  },
  {
    id: 'voie',
    lu: 1,
    title: 'La Voie\nde garage',
    age: 'dès 5 ans',
    bg: '#8FD3FF',
    fg: INK,
    rug: BLUE,
    rug2: '#1F2ACB',
    loco: YEL,
    seq: [['L', -1], ['A'], ['M', -1], ...rep(4, G), ['P'], ['A1'], ['GA'], ...rep(4, G)],
    side: [G1, G1],
    trees: [
      [40, 210],
      [470, 250],
      [240, 90],
      [620, -80],
    ],
  },
  {
    id: 'huit',
    title: 'Le Grand\nHuit',
    age: 'dès 3 ans',
    bg: BLUE,
    fg: '#ffffff',
    rug: PINK,
    rug2: '#F79CCB',
    loco: RED,
    seq: [['H'], ['A'], ...rep(6, G), ['A'], ['h'], ['A'], ...rep(6, R), ['A']],
    trees: [
      [-330, 330],
      [420, -330],
      [-250, -260],
      [330, 250],
    ],
  },
  {
    id: 'pont',
    title: 'Le Pont de\nla rivière',
    age: 'dès 4 ans',
    bg: PINK,
    fg: INK,
    rug: '#23A566',
    rug2: '#1B8D55',
    loco: BLUE,
    river: 1,
    seq: [['N', 1, 72], ['A', 1, 72], ['N', 1, 0], ...rep(4, G), ['D'], ['A'], ['D'], ...rep(4, G)],
    trees: [
      [60, 300],
      [520, 300],
      [130, 110],
      [-60, -130],
      [660, -90],
    ],
  },
  {
    id: 'gare',
    title: 'La Gare\nde triage',
    age: 'dès 5 ans',
    bg: '#C9B2FF',
    fg: INK,
    rug: '#6B3DF0',
    rug2: '#5930CE',
    loco: RED,
    seq: [['L', -1], ['A'], ['A'], ['M', -1], ...rep(4, G), ['GA'], ['A'], ['D'], ...rep(4, G)],
    side: [G, G],
    trees: [
      [40, 260],
      [200, 250],
      [500, 100],
      [700, -120],
    ],
  },
  {
    id: 'fleur',
    title: 'La Fleur\ndes champs',
    age: 'dès 3 ans',
    bg: '#FF7A59',
    fg: INK,
    rug: INK,
    rug2: '#43205A',
    loco: YEL,
    seq: [].concat(...rep(4, [G, G, G, R])),
    trees: [
      [1, 1],
      [2, 2],
    ],
    center: 1,
  },
  {
    id: 'tour',
    title: 'Le Premier\ntour',
    age: 'dès 2 ans',
    bg: '#8FD3FF',
    fg: INK,
    rug: RED,
    rug2: '#E23A1D',
    loco: BLUE,
    tunnel: [108, 404],
    seq: [['D'], ...rep(4, G), ['D'], ...rep(4, G)],
    trees: [
      [30, 150],
      [190, 240],
      [108, 120],
      [-230, -90],
    ],
  },
];
export const MISSIONS = {
  chantier: [
    ['Attention travaux', 'Arrête le train avant les cônes. Il repart quand tu dis « travaux finis ».'],
    ['La grue au travail', 'Charge un gravat avec la grue et livre-le de l’autre côté du circuit.'],
    ['Déviation !', 'La voie du haut est fermée. Fais passer le train par la voie du milieu.'],
  ],
  quartier: [
    ['Prochain arrêt', 'Arrête le train devant la gare et fais monter une figurine.'],
    ['Le passage à niveau', 'Un joueur roule en camion, l’autre en train. Qui doit attendre ?'],
    ['Le tableau des départs', 'Écris trois horaires et fais partir le train à la bonne minute.'],
  ],
  express: [
    [
      'Plus vite, plus doux',
      'Fais rouler le train vite dans les lignes droites et doucement dans les virages.',
    ],
    ['Le grand voyage', 'Chaque tour est un pays. Invente ce que voient les voyageurs.'],
    ['Livraison express', 'Déplace trois gravats de la grue à la gare en cinq tours.'],
  ],
  voie: [
    ['Dodo le wagon', 'Gare un wagon sur la petite voie et souhaite-lui bonne nuit.'],
    ['Laisse passer', 'Le train lent se range sur la petite voie pour laisser passer le rapide.'],
    ['Casse-tête de cheminot', 'Remets les wagons dans l’ordre en utilisant seulement la petite voie.'],
  ],
  huit: [
    ['Le bon wagon', 'Pose un cube sur le train. Arrive-t-il au bout du tour sans tomber ?'],
    ['Feu rouge au croisement', 'Un joueur est le feu. Le train ne passe que quand il dit « vert ».'],
    ['Deux trains, zéro choc', 'Lancez deux trains en même temps et réglez leur allure au croisement.'],
  ],
  pont: [
    ['Coucou sous le pont', 'Fais passer une petite voiture sous le pont quand le train roule dessus.'],
    ['Alerte à la rivière', "Une figurine est tombée à l'eau. Le train doit la ramener à l'arbre."],
    ['Pont limité', 'Combien de cubes le train peut-il porter en haut de la rampe ?'],
  ],
  gare: [
    ['Tout le monde descend', "Arrête le train devant la gare et dis le nom de l'arrêt."],
    ['La voie de garage', 'Gare un wagon sur la voie du bas, puis reviens le chercher.'],
    ['Le chef de gare', "Un joueur annonce la voie, l'autre change l'aiguillage à temps."],
  ],
  fleur: [
    ['Compte les pétales', "Compte chaque pétale à voix haute quand le train l'a dépassé."],
    ['Le train du marché', 'Pose un aliment de dînette dans chaque pétale. Le train ramasse tout.'],
    ['À reculons', 'Fais le tour complet en marche arrière, sans dérailler.'],
  ],
  tour: [
    ['Il est où ?', 'Le train entre dans le tunnel. Crie son nom quand il ressort.'],
    ['Passager secret', "Cache une figurine dans le tunnel. L'autre devine qui c'est."],
    ['Contre la montre', 'Trois tours en comptant à voix haute. Peux-tu battre ton score ?'],
  ],
};
export const SETS = [
  { id: 'cha', n: 'LUPILU Chantier, 59 pièces', p: { E: 8, E1: 2, A: 1, A1: 2, P: 3, PN: 1, L: 1, M: 1 } },
  { id: 'gar', n: 'LUPILU Gare, 23 pièces', p: { GA: 1 } },
  { id: 'h8', n: 'BRIO Circuit en 8 voyageurs', p: { E: 12, D: 2, N: 2 } },
  { id: 'int', n: 'BRIO Évolution intermédiaire', p: { D: 4, E: 2, E1: 2, A: 2, A1: 2, L: 1, M: 1 } },
  { id: 'lil', n: 'LILLABO Train de base', p: { E: 12, D: 2, N: 2 } },
  { id: 'lup', n: 'LUPILU Rails et aiguillages', p: { D: 4, A: 2, A1: 2, E: 2, E1: 2, L: 1, M: 1 } },
];
export const FOUND = [
  ['D', 18, 38, 18],
  ['A', 212, 62, -34],
  ['E', 112, 186, 200],
  ['D', 18, 338, 24],
  ['E1', 214, 332, -60],
];
export const ASKS = [
  ['Un circuit avec la grue pour mon fils de 4 ans', 'chantier'],
  ['On a dix minutes avant le bain', 'quartier'],
  ['Ils sont deux et veulent la gare', 'voie'],
].map(([q, k]) => [q, CIRCUITS.findIndex((c) => c.id === k)]);
// Pièces d'un bac : contenu des coffrets cochés, plus ou moins les corrections faites à la main.
export const stockOf = ({ sets = {}, extra = {} }) => {
  const o = {};
  SETS.forEach((t) => {
    if (sets[t.id]) for (const k in t.p) o[k] = (o[k] || 0) + t.p[k];
  });
  for (const k in extra) o[k] = Math.max(0, (o[k] || 0) + extra[k]);
  return o;
};
