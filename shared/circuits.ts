// Les 50 circuits ajoutés aux 10 premiers. L'écriture des rails est expliquée dans voie.ts.
// `acc` : [accessoire, rang du rail dans la suite à partir de 0, côté (1 gauche, -1 droite)].
// `eau` : rang du rail sous lequel coule le ruisseau.
import type { CircuitSource, Mission, Voie } from './types.ts';
import { voie } from './voie.ts';

// Couleurs d'un circuit : [fond, texte, tapis, bord du tapis, train].
export type Teinte = [bg: string, fg: string, rug: string, rug2: string, loco: string];

const [INK, RED, YEL, PINK, BLUE] = ['#2A1036', '#FF4A2B', '#FFD02E', '#FFC2E2', '#2F3CFF'],
  [CIEL, VERT, MAUVE, CORAIL] = ['#8FD3FF', '#4CCB83', '#C9B2FF', '#FF7A59'],
  TEINTES: Record<string, Teinte> = {
    jaune: [YEL, INK, BLUE, '#1F2ACB', RED],
    rose: [PINK, INK, '#23A566', '#1B8D55', BLUE],
    bleu: [BLUE, '#ffffff', PINK, '#F79CCB', RED],
    ciel: [CIEL, INK, RED, '#E23A1D', BLUE],
    nuit: [CIEL, INK, BLUE, '#1F2ACB', YEL],
    vert: [VERT, INK, INK, '#43205A', YEL],
    mauve: [MAUVE, INK, '#6B3DF0', '#5930CE', RED],
    corail: [CORAIL, INK, INK, '#43205A', YEL],
  };
export const TONS = TEINTES;
type Plus = Partial<Omit<CircuitSource, 'seq' | 'side' | 'sides'>> & {
  sides?: (Omit<Voie, 'seq'> & { seq: string })[];
};
const circuit = (
  id: string,
  title: string,
  age: number,
  ton: string,
  seq: string,
  plus: Plus = {},
): CircuitSource => {
  const [bg, fg, rug, rug2, loco] = TEINTES[ton],
    sides = (plus.sides || []).map((v) => ({ ...v, seq: voie(v.seq) }));
  return { id, title, age: `dès ${age} ans`, bg, fg, rug, rug2, loco, ...plus, seq: voie(seq), sides };
};

