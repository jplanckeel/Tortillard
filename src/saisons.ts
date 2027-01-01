import { trad } from '../shared/langue.ts';
// Saison du jour, couleurs qui vont avec, et vent.
export type Saison = 'printemps' | 'ete' | 'automne' | 'hiver';
export const SAISONS: Saison[] = ['printemps', 'ete', 'automne', 'hiver'];
export const NOMS: Record<Saison, string> = {
  printemps: trad`Printemps`,
  ete: trad`Été`,
  automne: trad`Automne`,
  hiver: trad`Hiver`,
};

// Saisons de l'hémisphère nord, aux dates du calendrier français (à un jour près selon les années).
export function saisonDu(date = new Date()): Saison {
  const j = (date.getMonth() + 1) * 100 + date.getDate();
  if (j < 320 || j >= 1221) return 'hiver';
  if (j < 621) return 'printemps';
  return j < 922 ? 'ete' : 'automne';
}

// feuilles : [ombre, lumière] de chaque arbre, à tour de rôle. semis : ce qui est posé dans l'herbe.
export interface Teintes {
  feuilles: [ombre: string, lumiere: string][];
  semis: string[];
  eau: string;
  vole: string[];
}
export const TEINTES: Record<Saison, Teintes> = {
  printemps: {
    feuilles: [
      ['#0F7A48', '#4CCB83'],
      ['#E86FA8', '#FFC2E2'],
      ['#2F9A4B', '#8BDC6A'],
    ],
    semis: ['#FFFFFF', '#FFD02E', '#FFC2E2'],
    eau: '#8FD3FF',
    vole: ['#FFFFFF', '#FFC2E2', '#FF9CCB'],
  },
  ete: {
    feuilles: [['#0F7A48', '#4CCB83']],
    semis: ['#FFD02E', '#FFFFFF'],
    eau: '#8FD3FF',
    vole: ['#4CCB83', '#8BDC6A'],
  },
  automne: {
    feuilles: [
      ['#C4501B', '#FF8A2B'],
      ['#B88300', '#FFD02E'],
      ['#A32A18', '#F0563A'],
    ],
    semis: ['#FF8A2B', '#FFD02E', '#C4501B'],
    eau: '#8FD3FF',
    vole: ['#FF8A2B', '#FFD02E', '#E2472A', '#B5702B'],
  },
  hiver: {
    feuilles: [
      ['#0B5E4A', '#2C9A78'],
      ['#0F6A48', '#36A877'],
    ],
    semis: ['#FFFFFF'],
    eau: '#CDEFFF',
    vole: ['#FFFFFF'],
  },
};

const PERIODE = 15; // secondes entre deux coups de vent
// Force du vent au temps `t` (en secondes) : 0 au calme, 1 au plus fort d'une rafale de quatre à cinq secondes.
export function vent(t: number) {
  const u = (((t % PERIODE) + PERIODE) % PERIODE) / PERIODE,
    a = Math.max(0, 1 - Math.abs(u - 0.6) / 0.16);
  return a * a * (3 - 2 * a);
}
