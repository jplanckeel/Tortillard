// Petits véhicules en bois ou en plastique qui roulent sur les rails, relevés sur les photos d'une vraie collection.
// f : dessin dans src/vehicules.ts. aimant : 1 s'il peut tirer des wagons.
// Cotes et parfois avant ou arrière estimés sur photo. La marque n'est donnée que si elle est écrite sur le jouet.
import type { Train } from './types.ts';
import { trad } from './langue.ts';

export const FAMILLES: Record<string, string> = {
  train: trad`Trains`,
  voiture: trad`Voitures`,
  course: trad`Course`,
  secours: trad`Secours`,
  camion: trad`Camions et bus`,
  chantier: trad`Chantier`,
};
export interface Vehicule extends Train {
  g: string;
  aimant?: number;
}
type Ligne = [f: string, n: string, g: string, c1: string, c2: string, o?: Partial<Vehicule>];
const LIGNES: Ligne[] = [
  // [f, nom, famille, couleur principale, seconde couleur, options]
  [
    'express',
    'Train blanc à grande vitesse',
    'train',
    '#F4F4F8',
    '#F5C92B',
    { aimant: 1, pow: 'pile', w: 2, wag: 'blancs' },
  ],
  [
    'pt1001',
    'Petite locomotive rouge 1001',
    'train',
    '#CF2030',
    '#24202B',
    { aimant: 1, w: 1, wag: 'citerne' },
  ],
  ['police', 'Voiture de police', 'secours', '#2C68C8', '#FFFFFF'],
  ['pompiers', 'Camion de pompiers', 'secours', '#D63333', '#F6C23A'],
  ['echelle', 'Pompiers à grande échelle', 'secours', '#C4202E', '#F6C23A', { aimant: 1 }],
  ['ambulance', 'Ambulance', 'secours', '#F7F7FA', '#D2333B'],
  ['taxi', 'Taxi orange', 'voiture', '#F79A1C', '#FFD02E'],
  ['taxi2', 'Taxi jaune', 'voiture', '#F4D21F', '#2A2833'],
  ['citadine', 'Petite voiture bleue', 'voiture', '#86BCCB', '#3D86A2'],
  ['familiale', 'Voiture familiale grise', 'voiture', '#B4B4B6', '#8D8D92'],
  ['coupe', 'Coupé vert', 'voiture', '#8FAE62', '#6E8F47'],
  ['jeep', 'Jeep rouge', 'voiture', '#CE2229', '#E3B981', { aimant: 1 }],
  ['pickup', 'Pick-up jaune', 'voiture', '#F9BE2B', '#F29A2A', { aimant: 1 }],
  ['course1', 'Voiture de course bleue n° 1', 'course', '#1769AE', '#D9E021'],
  ['course3', 'Voiture de course verte n° 3', 'course', '#17885A', '#FFFFFF', { b: 'JANOD' }],
  ['course4', 'Voiture de course jaune n° 4', 'course', '#F3D32B', '#DE2B35', { b: 'JANOD' }],
  ['formule1', 'Formule rouge n° 1', 'course', '#D9302C', '#F2C62D', { b: 'JANOD' }],
  ['donut', 'Camion à donuts', 'camion', '#F5B9B4', '#CF343C'],
  ['fleurs', 'Camionnette du fleuriste', 'camion', '#F7A43A', '#8E1F6B'],
  ['scolaire', 'Bus scolaire', 'camion', '#FBC71B', '#EF7F22'],
  ['bus', 'Bus orange', 'camion', '#F0692F', '#CF3B2A'],
  ['recyclage', 'Camion de recyclage', 'camion', '#17713F', '#6DB04A'],
  ['camionnette', 'Camion blanc, vert et rouge', 'camion', '#F6F5F0', '#CF1F2E', { aimant: 1 }],
  ['chargeuse', 'Chargeuse verte', 'chantier', '#7CCB3F', '#F3DE2E', { aimant: 1 }],
  ['rouleau', 'Rouleau compresseur', 'chantier', '#F7DA22', '#E3BE93', { aimant: 1 }],
  ['toupie', 'Camion toupie', 'chantier', '#F57F20', '#D9B51E', { aimant: 1 }],
];
export const VEHICULES: Vehicule[] = LIGNES.map(([f, n, g, c1, c2, o]) => ({
  id: 'v-' + f,
  n: trad(n),
  b: 'Autre',
  f,
  g,
  pow: 'push',
  c1,
  c2,
  w: 0,
  ...o,
}));
// Peut-il tirer des wagons ? Oui pour tous les trains, et pour les véhicules aimantés.
export const tracte = (t: Pick<Train, 'f'>) => {
  const v = VEHICULES.find((x) => x.f === t.f);
  return !v || !!v.aimant;
};
