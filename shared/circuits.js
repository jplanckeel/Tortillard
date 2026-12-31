// Les 25 circuits ajoutés aux 10 premiers. L'écriture des rails est expliquée dans voie.js.
// `acc` : [accessoire, rang du rail dans la suite à partir de 0, côté (1 gauche, -1 droite)].
// `eau` : rang du rail sous lequel coule le ruisseau.
import { voie } from './voie.js';

const [INK, RED, YEL, PINK, BLUE] = ['#2A1036', '#FF4A2B', '#FFD02E', '#FFC2E2', '#2F3CFF'],
  [CIEL, VERT, MAUVE, CORAIL] = ['#8FD3FF', '#4CCB83', '#C9B2FF', '#FF7A59'],
  // [fond, texte, tapis, bord du tapis, train]
  TONS = {
    jaune: [YEL, INK, BLUE, '#1F2ACB', RED],
    rose: [PINK, INK, '#23A566', '#1B8D55', BLUE],
    bleu: [BLUE, '#ffffff', PINK, '#F79CCB', RED],
    ciel: [CIEL, INK, RED, '#E23A1D', BLUE],
    nuit: [CIEL, INK, BLUE, '#1F2ACB', YEL],
    vert: [VERT, INK, INK, '#43205A', YEL],
    mauve: [MAUVE, INK, '#6B3DF0', '#5930CE', RED],
    corail: [CORAIL, INK, INK, '#43205A', YEL],
  };
const circuit = (id, title, age, ton, seq, plus = {}) => {
  const [bg, fg, rug, rug2, loco] = TONS[ton],
    sides = (plus.sides || []).map((v) => ({ ...v, seq: voie(v.seq) }));
  return { id, title, age: `dès ${age} ans`, bg, fg, rug, rug2, loco, ...plus, seq: voie(seq), sides };
};

