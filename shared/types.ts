// Types communs à toute l'application. Ce fichier n'importe rien et ne contient aucun code.

// Point [x, y], [x, y, z] ou, sur le tracé des trains, [x, y, z, distance depuis le départ]. En mm.
export type Point = number[];
export type XY = [x: number, y: number];
export type XYZ = [x: number, y: number, z: number];
export type Ligne = Point[];

// Lettres d'une pièce : 'D', 'E1', 'PN'… La liste est dans NAMES (data.ts).
export type Code = string;
// Quantité de chaque pièce. Une pièce absente vaut 0.
export type Quantites = Record<Code, number>;
// Rang d'un rail de l'atelier : [i] sur la boucle, [i, j] sur la voie qui part de l'aiguillage i.
export type Ref = number[];

// Bâtiment ou accessoire posé contre un rail. `cote` : 1 gauche, -1 droite.
export type Appui = [t: Code, cote: number];
// Rail d'un circuit de la famille. `s` : 1 gauche, -1 droite. `a` : son bâtiment. `b` : voie qui part d'un aiguillage.
export interface Rail {
  t: Code;
  s: number;
  a?: Appui;
  b?: Rail[];
}
// Circuit construit, inventé ou reçu, tel qu'il est enregistré sur l'appareil.
export interface Perso {
  id: string;
  nom: string;
  ton: string;
  m: Rail[];
  inv?: boolean;
}

// Une étape de la suite d'un circuit : [pièce, sens, altitude de fin, rang dans l'atelier, bâtiment].
export type Etape = [t: Code, s?: number, z?: number, ref?: Ref | null, a?: Appui];
export interface Voie {
  de?: number;
  vers?: number;
  seq: Etape[];
}
// Histoire à jouer avec les vrais trains, en trois étapes.
export type Mission = [titre: string, debut: string, suite: string, fin: string];

// Ce qu'il faut écrire pour décrire le tracé d'un circuit. build() en déduit une `Pose`.
export interface Trace {
  title: string;
  lu?: number;
  seq: Etape[];
  side?: Etape[];
  sides?: Voie[];
  acc?: [t: Code, rail: number, cote?: number][];
  trees?: Point[];
  center?: number;
  eau?: number;
  ouvert?: boolean;
}
// Ce qui ne change pas le tracé : identité, couleurs, missions.
export interface Habillage {
  id: string;
  age: string;
  bg: string;
  fg: string;
  rug: string;
  rug2: string;
  loco: string;
  river?: number;
  grand?: number;
  towers?: [x: number, y: number, largeur: number, hauteur: number, couleur: string][];
  perso?: boolean;
  inv?: boolean;
  missions?: Mission[];
}
export type CircuitSource = Trace & Habillage;

// Rail tel que place() le pose, avant que build() ne le complète.
export interface RailBrut {
  t: Code;
  s: number;
  lines: Ligne[];
}
export interface RailPose extends RailBrut {
  ref?: Ref | null;
  a?: Appui;
  bout?: boolean; // dernier rail d'une voie de garage
  hi: boolean; // entièrement en hauteur
  out: Ligne[]; // contours
  gr: Ligne[]; // rainures
  k?: number; // rang parmi les rails de chantier
  piles: number[];
  st: number; // étape de montage
}
export interface Accessoire {
  t: Code;
  s: number;
  sur: RailPose;
  st: number;
  bout?: boolean; // posé au bout de la voie, dans son prolongement
}
export interface EtapeMontage {
  t: Code;
  s: number;
  n: number;
  acc?: number;
}
export interface Espace {
  l: number;
  p: number;
  jeu: number[];
}
// Position et cap au bout d'une voie. `lu` : cotes LUPILU.
export interface Curseur {
  x: number;
  y: number;
  h: number;
  z: number;
  lu?: number;
}
// Tout ce que build() calcule.
export interface Pose {
  title: string;
  flat: string;
  lu?: number;
  seq: Etape[];
  sides: Voie[];
  trees: Point[];
  eau?: number;
  gap: number;
  gap2: number;
  posees: RailPose[];
  pieces: RailPose[];
  path: Point[];
  len: number;
  tours: number;
  acc: Accessoire[];
  all: Point[];
  cx: number;
  cy: number;
  rad: number;
  piles: Point[];
  need: Quantites;
  metres: number;
  steps: EtapeMontage[];
  d: string;
  vb: string;
  espace: Espace;
  end: Curseur;
}
export type Circuit = Habillage & Pose;

export interface Icone {
  wo: string;
  gr?: string;
  pa: string;
  pb: string;
  d: string;
  vb: string;
}
export interface Produit {
  id: string;
  ref: string;
  n: string;
  p: Quantites;
  b: string;
  c: string;
  note?: string;
  mots?: string;
  estime?: string;
}
export type Coffret = Omit<Produit, 'b' | 'c'> & { c?: string };
// Pièce achetée d'occasion.
export interface Occasion {
  id: string;
  k: Code;
  q: number;
  b?: string;
  note?: string;
}
// Train ou véhicule. `f` : dessin. `w` et `wag` : nombre et genre des wagons. `set` : coffret qui le contient.
export interface Train {
  id: string;
  n: string;
  f: string;
  b?: string;
  pow?: string;
  c1?: string;
  c2?: string;
  w?: number;
  wag?: string;
  set?: string;
  photo?: string;
  feux?: boolean;
}