// Une moitié qui tourne de 180° posée deux fois se referme toujours exactement.
const deux = (s: string) => s + ' ' + s;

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
  // B2 (deux tenons) et C2 (deux trous) relient deux rails dont les bouts sont pareils.
  // Extensions : rails particuliers BRIO, LUPILU et LILLABO, ponts décorés et bâtiments.
  circuit('sablier', 'Le\nSablier', 4, 'jaune', 'XT< D 5g A1 A2 C2 xt> D 5r A1 A2 B2'),
  circuit('tresse', 'La\nTresse', 5, 'rose', 'XT< A G A XT> D 5r A1 A2 C2 xt< A G A xt> D 5r A1 A2 B2'),
  circuit('raccourci', 'Le Grand\nRaccourci', 4, 'vert', 'T< 2G A1 2G T< 2G A1 2G', {
    sides: [{ de: 0, vers: 1, seq: 'A B2 A1' }],
  }),
  circuit('rotonde', 'La\nRotonde', 4, 'mauve', 'T> D 4G D*PO D 4G', {
    sides: [{ de: 0, seq: 'A*RO' }],
  }),
  circuit('ile', 'L’Île\nau trésor', 4, 'ciel', 'YB< D4 2A A2 YC< 4G D4 2A A1 D4 4G', {
    sides: [{ de: 0, vers: 0, seq: 'G 2R G' }],
  }),
  circuit('quais', 'Les Deux\nQuais', 5, 'corail', deux('YB< D4*GB> D YC< 4G'), {
    sides: [
      { de: 0, vers: 0, seq: 'dg dr A dr dg' },
      { de: 1, vers: 1, seq: 'dg dr A dr dg' },
    ],
  }),
  circuit('chenille', 'La\nChenille', 3, 'vert', deux('dg 2dr dg 4G')),
  circuit('suspendu', 'Le Pont\nsuspendu', 4, 'bleu', 'N+ D^*PS D^*PS N- 4G A G 2R G A 4G', { eau: 1 }),
  circuit('vertige', 'Le Virage\ndu vertige', 4, 'nuit', 'N+ G^ G^*PC D^ 2G^ N- 2G D 2G'),
  circuit(
    'paris',
    'Un Dimanche\nà Paris',
    3,
    'rose',
    'N+ D^*PA N- 2G r 2g G D*RV> A A1*TE> A D*RV> G 2g r 2G',
    {
      eau: 1,
    },
  ),
  circuit('dinos', 'La Vallée des\ndinosaures', 3, 'corail', 'N+ A^*PX N- 4G A*VO> g 2r g A1*DN 4G'),
  circuit('marchandises', 'Le Quai des\nmarchandises', 5, 'jaune', 'L1> A A1 M1> 4G D*EN A1 D*GR 4G', {
    sides: [{ de: 0, vers: 0, seq: 'g D*QC> g' }],
  }),
  circuit('ferry', 'L’Escale\ndu ferry', 3, 'ciel', 'D*PW G r 2G A*BA> 2g D*FE G r 2G A 2g', { eau: 0 }),
  circuit('espace', 'La Base\nspatiale', 3, 'nuit', 'D*SS 2G r 2g G D*FU> 2G r 2g G'),
  circuit('aeroport', 'L’Aéroport\ndu salon', 5, 'bleu', 'L< D D*RV> M< 4G A D*PK> D*AV A 4G', {
    sides: [{ de: 0, vers: 0, seq: 'R A R' }],
  }),
  // Très grands : de 30 à 50 rails, souvent plusieurs coffrets.
  circuit(
    'deballage',
    'Le Grand\nDéballage',
    5,
    'jaune',
    'L1> A PN1 M1> 2G D r 3g A1 2r 2G N+ N- A1 2G D r 3g A1 2r 2G',
    { grand: 1, sides: [{ de: 0, vers: 0, seq: 'g D g' }] },
  ),
  circuit('labyrinthe', 'Le\nLabyrinthe', 5, 'mauve', deux('2G D 2G A1 2r 4g 2r A1'), {
    grand: 1,
    acc: [['TU', 2]],
  }),
  circuit('chateau', 'Le Château\nfort', 4, 'vert', deux(deux('D 2g A1 2r A1 2g')), {
    grand: 1,
    acc: [
      ['TU', 0],
      ['GB', 18, -1],
    ],
  }),
  circuit('croix', 'La Croix\ndes géants', 4, 'corail', deux(deux('A 2G A 2R A 2G')), { grand: 1 }),
  circuit('fleuve', 'Le Long\nFleuve', 4, 'ciel', deux('A G R A1 R G A1 G R A1 R G A 4G'), {
    grand: 1,
    acc: [['ET', 3, -1]],
  }),
  circuit(
    'geant',
    'Le Huit\ngéant',
    4,
    'bleu',
    'H D A A1 2G 3A1 2G 3A1 2G A1 A D h D A A1 2R 3A1 2R 3A1 2R A1 A D',
    {
      grand: 1,
      acc: [['GB', 18, 1]],
    },
  ),
  circuit('russes', 'Montagnes\nrusses', 5, 'nuit', deux('N+ A^ N- N+ A^ N- 2G D R G D 2G'), {
    grand: 1,
    acc: [['TU', 8]],
  }),
  circuit('ligne', 'La Ligne\ndes nuages', 5, 'rose', deux('N+ 2G^ D^ 2R^ D^ 2G^ D^ 2G^ D^ N-'), {
    grand: 1,
  }),
  circuit('triage', 'Le Triage\ngéant', 6, 'mauve', deux('L> O1< D A1 P1< M> 2G D 2G'), {
    grand: 1,
    acc: [['GB', 8, -1]],
    sides: [
      { de: 0, vers: 1, seq: 'G A A1 G' },
      { de: 1, vers: 0, seq: 'r D r' },
      { de: 2, vers: 3, seq: 'G A A1 G' },
      { de: 3, vers: 2, seq: 'r D r' },
    ],
  }),
  circuit(
    'traversee',
    'La Grande\nTraversée',
    6,
    'vert',
    'PL 2G R G R G N+ VI^ N- 2G D A1 A1 D 2G R G R G L> A D A M> 2G',
    { grand: 1, sides: [{ de: 0, vers: 0, seq: 'G D G' }], eau: 8, acc: [['TU', 12]] },
  ),
];
// Trois missions par circuit : 2-3 ans, 4-5 ans, 6 ans et plus. Chacune : titre, début, puis suite et fin de l’histoire.
export const MISSIONS_SUITE: Record<string, Mission[]> = {
  manege: [
    [
      'En voiture !',
      'Fais monter un doudou sur le wagon et offre-lui trois tours de manège.',
      'Le doudou veut aller plus vite. Encore un tour !',
      'Le manège s’arrête. Le doudou descend et te fait un bisou.',
    ],
    [
      'Le bon arrêt',
      'Arrête le train pile devant celui qui lève la main.',
      'Le voyageur monte, puis choisit le prochain arrêt.',
      'Dernier tour : prends tous les voyageurs d’un coup.',
    ],
    [
      'Manège musical',
      'Le train roule tant que quelqu’un chante. Silence, tout s’arrête !',
      'Chantez tout doucement : le train ralentit. Plus fort : il accélère !',
      'Le dernier qui rit quand tout s’arrête choisit la chanson suivante.',
    ],
  ],
  savonnette: [
    [
      'Le train du bain',
      'Le train passe sous le tunnel et ressort tout propre. Dis « tout beau » !',
      'Frotte le train avec ta main. Frotte, frotte !',
      'Il est tout propre. Sèche-le avec un petit tissu.',
    ],
    [
      'Lavage express',
      'Pose un cube sale à l’entrée du tunnel. Le train doit le pousser de l’autre côté.',
      'Un deuxième cube attend, et il est encore plus sale !',
      'Montre les cubes propres à tout le monde. Ça brille !',
    ],
    [
      'Combien de bulles ?',
      'Devine combien de secondes dure un tour, puis compte pour vérifier.',
      'Et pour trois tours ? Fais le calcul avant d’essayer.',
      'Trouve une allure qui fait un tour en dix secondes pile.',
    ],
  ],
  marche: [
    [
      'Les pommes',
      'Charge des pommes ou des cubes rouges et livre-les devant la gare.',
      'Un voyageur a faim. Donne-lui une pomme.',
      'Il reste des pommes ? Compte-les, puis range-les dans le panier.',
    ],
    [
      'La liste de courses',
      'Un joueur demande trois aliments. L’autre les ramène dans le bon ordre.',
      'Le client a oublié quelque chose. Ajoute un quatrième aliment !',
      'Tout est là. Prépare le repas et mettez-vous à table.',
    ],
    [
      'La marchande',
      'Chaque wagon livré rapporte une pièce. Qui en a cinq en premier ?',
      'Un wagon coûte deux pièces. Faut-il acheter ou garder son argent ?',
      'Fermez la caisse. Comptez les pièces de chaque joueur.',
    ],
  ],
  cacahuete: [
    [
      'Coucou d’en face',
      'Assieds-toi d’un côté. Fais coucou au train chaque fois qu’il passe.',
      'Cache tes yeux. Quand tu entends le train, regarde !',
      'Dernier passage : envoie-lui un bisou.',
    ],
    [
      'Le trésor de l’écureuil',
      'Cache une noisette dans un creux du circuit. Le train part la chercher.',
      'L’écureuil a changé la cachette. Dis « chaud » ou « froid » au conducteur.',
      'Trésor trouvé ! Rapporte-le à l’écureuil pour son goûter.',
    ],
    [
      'Tout en virages',
      'Fais un tour complet sans perdre le chargement, même au milieu.',
      'Mets deux cubes l’un sur l’autre et recommence.',
      'Fais le même tour dans l’autre sens. Est-ce plus facile ?',
    ],
  ],
  etoile: [
    [
      'Les animaux de la mer',
      'Pose un animal au bout de chaque branche et dis son nom au passage.',
      'Un animal veut monter. Emmène-le voir son voisin.',
      'Ramène chaque animal à sa place. Bonne nuit, la mer !',
    ],
    [
      'Quatre livraisons',
      'Dépose une couleur différente dans chaque branche de l’étoile.',
      'Les couleurs se sont mélangées ! Déplace-les toutes d’une branche.',
      'Ferme les yeux et dis quelle couleur se trouve où.',
    ],
    [
      'L’ordre secret',
      'Un joueur pense à une branche. L’autre la trouve en trois questions.',
      'Échangez. Cette fois, il n’y a que deux questions.',
      'Inventez un ordre de visite des branches et suivez-le sans vous tromper.',
    ],
  ],
  ferme: [
    [
      'Meuh !',
      'Fais le bruit d’un animal chaque fois que le train passe devant l’étable.',
      'Un animal a soif. Apporte-lui à boire en train.',
      'Les animaux sont contents. Faites tous les cris en même temps !',
    ],
    [
      'Tout le monde rentre',
      'La nuit tombe. Ramène les animaux à l’étable, un par wagon.',
      'Il manque un animal ! Cherche-le autour du circuit.',
      'Tous sont rentrés. Compte-les et ferme l’étable.',
    ],
    [
      'Le bon foin',
      'Trois ballots pour la vache, deux pour le cheval. Prépare le bon train.',
      'Le cheval a encore faim : deux ballots de plus. Combien en tout ?',
      'Le foin est livré. Range les wagons du plus chargé au plus léger.',
    ],
  ],
  os: [
    [
      'Le chien a faim',
      'Le train apporte un os au chien. Donne-le lui en sortant du tunnel.',
      'Le chien remercie le train. Fais « ouaf ouaf ! »',
      'Le chien fait la sieste. Passe tout doucement.',
    ],
    [
      'Cherche, trouve',
      'Cache un petit objet près d’un virage. Le train aide à le retrouver.',
      'À toi de conduire. L’autre cache l’objet ailleurs.',
      'Cachez deux objets à la fois. Le train rapporte les deux.',
    ],
    [
      'D’un bout à l’autre',
      'Qui fait un tour en touchant le train le moins de fois ?',
      'Recommence en marche arrière. Combien de fois cette fois-ci ?',
      'Trouve les endroits où le train a besoin d’aide et marque-les.',
    ],
  ],
  lune: [
    [
      'Bonne nuit',
      'Le train dit bonne nuit à chaque arbre, tout doucement.',
      'Un arbre a peur du noir. Caresse-le tout doucement.',
      'La lune est là. Arrête le train et ferme les yeux.',
    ],
    [
      'Mission lune',
      'Compte à rebours de cinq à zéro, puis décollage du train fusée.',
      'La fusée se pose. Marche très lentement, comme sur la lune.',
      'Ramasse un caillou de lune et rapporte-le sur Terre.',
    ],
    [
      'Feu rouge, feu vert',
      'Un joueur est le signal. Le train s’arrête dès qu’il dit « rouge ».',
      'Piège : le signal dit « rose » ou « bleu », et le train continue.',
      'Échangez les rôles. Le premier qui se trompe remet le train au départ.',
    ],
  ],
  serpent: [
    [
      'Pssss',
      'Fais le bruit du serpent quand le train entre dans le tunnel.',
      'Le serpent ressort ! Fais bouger ta main comme lui.',
      'Le serpent s’enroule pour dormir. Fais-toi tout petit.',
    ],
    [
      'Ne réveille pas le serpent',
      'Fais un tour complet sans le moindre bruit.',
      'Il a bougé ! Arrête tout et compte jusqu’à cinq dans ta tête.',
      'Ouf, il dort. Apporte-lui un cadeau sans faire de bruit.',
    ],
    [
      'La mue',
      'Change un wagon à chaque tour. Au bout de quatre, le train est tout neuf.',
      'Remets les wagons du début, dans l’ordre, de mémoire.',
      'Invente un train serpent : une couleur sur deux jusqu’au bout.',
    ],
  ],
  dragon: [
    [
      'Le dragon dort',
      'Passe tout doucement devant sa tête, puis file !',
      'Il ouvre un œil ! Arrête le train et ne bouge plus.',
      'Il sourit, il est gentil. Fais-lui un grand coucou.',
    ],
    [
      'L’œuf du dragon',
      'Transporte une balle ou un œuf en bois sans le faire tomber.',
      'Le dragon cherche son œuf. Ramène-le près de sa tête.',
      'L’œuf s’ouvre ! Invente le cri et le nom du bébé dragon.',
    ],
    [
      'Le trésor',
      'Le train doit prendre trois trésors avant que le dragon compte jusqu’à vingt.',
      'Cette fois, le dragon compte les yeux fermés et se retourne quand il veut.',
      'Partagez le trésor en parts égales. Qu’est-ce qui reste ?',
    ],
  ],
  bosse: [
    [
      'Hop, le chameau !',
      'Crie « hop ! » quand le train arrive tout en haut.',
      'Le train descend. Dis « ouiii ! » jusqu’en bas.',
      'Le chameau a soif. Offre-lui un verre d’eau pour de faux.',
    ],
    [
      'La traversée du désert',
      'Le train doit apporter un verre de dînette au chameau sans le renverser.',
      'Le vent se lève ! Tourne autour du circuit en soufflant.',
      'Le chameau a bu. Emmène-le en haut de sa bosse pour voir le désert.',
    ],
    [
      'Roue libre',
      'Lâche un wagon en haut de la bosse. Jusqu’où va-t-il ?',
      'Recommence avec un cube sur le wagon. Va-t-il plus loin ?',
      'Mesure le meilleur essai avec des rails ou une règle.',
    ],
  ],
  metro: [
    [
      'Tout en haut',
      'Lève les bras quand le train passe en hauteur.',
      'Le métro redescend. Baisse les bras et touche le sol.',
      'Tout le monde descend ! Fais sortir un doudou.',
    ],
    [
      'Les stations',
      'Donne un nom à trois stations et annonce-les à chaque passage.',
      'Un voyageur s’est endormi et a raté sa station. Ramène-le !',
      'Dernière station : souhaite une bonne soirée à tout le monde.',
    ],
    [
      'Rien ne tombe',
      'Ajoute un cube par tour. Combien le métro en porte-t-il là-haut ?',
      'Un cube tombe ? Cherche pourquoi et change sa place.',
      'Dessine le meilleur chargement pour t’en souvenir.',
    ],
  ],
  toits: [
    [
      'Bonjour les oiseaux',
      'Pose un animal sous le pont et salue-le depuis le tramway.',
      'L’animal veut voir les toits. Fais-le monter.',
      'Il redescend et rentre chez lui. Au revoir, les oiseaux !',
    ],
    [
      'Le facteur des toits',
      'Dépose une lettre à chaque virage en hauteur.',
      'Un oiseau a pris une lettre. Retrouve-la et livre-la.',
      'Ouvre la dernière lettre et invente ce qui est écrit.',
    ],
    [
      'Panne en l’air',
      'Le tramway est bloqué en haut. Comment ramener les passagers ?',
      'Un deuxième tramway arrive. Peut-il pousser le premier ?',
      'Tous sauvés ! Écris trois règles pour éviter la prochaine panne.',
    ],
  ],
  viaduc: [
    [
      'Sous les arches',
      'Fais passer un petit bateau sous le viaduc.',
      'Le train arrive au-dessus. Dis-lui « coucou, là-haut ! »',
      'Le bateau rentre au port. Range-le près d’un arbre.',
    ],
    [
      'La rivière monte',
      'Sauve les animaux restés au bord de l’eau avant le prochain train.',
      'Un animal a peur du train. Trouve comment le rassurer.',
      'L’eau redescend. Ramène chaque animal chez lui.',
    ],
    [
      'L’ingénieur',
      'Dessine ton propre viaduc, puis compare avec le vrai.',
      'Ton viaduc a-t-il assez d’arches ? Change ton dessin.',
      'Construis ton viaduc avec des cubes, à côté du vrai.',
    ],
  ],
  levant: [
    [
      'Le bateau passe',
      'Lève le pont, fais passer un bateau, puis baisse-le.',
      'Le train attend. Dis-lui « c’est à toi ! » quand le pont est baissé.',
      'Un autre bateau arrive. Recommence tout seul.',
    ],
    [
      'Le gardien du pont',
      'Un joueur garde le pont. Le train doit demander la permission.',
      'Le gardien veut un mot de passe. Inventez-le ensemble.',
      'Le gardien prend le train, et le conducteur garde le pont.',
    ],
    [
      'À l’heure pile',
      'Lève et baisse le pont sans jamais arrêter le train.',
      'Le bateau passe un tour sur deux. Compte pour ne pas te tromper.',
      'Fais passer trois bateaux à la suite sans ralentir.',
    ],
  ],
  volant: [
    [
      'Dessus, dessous',
      'Dis « dessus » ou « dessous » à chaque passage au milieu.',
      'Le train est dessous. Cache-toi comme lui sous tes mains.',
      'Il est dessus ! Mets-toi debout, le plus haut possible.',
    ],
    [
      'Le grand huit',
      'Un passager courageux monte. Fais-lui faire trois tours.',
      'Le passager raconte ce qu’il voit tout en haut.',
      'Il n’a plus peur ! Invite un ami pour le dernier tour.',
    ],
    [
      'Rendez-vous au pont',
      'Fais passer deux trains au milieu au même moment, un en haut, un en bas.',
      'Un train ralentit. Lequel doit attendre pour garder le rendez-vous ?',
      'Réussissez trois rendez-vous de suite.',
    ],
  ],
  noeud: [
    [
      'Droite, gauche',
      'Montre avec la main de quel côté le train tourne.',
      'Tourne sur toi-même avec le train. Attention, la tête tourne !',
      'Le train s’arrête au milieu. Arrête-toi aussi.',
    ],
    [
      'Le cadeau',
      'Le train emballe un cadeau : trois tours complets pour faire le nœud.',
      'Écris ou dessine le nom de celui qui reçoit le cadeau.',
      'Livre le cadeau et regarde sa surprise !',
    ],
    [
      'Priorité',
      'Deux trains, un croisement. Inventez la règle qui évite le choc.',
      'Ajoutez un signal que tout le monde peut voir.',
      'Testez votre règle pendant dix tours. Faut-il la changer ?',
    ],
  ],
  poele: [
    [
      'Une crêpe !',
      'Pose une crêpe de dînette ou un cube dans la petite boucle. Le train le livre dans la grande.',
      'Miam ! Fais semblant de manger la crêpe.',
      'Encore une ! Donne-la à quelqu’un que tu aimes.',
    ],
    [
      'Le chef',
      'Commande une crêpe avec trois ingrédients. Le train va tout chercher.',
      'Le client a changé d’avis : enlève un ingrédient.',
      'La crêpe est prête. Fais-la sauter trois fois, puis sers-la.',
    ],
    [
      'Petite ou grande ?',
      'Devine quelle boucle prend le plus de temps, puis chronomètre.',
      'Combien de petites boucles fais-tu pendant une grande ?',
      'Vérifie avec deux trains qui partent en même temps.',
    ],
  ],
  depot: [
    [
      'Dodo les locos',
      'Range une locomotive au bout d’une voie et souhaite-lui bonne nuit.',
      'Mets-lui une couverture. Un mouchoir, c’est parfait.',
      'C’est le matin. Réveille-la avec un « tchou tchou » !',
    ],
    [
      'Le mécanicien',
      'Une locomotive est en panne. Remorque-la jusqu’au dépôt.',
      'Trouve la panne : tape, écoute et tourne les roues.',
      'C’est réparé ! Fais un tour d’essai, puis ramène le mécanicien.',
    ],
    [
      'Tout ranger',
      'Deux trains, deux voies. Range chacun au bon endroit en cinq coups.',
      'Un troisième train arrive. Combien de coups faut-il maintenant ?',
      'Sors-les dans l’ordre inverse, sans en coincer un seul.',
    ],
  ],
  port: [
    [
      'La grue travaille',
      'Prends un cube avec la grue et pose-le sur le wagon.',
      'Le wagon est chargé. Emmène le cube faire un tour.',
      'Repose le cube avec la grue. Bravo, grutier !',
    ],
    [
      'Le bateau attend',
      'Charge trois wagons avant que le bateau parte. Compte jusqu’à trente.',
      'Une vague secoue le bateau ! Remets un cube tombé.',
      'Le bateau s’en va. Fais la corne et un signe de la main.',
    ],
    [
      'Le bon conteneur',
      'Trie les cubes par couleur : une grue pour chaque couleur.',
      'Un conteneur est abîmé. Mets-le de côté et annonce sa couleur.',
      'Dessine le plan du bateau : où va chaque couleur ?',
    ],
  ],
  pompiers: [
    [
      'Pin-pon !',
      'Fais la sirène et sors le train de la caserne.',
      'Arrose le feu avec un tuyau pour de faux. Pschhh !',
      'Le feu est éteint. Le train rentre à la caserne.',
    ],
    [
      'Au feu !',
      'Un joueur montre où est le feu. Prends le chemin le plus court.',
      'Il y a quelqu’un à sauver. Fais-le monter dans le train.',
      'Deuxième alerte ! L’autre joueur conduit cette fois.',
    ],
    [
      'Le chronomètre',
      'Mesure un tour avec le raccourci et un sans. Combien de secondes gagnées ?',
      'Le raccourci est fermé. Prépare un autre plan avec l’équipe.',
      'Trois alertes à la suite : essayez de battre votre temps à chaque fois.',
    ],
  ],
  evitements: [
    [
      'Pousse-toi !',
      'Le petit train se range pour laisser passer le grand.',
      'Le grand est passé. Le petit dit merci et repart.',
      'C’est au grand de se ranger. Chacun son tour !',
    ],
    [
      'Deux conducteurs',
      'Partez en sens contraire et croisez-vous sans vous toucher.',
      'Dites-vous bonjour en vous croisant. Qui s’arrête, qui passe ?',
      'Faites trois croisements de suite sans vous parler.',
    ],
    [
      'Le plan du chef',
      'Fais doubler le train lent deux fois en un seul tour.',
      'Le train lent transporte un verre vide. Il ne doit pas tomber.',
      'Écris le plan en trois lignes pour un autre conducteur.',
    ],
  ],
  centrale: [
    [
      'En voiture !',
      'Fais monter une figurine sur chaque quai.',
      'Un voyageur a oublié son doudou ! Rends-le-lui.',
      'Le train est plein. Dis « attention au départ ! »',
    ],
    [
      'Voie un, deux ou trois ?',
      'Le chef annonce une voie. Règle les aiguillages avant le train.',
      'Une voie est en travaux. Le chef n’en a plus que deux.',
      'Le chef annonce deux voies à la suite. Souviens-t’en !',
    ],
    [
      'L’heure de pointe',
      'Trois trains, trois voies. Fais-les tous partir sans collision.',
      'Un train doit partir en premier. Change l’ordre des départs.',
      'Dessine le tableau de la gare avec les trois départs.',
    ],
  ],
  vallee: [
    [
      'Le village',
      'Pose des maisons dans la vallée et dis bonjour au passage.',
      'Un habitant veut faire un tour. Ouvre-lui la porte du train.',
      'Il rentre à la maison. Dis bonne nuit au village.',
    ],
    [
      'Le train du haut',
      'Un train attend en bas que l’autre ait fini le viaduc.',
      'C’est au train du bas de monter. L’autre attend à son tour.',
      'Les deux trains se retrouvent au village. Faites la fête !',
    ],
    [
      'La carte',
      'Dessine la vallée vue du ciel, avec la rivière et les deux voies.',
      'Ajoute sur ta carte un endroit secret.',
      'Donne ta carte à quelqu’un. Trouve-t-il le secret ?',
    ],
  ],
  monde: [
    [
      'Bon voyage',
      'Choisis un pays pour chaque virage et dis bonjour.',
      'Goûte un plat du pays pour de faux. C’est bon ?',
      'On rentre à la maison. Fais un gros câlin.',
    ],
    [
      'Les bagages',
      'Prépare trois wagons : habits, goûter et doudou. N’oublie rien !',
      'La douane ! Ouvre les wagons et dis ce qu’il y a dedans.',
      'Bien arrivé. Défais les bagages : qu’as-tu rapporté ?',
    ],
    [
      'Quatre-vingts secondes',
      'Fais le tour du monde en moins de quatre-vingts secondes, pont compris.',
      'Une tempête ferme le pont pendant dix secondes. Garde ton calme !',
      'Note ton temps et le nom de trois pays traversés.',
    ],
  ],
  deballage: [
    [
      'Tout le bac !',
      'Cherche les rails de la même forme et tends-les à celui qui construit.',
      'Trouve le plus grand rail. Et le plus petit ?',
      'Le circuit est fini. Lance le train tout seul !',
    ],
    [
      'Chef de chantier',
      'Un joueur lit le plan, l’autre pose. Changez de rôle à chaque virage.',
      'Il manque une pièce ! Décris-la sans dire son nom.',
      'Le dernier rail se pose à deux. Un, deux, trois !',
    ],
    [
      'Sans se tromper',
      'Montez tout le circuit en moins de vingt minutes.',
      'Une erreur ? Cherchez-la sans tout démonter.',
      'Chacun cite le rail le plus difficile à poser et dit pourquoi.',
    ],
  ],
  labyrinthe: [
    [
      'Il est passé où ?',
      'Suis le train du doigt sans le perdre.',
      'Il tourne, il tourne ! Fais tourner ton doigt avec lui.',
      'Le voilà sorti. Dis « trouvé ! »',
    ],
    [
      'La sortie',
      'Cache un jeton dans un couloir. Le train doit le retrouver.',
      'Un monstre gentil bloque un couloir. Fais-le rire pour passer.',
      'Cache le trésor pour le joueur suivant.',
    ],
    [
      'Le plan secret',
      'Dessine le labyrinthe de mémoire, puis compare avec le vrai.',
      'Guide le train avec seulement « gauche », « droite » et « stop ».',
      'Dessine un raccourci. Quels rails faudrait-il pour le construire ?',
    ],
  ],
  chateau: [
    [
      'Bonjour le roi',
      'Pose le roi au milieu et salue-le à chaque tour.',
      'Le roi a faim. Apporte-lui son goûter en train.',
      'Le roi danse ! Danse avec lui.',
    ],
    [
      'La garde',
      'Mets un garde à chaque coin. Le train leur apporte à manger.',
      'Un garde dort. Réveille-le avec le klaxon.',
      'Changez les gardes de coin, sans quitter le château des yeux.',
    ],
    [
      'L’assaut',
      'Fais entrer trois wagons au château sans que le garde te voie bouger.',
      'Le garde peut se retourner quand il veut. Si tu bouges, tu recules.',
      'Le château est pris ! Signez la paix et choisissez un nouveau roi.',
    ],
  ],
  croix: [
    [
      'Les quatre maisons',
      'Pose un doudou au bout de chaque branche et rends-lui visite.',
      'Un doudou s’ennuie. Emmène-le chez son ami.',
      'Tous ensemble ! Fais un câlin à chaque doudou.',
    ],
    [
      'Le grand facteur',
      'Livre une lettre de couleur dans chaque branche.',
      'Deux lettres sont tombées. Retrouve la branche de chacune.',
      'La dernière lettre est pour toi. Qui te l’a écrite ?',
    ],
    [
      'Course en équipe',
      'Chacun garde une branche et relance le train dès qu’il arrive.',
      'Un relais doit se passer sans parler.',
      'Comptez les secondes d’un tour et gagnez-en deux au suivant.',
    ],
  ],
  fleuve: [
    [
      'Au fil de l’eau',
      'Fais nager un poisson à côté du train, d’un bout à l’autre.',
      'Le poisson saute hors de l’eau. Saute avec lui !',
      'Le poisson est arrivé à la mer. Dis-lui au revoir.',
    ],
    [
      'Les escales',
      'Choisis quatre villes au bord du fleuve et annonce-les.',
      'À une escale, un passager monte avec un drôle de bagage. Qu’est-ce que c’est ?',
      'Terminus ! Redis les quatre villes dans l’ordre.',
    ],
    [
      'Le grand voyage',
      'Estime la longueur du circuit en pas, puis mesure-la avec un mètre.',
      'Combien de longueurs de train faut-il pour faire tout le tour ?',
      'Compare tes trois mesures. Laquelle est la plus précise ?',
    ],
  ],
  geant: [
    [
      'Coucou, au revoir',
      'Dis coucou quand le train arrive et au revoir quand il repart.',
      'Le train fait un grand huit. Dessine-le avec ton doigt.',
      'Il revient encore ! Tape dans tes mains.',
    ],
    [
      'Le carrefour',
      'Un joueur règle la circulation au milieu avec les mains.',
      'Un piéton veut traverser. Arrête les trains.',
      'Échangez : le conducteur règle la circulation.',
    ],
    [
      'Trois trains',
      'Fais rouler trois trains sans jamais en arrêter un au croisement.',
      'Un train change de sens. Préparez-vous avant de le lancer.',
      'Tenez dix tours. Si ça touche, on repart de zéro.',
    ],
  ],
  russes: [
    [
      'Ouh là là !',
      'Lève les bras à chaque descente.',
      'On remonte. Dis « hop, hop, hop ! »',
      'Tout en bas ! Assieds-toi par terre.',
    ],
    [
      'Compte les bosses',
      'Combien de montées en un tour ? Et en trois tours ?',
      'Fais monter un passager et imite son cri à chaque bosse.',
      'Combien de descentes en tout ? Compte avec lui.',
    ],
    [
      'Le poids lourd',
      'Charge le train au maximum. Passe-t-il les quatre bosses ?',
      'Enlève un cube à la fois. Combien en porte-t-il sans glisser ?',
      'Trouve la bosse la plus difficile et dis pourquoi.',
    ],
  ],
  ligne: [
    [
      'Dans les nuages',
      'Pose du coton sous les ponts et traverse les nuages.',
      'Il pleut ! Fais la pluie avec tes doigts.',
      'Le soleil revient. Souris au train.',
    ],
    [
      'Le contrôleur',
      'Vérifie les billets avant chaque montée.',
      'Un voyageur a perdu son billet. Aide-le à le retrouver.',
      'Tout le monde a son billet. Le contrôleur dit « bon voyage ! »',
    ],
    [
      'Pont solide',
      'Trouve la pile la plus utile. Que se passe-t-il si on la déplace ?',
      'Charge le train de trois cubes. Le pont tient-il encore ?',
      'Explique à quelqu’un comment placer les piles.',
    ],
  ],
  triage: [
    [
      'Par ici !',
      'Montre du doigt la voie que le train va prendre.',
      'Le train s’est trompé ! Ramène-le sur la bonne voie.',
      'Chaque train a sa place. Dis-leur bonne nuit.',
    ],
    [
      'Chaque chose à sa voie',
      'Une couleur de wagon par voie. Range-les toutes.',
      'Un wagon perdu arrive, d’une autre couleur. Où va-t-il ?',
      'Forme un train avec un wagon de chaque voie.',
    ],
    [
      'Le grand horaire',
      'Écris l’heure de départ de trois trains et fais-les partir à temps.',
      'Une voie ferme. Change l’horaire sans annuler de train.',
      'Donne ton horaire à un autre chef. Arrive-t-il à le suivre ?',
    ],
  ],
  sablier: [
    [
      'Le sable coule',
      'Suis le train du doigt : il part d’un côté et revient de l’autre.',
      'Le train est au milieu. Dis « top ! »',
      'Retourne-toi, comme le sablier, et regarde de l’autre côté.',
    ],
    [
      'Une minute pile',
      'Lance le train et ferme les yeux. Dis « stop » quand il a fait trois tours.',
      'Recommence avec cinq tours. Écoute bien les rails !',
      'À toi de lancer. L’autre ferme les yeux.',
    ],
    [
      'Pas en même temps',
      'Deux trains, un seul passage au milieu. Lequel ralentit ?',
      'Faites passer les trains un par un : gauche, droite, gauche, droite.',
      'Trouvez la vitesse qui évite tout arrêt. Tenez cinq tours.',
    ],
  ],
  tresse: [
    [
      'La coiffeuse',
      'Dis « croisé ! » chaque fois que le train passe sur une double courbe.',
      'Croise les bras, puis ouvre-les comme la tresse.',
      'La tresse est finie. Comme elle est belle !',
    ],
    [
      'Le ruban',
      'Le train livre un ruban à chaque bout de la tresse, puis revient au milieu.',
      'Le ruban s’est emmêlé ! Fais un tour à l’envers pour le défaire.',
      'Attache le ruban au dernier wagon et fais un tour d’honneur.',
    ],
    [
      'Combien de fois ?',
      'Combien de croisements en un tour ? Compte, puis vérifie avec le doigt.',
      'Essaie aussi dans l’autre sens. Trouves-tu le même nombre ?',
      'Dessine la tresse sans lever ton crayon.',
    ],
  ],
  raccourci: [
    [
      'Par le milieu',
      'Pose un doudou au milieu du circuit et va le chercher en train.',
      'Le doudou est monté. Ramène-le en faisant le grand tour.',
      'Il est arrivé. Fais-lui un gros câlin.',
    ],
    [
      'Lequel est le plus court ?',
      'Un joueur fait le grand tour, l’autre prend le raccourci. Qui arrive en premier ?',
      'Celui du grand tour part en avance. Combien de secondes lui faut-il ?',
      'Échangez les chemins et refaites la course.',
    ],
    [
      'Le bon virage',
      'Devine de quel côté le train tourne en sortant du raccourci, puis essaie.',
      'Fais le même trajet en marche arrière. Où arrives-tu ?',
      'Dessine le circuit avec des flèches pour montrer les chemins possibles.',
    ],
  ],
  rotonde: [
    [
      'Bonne nuit, le train',
      'Pousse la locomotive jusqu’au dépôt et ferme la porte tout doucement.',
      'Toc, toc, toc ! Frappe à la porte. Qui dort là ?',
      'La porte s’ouvre. La locomotive sort, toute contente.',
    ],
    [
      'Le bon garage',
      'Donne une place à chaque train. Le chef dit lequel doit rentrer.',
      'Un train refuse de dormir. Raconte-lui une petite histoire.',
      'Ils dorment tous. Éteins la lumière du dépôt : clic !',
    ],
    [
      'Marche arrière',
      'Fais entrer tout le train au dépôt en reculant, sans perdre un wagon.',
      'Recommence en guidant le conducteur à la voix.',
      'Ressors et range le train en moins de trente secondes.',
    ],
  ],
  ile: [
    [
      'Le coffre',
      'Cache un trésor entre les deux voies. Le train s’arrête pour le prendre.',
      'Ouvre le coffre. Qu’est-ce qu’il y a dedans ?',
      'Le train emporte le trésor à la maison. Hourra !',
    ],
    [
      'Les pirates',
      'Un joueur garde l’île. L’autre passe par la voie qu’il ne regarde pas.',
      'Le pirate a entendu un bruit ! Arrête le train.',
      'Le pirate veut devenir ton ami. Partagez le trésor.',
    ],
    [
      'La carte au trésor',
      'Dessine l’île et ses deux voies, puis marque d’une croix ta cachette.',
      'Écris trois indices pour aller jusqu’à la croix.',
      'Donne la carte à un autre joueur et regarde-le chercher.',
    ],
  ],
  quais: [
    [
      'Bonjour, au revoir',
      'Dis bonjour au premier quai et au revoir au second.',
      'Une figurine attend. Fais-la monter au premier quai.',
      'Elle descend au second quai. Bonne journée !',
    ],
    [
      'Quai un ou quai deux ?',
      'Le chef annonce un quai. Le conducteur prend la bonne voie.',
      'Le chef change d’avis au dernier moment. Arrête-toi à temps !',
      'Échangez : le conducteur devient chef.',
    ],
    [
      'La correspondance',
      'Deux trains arrivent ensemble. Échange leurs passagers avant le départ.',
      'Un voyageur s’est trompé de train. Comment le ramener ?',
      'Refaites l’échange en moins de vingt secondes.',
    ],
  ],
  chenille: [
    [
      'Elle ondule',
      'Bouge comme une chenille quand le train passe dans les petits virages.',
      'La chenille s’arrête pour manger. Croque, croque !',
      'Elle devient papillon. Vole avec tes bras !',
    ],
    [
      'La feuille à croquer',
      'Dépose une feuille à chaque creux. La chenille les mange une par une.',
      'La chenille a trop mangé. Elle avance tout doucement.',
      'Elle s’endort. Invente les couleurs de son papillon.',
    ],
    [
      'Demi ou entière ?',
      'Trouve combien de demi-courbes font la même chose qu’une grande courbe.',
      'Cherche les deux creux les plus éloignés. Combien de rails les séparent ?',
      'Remplace une grande courbe par des demi-courbes et vérifie.',
    ],
  ],
  suspendu: [
    [
      'Tout là-haut',
      'Dis « coucou » aux bateaux quand le train passe sur le pont.',
      'Un bateau répond. Fais « pouet ! »',
      'Le train est de l’autre côté. Applaudis !',
    ],
    [
      'Le vent souffle',
      'Souffle sur le train pendant la traversée. Il doit rester sur le pont.',
      'Une tempête ! Soufflez à deux. Faut-il ralentir ?',
      'Le vent se calme. Pose un drapeau de l’autre côté du pont.',
    ],
    [
      'Le poids du train',
      'Ajoute un cube à chaque passage. Le pont tient-il avec dix cubes ?',
      'Mets tous les cubes sur un seul wagon. Le train monte-t-il encore ?',
      'Dessine le pont et montre où il porte le plus de poids.',
    ],
  ],
  vertige: [
    [
      'Tiens-toi bien',
      'Donne la main à un doudou pendant le virage en hauteur.',
      'Ouf, c’est passé ! Souffle un grand coup.',
      'Le doudou est très fier. Dis-lui bravo.',
    ],
    [
      'Le photographe',
      'Trouve le meilleur endroit pour voir le train de face dans le virage.',
      'Le train ralentit pour la photo. Dis « souriez ! »',
      'Dessine ta photo ou fais semblant de la montrer à tout le monde.',
    ],
    [
      'Au ralenti',
      'Fais passer un wagon chargé là-haut sans toucher les barrières.',
      'Recommence avec un chargement plus haut. Qu’est-ce qui change ?',
      'Écris la vitesse conseillée sur un petit panneau.',
    ],
  ],
  paris: [
    [
      'La grande tour',
      'Montre la tour du doigt chaque fois que le train passe devant.',
      'Elle brille ! Ouvre et ferme tes mains comme des étoiles.',
      'C’est l’heure du goûter. Donne un croissant pour de faux à la tour.',
    ],
    [
      'Le bateau-mouche',
      'Fais passer un bateau sous le pont en même temps que le train dessus.',
      'Les voyageurs du bateau saluent ceux du train. Fais les deux voix.',
      'Tout le monde descend au pied de la tour. Dites « ouistiti ! »',
    ],
    [
      'Le guide',
      'Invente trois choses à raconter aux voyageurs pendant le tour.',
      'Un voyageur pose une question difficile. Trouve une réponse !',
      'Dessine la carte postale de ton dimanche.',
    ],
  ],
  dinos: [
    [
      'Grrr !',
      'Fais le cri du dinosaure quand le train arrive près de lui.',
      'Il a faim. Donne-lui des feuilles pour de faux.',
      'Il est ton ami. Fais-lui une caresse.',
    ],
    [
      'Le volcan se réveille',
      'Sauve trois animaux en train avant la fin du compte à rebours.',
      'La fumée arrive ! Choisis le chemin le plus sûr.',
      'Le volcan se rendort. Ramène les animaux chez eux.',
    ],
    [
      'Le pont s’écroule',
      'Le pont est fermé. Trouve comment faire traverser les passagers.',
      'Un dinosaure veut aider. Que peut-il porter ou tirer ?',
      'Le pont est réparé. Teste-le avec un wagon, puis avec tout le train.',
    ],
  ],
  marchandises: [
    [
      'Charge et roule',
      'Pose un cube sur le wagon au quai, puis dépose-le près de la grue.',
      'Encore un cube ! Il voyage avec son copain.',
      'Le quai est vide. Bon travail !',
    ],
    [
      'La commande',
      'Le client veut deux cubes rouges et un bleu. Prépare son train.',
      'Un deuxième client veut la même chose, mais à l’envers.',
      'Livre les deux trains et demande aux clients de vérifier.',
    ],
    [
      'Livraison à l’heure',
      'Charge au quai pendant que l’autre train passe. Personne ne doit attendre.',
      'Une livraison urgente arrive. Change l’ordre sans bloquer la voie.',
      'Compte les cubes livrés en cinq tours. Peux-tu faire mieux ?',
    ],
  ],
  ferry: [
    [
      'Tut tut !',
      'Imite la corne du bateau quand le train passe le pont.',
      'Le bateau bouge sur les vagues. Balance-toi comme lui.',
      'Le bateau s’en va. Fais un grand au revoir.',
    ],
    [
      'Embarquement',
      'Le train amène les voyageurs au ferry. Fais-les monter un par un.',
      'Une voiture veut monter aussi. Trouve-lui une place.',
      'Le ferry arrive sur une île. Qui habite là ?',
    ],
    [
      'La marée',
      'Le ferry part dans cinq tours. Combien de voyageurs peux-tu lui amener ?',
      'Un voyageur est en retard. Le ferry l’attend-il ? Votez !',
      'Dessine le ferry et la place de chaque voyageur.',
    ],
  ],
  espace: [
    [
      'Décollage !',
      'Compte cinq, quatre, trois, deux, un, puis fais décoller la fusée.',
      'On flotte ! Bouge tout doucement les bras.',
      'La fusée revient sur Terre. Atterris assis sur le tapis.',
    ],
    [
      'Le ravitaillement',
      'Apporte de l’eau, à manger et un doudou aux astronautes.',
      'Un astronaute a perdu sa botte dans l’espace. Retrouve-la !',
      'La base est prête. Invente le nom de ta planète.',
    ],
    [
      'Sans un mot',
      'Dans l’espace, on n’entend rien. Guide le conducteur seulement par gestes.',
      'Un nouveau geste veut dire « danger ». Choisissez-le ensemble.',
      'Refaites le trajet avec les rôles échangés, toujours sans un mot.',
    ],
  ],
  aeroport: [
    [
      'L’avion s’envole',
      'Écarte les bras comme un avion quand le train passe devant lui.',
      'L’avion se pose. Plie les bras et roule doucement.',
      'Les voyageurs sont arrivés. Dis-leur bonjour !',
    ],
    [
      'Les valises',
      'Gare la voiture au parking, puis amène les valises à l’avion en train.',
      'Une valise s’est perdue. Décris-la et retrouve-la.',
      'L’avion est plein. Fais l’annonce du commandant de bord.',
    ],
    [
      'La navette',
      'Un train attend sur la voie du milieu. Fais-le partir juste après le premier.',
      'L’avion est en avance. Prépare la navette deux fois plus vite.',
      'Écris l’horaire de trois navettes et respecte-le.',
    ],
  ],
  traversee: [
    [
      'Pont ou tunnel ?',
      'Dis « pont » ou « tunnel » avant que le train y arrive.',
      'C’est un tunnel ! Fais l’écho : « ouh, ouh ! »',
      'La traversée est finie. Dis bravo au train.',
    ],
    [
      'Les explorateurs',
      'Trouve un trésor au pont levant, un au viaduc et un dans le tunnel.',
      'Le pont levant est bloqué. Lève-le et baisse-le pour le réparer.',
      'Réunis les trois trésors et raconte où tu les as trouvés.',
    ],
    [
      'Le carnet de voyage',
      'Note ou dessine cinq choses vues pendant la traversée.',
      'Interroge un voyageur : quel endroit a-t-il préféré ?',
      'Donne un titre à ton carnet et lis-le à voix haute.',
    ],
  ],
};