export const SUITE = [
  // Faciles : petites boucles, peu de rails.
  circuit('manege', 'Le Petit\nManège', 2, 'jaune', '8g'),
  circuit('savonnette', 'La\nSavonnette', 2, 'rose', 'D G 2g G D G 2g G', { acc: [['TU', 0]] }),
  circuit('marche', 'La Place\ndu marché', 2, 'bleu', '2g D 2g A1 2g D 2g A1', { acc: [['GB', 2, -1]] }),
  circuit('cacahuete', 'La\nCacahuète', 3, 'ciel', 'A1 3g A1 g r g A1 3g A1 g r g'),
  circuit('etoile', 'L’Étoile\nde mer', 3, 'corail', 'A1 3g r A1 3g r A1 3g r A1 3g r'),
  circuit('ferme', 'La Ferme\ndu virage', 3, 'vert', '4g A1 2r 4g D 2g D A1', { acc: [['ET', 14, -1]] }),
  circuit('os', 'L’Os\ndu chien', 3, 'mauve', '2g A1 2r A1 2g D 4g A1 2r A1 2g D 2g', { acc: [['TU', 8]] }),
  circuit('lune', 'Le Croissant\nde lune', 3, 'nuit', '3G D A1 3G 2g 2r A1 2g A1', { acc: [['SI', 3, -1]] }),
  circuit('serpent', 'Le Serpent\nà lunettes', 4, 'rose', '4G r 2g r D 4G r 2g r D', { acc: [['TU', 8]] }),
  circuit('dragon', 'Le Dragon\ndu salon', 4, 'corail', '2G D g 2r 2g 2r g 4G D g 2r 2g 2r g 2G', {
    acc: [['TU', 2]],
  }),
  // En hauteur : rampes, viaduc et pont levant.
  circuit('bosse', 'La Bosse\ndu chameau', 3, 'jaune', 'N+ N- 4G D D 4G', { acc: [['SI', 6, -1]] }),
  circuit('metro', 'Le Métro\naérien', 4, 'mauve', 'N+ 4G^ N- 4G'),
  circuit('toits', 'Le Tramway\ndes toits', 4, 'bleu', 'N+ 2G^ A1^ 2G^ N- 2G A1 2G'),
  circuit('viaduc', 'Le Viaduc\nde pierre', 4, 'rose', 'N+ VI^ N- 4G D D D A 4G', {
    acc: [['TU', 8]],
    eau: 1,
  }),
  circuit('levant', 'Le Pont\nlevant', 4, 'vert', 'PL 4G D D D 4G', { acc: [['GB', 6, -1]], eau: 0 }),
  circuit('volant', 'Le Huit\nvolant', 5, 'ciel', 'N+ D^ N- 2g D 2g D 2g 6A1 2r D 2r D 2r'),
  // Croisements à plat.
  circuit('noeud', 'Le Nœud\npapillon', 3, 'bleu', 'H A2 6g A2 h A2 6r A2'),
  circuit('poele', 'La Poêle\nà crêpes', 3, 'jaune', 'H A2 6g A2 h A 6R A'),
  // Aiguillages, évitements et culs-de-sac.
  circuit('depot', 'Le Dépôt des\nlocomotives', 5, 'mauve', 'L< D D 4G D M< D 4G', {
    sides: [
      { de: 0, seq: 'R A BU' },
      { vers: 0, seq: 'G A BU' },
    ],
    acc: [['SI', 2, -1]],
  }),
  circuit('port', 'Le Port\naux grues', 5, 'nuit', 'L> D D 4G D D A 4G', {
    sides: [{ de: 0, seq: 'G D BU' }],
    acc: [
      ['GR', 2],
      ['GR', 7],
    ],
  }),
  circuit('pompiers', 'Pompiers\npressés', 5, 'corail', 'L< D 2G D 2G D M< 2G D 2G', {
    sides: [{ de: 0, vers: 0, seq: 'G A1 A1 G' }],
    acc: [['CA', 4, -1]],
  }),
  circuit('evitements', 'Le Double\nÉvitement', 5, 'vert', 'L> A A M> D 4G L1< A A1 M1< A A1 4G', {
    sides: [
      { de: 0, vers: 0, seq: 'G G' },
      { de: 1, vers: 1, seq: 'r D r' },
    ],
  }),
  circuit('centrale', 'La Gare\ncentrale', 6, 'rose', 'L> O1< D A1 P1< M> 4G D A A1 A D 4G', {
    sides: [
      { de: 0, vers: 1, seq: 'G A A1 G' },
      { de: 1, vers: 0, seq: 'r D r' },
    ],
    acc: [['GB', 10, -1]],
  }),
  circuit('vallee', 'La Vallée\ndu viaduc', 5, 'ciel', 'N+ VI^ N- 4G D L> A A M> 4G', {
    sides: [{ de: 0, vers: 0, seq: 'G G' }],
    eau: 1,
  }),
  circuit('monde', 'Le Tour\ndu monde', 6, 'bleu', 'PL 2G D 2G L> A A M> A1 2G D 2G', {
    sides: [{ de: 0, vers: 0, seq: 'G G' }],
    acc: [
      ['TU', 3],
      ['ET', 13, -1],
    ],
    eau: 0,
  }),
];
// Trois missions par circuit : 2-3 ans, 4-5 ans, 6 ans et plus.
export const MISSIONS_SUITE = {
  manege: [
    ['En voiture !', 'Fais monter un doudou sur le wagon et offre-lui trois tours de manège.'],
    ['Le bon arrêt', 'Arrête le train pile devant celui qui lève la main.'],
    ['Manège musical', 'Le train roule tant que quelqu’un chante. Silence, tout s’arrête !'],
  ],
  savonnette: [
    ['Le train du bain', 'Le train passe sous le tunnel et ressort tout propre. Dis « tout beau » !'],
    ['Lavage express', 'Pose un cube sale à l’entrée du tunnel. Le train doit le pousser de l’autre côté.'],
    ['Combien de bulles ?', 'Devine combien de secondes dure un tour, puis compte pour vérifier.'],
  ],
  marche: [
    ['Les pommes', 'Charge des pommes ou des cubes rouges et livre-les devant la gare.'],
    ['La liste de courses', 'Un joueur demande trois aliments. L’autre les ramène dans le bon ordre.'],
    ['La marchande', 'Chaque wagon livré rapporte une pièce. Qui en a cinq en premier ?'],
  ],
  cacahuete: [
    ['Coucou d’en face', 'Assieds-toi d’un côté. Fais coucou au train chaque fois qu’il passe.'],
    ['Le trésor de l’écureuil', 'Cache une noisette dans un creux du circuit. Le train part la chercher.'],
    ['Tout en virages', 'Fais un tour complet sans perdre le chargement, même au milieu.'],
  ],
  etoile: [
    ['Les animaux de la mer', 'Pose un animal au bout de chaque branche et dis son nom au passage.'],
    ['Quatre livraisons', 'Dépose une couleur différente dans chaque branche de l’étoile.'],
    ['L’ordre secret', 'Un joueur pense à une branche. L’autre la trouve en trois questions.'],
  ],
  ferme: [
    ['Meuh !', 'Fais le bruit d’un animal chaque fois que le train passe devant l’étable.'],
    ['Tout le monde rentre', 'La nuit tombe. Ramène les animaux à l’étable, un par wagon.'],
    ['Le bon foin', 'Trois ballots pour la vache, deux pour le cheval. Prépare le bon train.'],
  ],
  os: [
    ['Le chien a faim', 'Le train apporte un os au chien. Donne-le lui en sortant du tunnel.'],
    ['Cherche, trouve', 'Cache un petit objet près d’un virage. Le train aide à le retrouver.'],
    ['D’un bout à l’autre', 'Qui fait un tour en touchant le train le moins de fois ?'],
  ],
  lune: [
    ['Bonne nuit', 'Le train dit bonne nuit à chaque arbre, tout doucement.'],
    ['Mission lune', 'Compte à rebours de cinq à zéro, puis décollage du train fusée.'],
    ['Feu rouge, feu vert', 'Un joueur est le signal. Le train s’arrête dès qu’il dit « rouge ».'],
  ],
  serpent: [
    ['Pssss', 'Fais le bruit du serpent quand le train entre dans le tunnel.'],
    ['Ne réveille pas le serpent', 'Fais un tour complet sans le moindre bruit.'],
    ['La mue', 'Change un wagon à chaque tour. Au bout de quatre, le train est tout neuf.'],
  ],
  dragon: [
    ['Le dragon dort', 'Passe tout doucement devant sa tête, puis file !'],
    ['L’œuf du dragon', 'Transporte une balle ou un œuf en bois sans le faire tomber.'],
    ['Le trésor', 'Le train doit prendre trois trésors avant que le dragon compte jusqu’à vingt.'],
  ],
  bosse: [
    ['Hop, le chameau !', 'Crie « hop ! » quand le train arrive tout en haut.'],
    ['La traversée du désert', 'Le train doit apporter un verre de dînette au chameau sans le renverser.'],
    ['Roue libre', 'Lâche un wagon en haut de la bosse. Jusqu’où va-t-il ?'],
  ],
  metro: [
    ['Tout en haut', 'Lève les bras quand le train passe en hauteur.'],
    ['Les stations', 'Donne un nom à trois stations et annonce-les à chaque passage.'],
    ['Rien ne tombe', 'Ajoute un cube par tour. Combien le métro en porte-t-il là-haut ?'],
  ],
  toits: [
    ['Bonjour les oiseaux', 'Pose un animal sous le pont et salue-le depuis le tramway.'],
    ['Le facteur des toits', 'Dépose une lettre à chaque virage en hauteur.'],
    ['Panne en l’air', 'Le tramway est bloqué en haut. Comment ramener les passagers ?'],
  ],
  viaduc: [
    ['Sous les arches', 'Fais passer un petit bateau sous le viaduc.'],
    ['La rivière monte', 'Sauve les animaux restés au bord de l’eau avant le prochain train.'],
    ['L’ingénieur', 'Dessine ton propre viaduc, puis compare avec le vrai.'],
  ],
  levant: [
    ['Le bateau passe', 'Lève le pont, fais passer un bateau, puis baisse-le.'],
    ['Le gardien du pont', 'Un joueur garde le pont. Le train doit demander la permission.'],
    ['À l’heure pile', 'Lève et baisse le pont sans jamais arrêter le train.'],
  ],
  volant: [
    ['Dessus, dessous', 'Dis « dessus » ou « dessous » à chaque passage au milieu.'],
    ['Le grand huit', 'Un passager courageux monte. Fais-lui faire trois tours.'],
    ['Rendez-vous au pont', 'Fais passer deux trains au milieu au même moment, un en haut, un en bas.'],
  ],
  noeud: [
    ['Droite, gauche', 'Montre avec la main de quel côté le train tourne.'],
    ['Le cadeau', 'Le train emballe un cadeau : trois tours complets pour faire le nœud.'],
    ['Priorité', 'Deux trains, un croisement. Inventez la règle qui évite le choc.'],
  ],
  poele: [
    ['Une crêpe !', 'Pose un jeton dans la petite boucle. Le train le livre dans la grande.'],
    ['Le chef', 'Commande une crêpe avec trois ingrédients. Le train va tout chercher.'],
    ['Petite ou grande ?', 'Devine quelle boucle prend le plus de temps, puis chronomètre.'],
  ],
  depot: [
    ['Dodo les locos', 'Range une locomotive au bout d’une voie et souhaite-lui bonne nuit.'],
    ['Le mécanicien', 'Une locomotive est en panne. Remorque-la jusqu’au dépôt.'],
    ['Tout ranger', 'Deux trains, deux voies. Range chacun au bon endroit en cinq coups.'],
  ],
  port: [
    ['La grue travaille', 'Prends un cube avec la grue et pose-le sur le wagon.'],
    ['Le bateau attend', 'Charge trois wagons avant que le bateau parte. Compte jusqu’à trente.'],
    ['Le bon conteneur', 'Trie les cubes par couleur : une grue pour chaque couleur.'],
  ],
  pompiers: [
    ['Pin-pon !', 'Fais la sirène et sors le train de la caserne.'],
    ['Au feu !', 'Un joueur montre où est le feu. Prends le chemin le plus court.'],
    ['Le chronomètre', 'Mesure un tour avec le raccourci et un sans. Combien de secondes gagnées ?'],
  ],
  evitements: [
    ['Pousse-toi !', 'Le petit train se range pour laisser passer le grand.'],
    ['Deux conducteurs', 'Partez en sens contraire et croisez-vous sans vous toucher.'],
    ['Le plan du chef', 'Fais doubler le train lent deux fois en un seul tour.'],
  ],
  centrale: [
    ['En voiture !', 'Fais monter une figurine sur chaque quai.'],
    ['Voie un, deux ou trois ?', 'Le chef annonce une voie. Règle les aiguillages avant le train.'],
    ['L’heure de pointe', 'Trois trains, trois voies. Fais-les tous partir sans collision.'],
  ],
  vallee: [
    ['Le village', 'Pose des maisons dans la vallée et dis bonjour au passage.'],
    ['Le train du haut', 'Un train attend en bas que l’autre ait fini le viaduc.'],
    ['La carte', 'Dessine la vallée vue du ciel, avec la rivière et les deux voies.'],
  ],
  monde: [
    ['Bon voyage', 'Choisis un pays pour chaque virage et dis bonjour.'],
    ['Les bagages', 'Prépare trois wagons : habits, goûter et doudou. N’oublie rien !'],
    ['Quatre-vingts secondes', 'Fais le tour du monde en moins de quatre-vingts secondes, pont compris.'],
  ],
};
