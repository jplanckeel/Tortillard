// Modèles de trains, dessinés d'après les photos des vrais jouets. Le repère est décrit dans volumes.ts.
import { INK, RED, TRAINS, YEL } from '../shared/data.ts';
import { mix } from '../shared/geometry.ts';
import type { Point, Train, XYZ } from '../shared/types.ts';
import { VEHICULES } from '../shared/vehicules.ts';
import { ENGINS, WAGONS_PHOTO, type Wagon } from './vehicules.ts';
import { CLAIR, F, GRIS, NOIR, OR, R, T, VITRE, attache, mel, rond, roues, voiture } from './volumes.ts';
import type { Bloc, Voiture } from './volumes.ts';
import { trad } from '../shared/langue.ts';

// Voiture placée dans son train : `o` est la distance entre le nez du train et son milieu.
export type Attelee = Voiture & { o: number };
// Ce qui suffit pour dessiner un train.
export type Dessinable = Partial<Train> & Pick<Train, 'f'>;
// Aplat à peindre : sommets projetés et couleur.
export interface Aplat {
  s: Point[];
  c: string;
}

// Tramway LUPILU : caisse verte à filets dorés, vitres sombres, toit rouge débordant.
const tramway = (c1: string, c2: string, ouvert: number) => {
  const fonce = mel(c1, INK, 0.45),
    f = [
      { p: R(-40, 40, 20, 21.2), c: OR },
      { p: R(-28, 28, 23, 25.4), c: OR },
      { p: R(-39, -30, 14, 19), c: OR },
      { p: R(-38, -31, 15, 18), c: c1 },
      { p: R(30, 39, 14, 19), c: OR },
      { p: R(31, 38, 15, 18), c: c1 },
    ],
    vit = (a: number, b: number) => [
      { p: R(a, b, 26.5, 38.5), c: VITRE },
      { p: R(a + 1, b - 1, 33, 37.6), c: '#6B7683' },
    ],
    bout = (s: number) =>
      [
        [-14, -5.5],
        [-4.5, 4.5],
        [5.5, 14],
      ].map(([a, b]) => ({
        p: s > 0 ? F(41.8, 40.2, a, b, 27, 38.5) : F(-41.8, -40.2, b, a, 27, 38.5),
        c: VITRE,
      }));
  return voiture(
    86,
    attache(42),
    { p: R(-36, 36, 6, 13), w: 13.5, c: fonce, n: 0 },
    roues([-21, 21], 8.5, NOIR, '#57525F'),
    {
      p: [
        [-42, 12],
        [42, 12],
        [42, 26],
        [40, 40],
        [-40, 40],
        [-42, 26],
      ],
      w: 16,
      c: c1,
      n: 2,
      d: ouvert
        ? [
            ...f,
            { p: R(-27, -9, 17, 39), c: fonce },
            { p: R(9, 27, 17, 39), c: fonce },
            ...[-38, -7, 0.5, 30.5].flatMap((a) => vit(a, a + (Math.abs(a) > 20 ? 8 : 6.5))),
          ]
        : [...f, ...[-38, -27, -18, -9, 0, 9, 18, 30].flatMap((a) => vit(a, a + 8))],
      x: [
        ...bout(1),
        ...bout(-1),
        ...(ouvert
          ? []
          : [
              { p: F(42.1, 42.1, -3.5, 3.5, 17, 24), c: mel(c1, INK, 0.3) },
              { p: F(42.2, 42.2, -2, 2, 18.5, 22.5), c: '#FFF3B8' },
            ]),
      ],
    },
    { p: R(-45, 45, 40, 43), w: 18.5, c: c2, n: 3 },
    {
      p: [
        [-41, 43],
        [41, 43],
        [38, 48],
        [-38, 48],
      ],
      w: (z) => (z > 45 ? 12 : 15),
      c: c2,
      n: 4,
      x: ouvert
        ? [
            { p: T(-30, -6, -8, 8, 48), c: fonce },
            { p: T(6, 30, -8, 8, 48), c: fonce },
          ]
        : [
            { p: T(12, 20, -5, 5, 48), c: '#FFC21A' },
            { p: T(2, 10, -5, 5, 48), c: '#FFC21A' },
            { p: T(-8, 0, -5, 5, 48), c: '#FFC21A' },
            { p: T(-28, -14, -6, 6, 48), c: '#4B4F5A' },
          ],
    },
  );
};

// Train jaune de la gare LUPILU : nez incliné souriant, filet bleu, portes grises, toit orange translucide.
const navette = (c1: string, c2: string, nez: number) => {
  const creux = mel(c1, INK, 0.22),
    // Point de la face inclinée du nez à la hauteur z.
    u = (z: number) => 43.2 - ((z - 24) * 12) / 19;
  return voiture(
    88,
    attache(43),
    { p: R(-39, 40, 4, 11), w: 14.5, c: '#5A5663', n: 0 },
    roues([-22, 22], 8),
    {
      p: nez
        ? [
            [-41, 9],
            [40, 9],
            [44, 14],
            [43.2, 24],
            [31.2, 43],
            [23, 47],
            [-37, 47],
            [-41, 43],
          ]
        : [
            [-41, 9],
            [41, 9],
            [41, 43],
            [37, 47],
            [-37, 47],
            [-41, 43],
          ],
      w: (z) => (z > 45 ? 11.5 : z > 40 ? 15 : 17),
      c: c1,
      n: 2,
      d: [
        { p: R(-40, 30, 18, 22.5), c: c2 },
        { p: R(-13, 10, 21, 42), c: creux },
        { p: R(-10, 7, 24, 42), c: mel(c1, INK, 0.38) },
        { p: R(-32, -16, 10.5, 42), c: c2 },
        { p: R(-30, -18, 11.5, 40.5), c: c1 },
        { p: R(-29, -19, 12.5, 24), c: '#6B6670' },
        { p: R(-29, -19, 26.5, 39.5), c: '#6B6670' },
        { p: R(-28, -20, 31, 38.6), c: CLAIR },
        ...(nez
          ? [
              {
                p: [
                  [12, 18],
                  [31, 18],
                  [38, 29],
                  [30.5, 42],
                  [12, 42],
                ],
                c: c2,
              },
              {
                p: [
                  [14, 23],
                  [29.5, 23],
                  [35, 30],
                  [29.5, 39.5],
                  [14, 39.5],
                ],
                c: VITRE,
              },
              {
                p: [
                  [15.5, 29],
                  [32.5, 29],
                  [33.4, 31],
                  [28.8, 38.2],
                  [15.5, 38.2],
                ],
                c: CLAIR,
              },
            ]
          : [
              { p: R(12, 38, 21, 41), c: c2 },
              { p: R(14, 36, 24, 39), c: VITRE },
              { p: R(15.5, 34.5, 29, 37.8), c: CLAIR },
            ]),
      ],
      x: [
        { p: T(-14, 12, -11.5, 11.5, 47), c: '#F09A3A' },
        { p: T(-11, 9, -8, 8, 47), c: '#F6B565' },
        ...(nez
          ? [
              { p: F(u(26), u(41), -13, 13, 26, 41), c: '#1E1B26' },
              { p: F(u(33), u(39.5), -10.5, 10.5, 33, 39.5), c: '#8FA3B0' },
              { p: F(43.8, 43.4, -13, -5.5, 16, 22.5), c: '#FFFFFF' },
              { p: F(43.8, 43.4, 5.5, 13, 16, 22.5), c: '#FFFFFF' },
              { p: F(43.9, 43.6, -10, -6.5, 17, 21), c: NOIR },
              { p: F(43.9, 43.6, 6.5, 10, 17, 21), c: NOIR },
              { p: F(41.6, 42.4, -5, 5, 11, 12.2), c: NOIR },
            ]
          : []),
      ],
    },
  );
};

// Train bleu WOOD N PLAY : bloc de bois au nez arrondi, bandeau blanc et petites vitres.
const rapide = (c1: string, c2: string, nez: number) =>
  voiture(88, attache(42), roues([-20, 20], 9.5), {
    p: nez
      ? [
          [-42, 7],
          [45, 7],
          [44, 13],
          [38, 24],
          [29, 33],
          [17, 40],
          [2, 43],
          [-42, 43],
        ]
      : R(-42, 42, 7, 43),
    w: 16.5,
    c: c1,
    n: 0,
    d: [
      {
        p: nez
          ? [
              [-42, 14],
              [41, 14],
              [33, 25],
              [22, 33],
              [8, 37],
              [-42, 37],
            ]
          : R(-42, 42, 14, 37),
        c: c2,
      },
      ...[-39, -35, -31].flatMap((a) => [16, 21, 26, 31].map((z) => ({ p: R(a, a + 2.4, z, z + 3), c: c1 }))),
      ...(nez ? [-24, -9] : [-24, -6, 12]).map((a) => ({ p: R(a, a + 13, 24, 33), c: c1 })),
      ...(nez
        ? [
            {
              p: [
                [6, 24],
                [27, 24],
                [19, 30],
                [6, 33],
              ],
              c: c1,
            },
          ]
        : [{ p: R(29, 38, 24, 33), c: c1 }]),
    ],
  });

// Locomotive rouge du Chantier : diesel à capot, bande de sécurité, trois essieux gris.
const diesel = (c1: string, c2: string) =>
  voiture(
    82,
    attache(41),
    { p: R(-39, 39, 7, 14), w: 14, c: '#3A3742', n: 0 },
    roues([-25, 0, 25], 9.5, '#A29FAA', '#7C7985'),
    {
      p: R(-39, 39, 14, 20),
      w: 17,
      c: c2,
      n: 2,
      d: [-36, -26, -16, -6, 4, 14, 24, 33].map((a) => ({
        p: [
          [a, 14],
          [a + 5, 14],
          [a + 1, 20],
          [a - 4, 20],
        ].map(([u, z]) => [Math.max(-39, u), z]),
        c: NOIR,
      })),
    },
    {
      p: [
        [-37, 20],
        [37, 20],
        [37, 33],
        [35, 36],
        [-35, 36],
        [-37, 33],
      ],
      w: 16.5,
      c: c1,
      n: 3,
      d: [
        { p: R(4, 13, 22.5, 33), c: '#FFFFFF' },
        { p: R(5, 12, 23.5, 32), c: '#5DB4EA' },
        { p: R(-5, 1, 27, 33), c: '#CFE6F2' },
        { p: R(-13, -7, 27, 33), c: '#CFE6F2' },
        { p: rond(-3, 23.5, 1.8, 8), c: '#E9A0A0' },
        { p: rond(-9, 23.5, 1.8, 8), c: '#E9A0A0' },
        ...[23, 26, 29].flatMap((z) => [
          { p: R(23, 32, z, z + 1.4), c: mel(c1, INK, 0.45) },
          { p: R(-32, -23, z, z + 1.4), c: mel(c1, INK, 0.45) },
        ]),
      ],
    },
    {
      p: R(37, 41, 20, 32),
      w: 9,
      c: c2,
      n: 3,
      x: [{ p: F(41, 41, -4, 4, 23, 29), c: '#FFF7D1' }],
    },
    {
      p: [
        [-29, 36],
        [29, 36],
        [26, 45],
        [-26, 45],
      ],
      w: (z) => (z > 40 ? 11 : 14),
      c: c1,
      n: 4,
      d: [
        {
          p: [
            [-24, 37.5],
            [24, 37.5],
            [22, 43],
            [-22, 43],
          ],
          c: NOIR,
        },
      ],
    },
    [-18, -5, 8, 19].map((a, i) => ({
      p: R(a - (i > 2 ? 2 : 5), a + (i > 2 ? 2 : 5), 45, 48),
      w: 5,
      c: NOIR,
      n: 5,
    })),
  );
const plateau = (c1: string) =>
  voiture(
    108,
    attache(52),
    { p: R(-46, -12, 8, 20), w: 13.5, c: '#3A3742', n: 0 },
    { p: R(12, 46, 8, 20), w: 13.5, c: '#3A3742', n: 0 },
    roues([-39, -19, 19, 39], 9, '#A29FAA', '#E9E6EE'),
    {
      p: [
        [-50, 20],
        [50, 20],
        [53, 24],
        [53, 31],
        [-53, 31],
        [-53, 24],
      ],
      w: 17,
      c: c1,
      n: 2,
      x: [{ p: T(-50, 50, -14, 14, 31), c: mel(c1, INK, 0.12) }],
    },
  );

// Camion-benne sur rails du Chantier, et son wagon basculant.
const camion = (c1: string, c2: string) =>
  voiture(
    84,
    attache(41),
    { p: R(-39, 41, 7, 18), w: 14.5, c: GRIS, n: 0 },
    roues([-20, 21], 10.5, NOIR, '#E9E6EE'),
    {
      p: [
        [-41, 21],
        [12, 21],
        [12, 50],
        [2, 50],
        [-41, 41],
      ],
      w: 17,
      c: c2,
      n: 2,
      d: [-32, -21, -10].map((a) => ({ p: R(a, a + 1.4, 23, 40), c: mel(c2, INK, 0.18) })),
      x: [
        {
          p: [
            [-38, -13, 41.7],
            [0, -13, 49.6],
            [0, 13, 49.6],
            [-38, 13, 41.7],
          ],
          c: mel(c2, INK, 0.4),
        },
      ],
    },
    {
      p: [
        [14, 16],
        [42, 16],
        [42, 25],
        [37, 47],
        [33, 50],
        [14, 50],
      ],
      w: 16,
      c: c1,
      n: 2,
      d: [
        {
          p: [
            [19, 25],
            [38.5, 25],
            [34.5, 44],
            [19, 44],
          ],
          c: CLAIR,
        },
      ],
      x: [
        { p: F(41.8, 37.8, -13, 13, 26, 43.5), c: CLAIR },
        { p: F(42.1, 42.1, -14, -8, 18, 22.5), c: '#FFF3B8' },
        { p: F(42.1, 42.1, 8, 14, 18, 22.5), c: '#FFF3B8' },
      ],
    },
  );
const benne = (c2: string) =>
  voiture(
    80,
    attache(39),
    { p: R(-36, 36, 7, 17), w: 14, c: GRIS, n: 0 },
    roues([-18, 18], 9.5, NOIR, '#E9E6EE'),
    [-1, 1].map((s) => ({ p: s > 0 ? R(33, 37, 17, 38) : R(-37, -33, 17, 38), w: 7, c: GRIS, n: 2 })),
    {
      p: [
        [-26, 18],
        [26, 18],
        [32, 25],
        [32, 43],
        [-32, 43],
        [-32, 25],
      ],
      w: 17,
      c: c2,
      n: 2,
      x: [{ p: T(-28, 28, -13, 13, 43), c: mel(c2, INK, 0.4) }],
    },
  );

// Locomotive à vapeur classique des coffrets en bois.
const vapeur = (c1: string, c2: string) =>
  voiture(
    84,
    attache(41),
    { p: R(-38, 38, 8, 15), w: 14, c: NOIR, n: 0 },
    roues([-24, 0, 24], 9.5, NOIR, c2),
    {
      p: [
        [-8, 16],
        [36, 16],
        [36, 22],
        [36, 34],
        [36, 41],
        [-8, 41],
        [-8, 34],
        [-8, 22],
      ],
      w: (z) => (z < 18 || z > 39 ? 7 : 13),
      c: c1,
      n: 2,
      d: [
        { p: R(-8, 36, 34, 41), c: mel(c1, '#ffffff', 0.18) },
        { p: R(5, 8, 16, 41), c: OR },
        { p: R(24, 27, 16, 41), c: OR },
      ],
      x: [
        { p: rond(0, 28.5, 10.5, 12).map(([a, z]) => [36.1, a, z]), c: NOIR },
        { p: rond(0, 28.5, 4, 10).map(([a, z]) => [36.2, a, z]), c: '#FFF3B8' },
      ],
    },
    {
      p: R(-38, -8, 15, 50),
      w: 16,
      c: c1,
      n: 2,
      d: [
        { p: R(-33, -14, 30, 45), c: OR },
        { p: R(-31.5, -15.5, 31.5, 43.5), c: CLAIR },
      ],
      x: [
        { p: F(-7.9, -7.9, -13, -8, 42, 48), c: CLAIR },
        { p: F(-7.9, -7.9, 8, 13, 42, 48), c: CLAIR },
      ],
    },
    { p: R(3, 13, 41, 47), w: 5, c: OR, n: 3 },
    { p: R(-42, -4, 50, 54), w: 18.5, c: c2, n: 3 },
    { p: R(22, 30, 41, 54), w: 4, c: NOIR, n: 3 },
    { p: R(20, 32, 54, 58), w: 6, c: c2, n: 4 },
  );
const wagon = (c1: string, c2: string, voyageurs: number) =>
  voyageurs
    ? voiture(
        80,
        attache(39),
        { p: R(-36, 36, 8, 14), w: 14, c: NOIR, n: 0 },
        roues([-20, 20], 8.5),
        {
          p: R(-37, 37, 14, 43),
          w: 16,
          c: c1,
          n: 2,
          d: [
            { p: R(-37, 37, 22, 24), c: OR },
            ...[-32, -15, 2, 19].map((a) => ({ p: R(a, a + 13, 27, 39), c: CLAIR })),
          ],
        },
        { p: R(-40, 40, 43, 47), w: 18, c: c2, n: 3 },
      )
    : voiture(
        80,
        attache(39),
        { p: R(-36, 36, 8, 14), w: 14, c: NOIR, n: 0 },
        roues([-20, 20], 8.5),
        {
          p: R(-37, 37, 14, 30),
          w: 16.5,
          c: c1,
          n: 2,
          d: [-24, -12, 0, 12, 24].map((a) => ({ p: R(a, a + 1.2, 15, 29), c: mel(c1, INK, 0.25) })),
        },
        [-24, -1, 22].map((a, i) => ({
          p: R(a - 9, a + 11, 30, 42 + (i % 2) * 5),
          w: 11,
          c: ['#F0C48C', c2, '#F0C48C'][i],
          n: 3,
        })),
      );

export const FORMES: Record<string, string> = {
  vapeur: trad`Locomotive à vapeur`,
  diesel: trad`Locomotive diesel`,
  navette: trad`Train de voyageurs`,
  rapide: trad`Train rapide`,
  tramway: trad`Tramway ancien`,
  camion: trad`Camion sur rails`,
};
const DOS = (v: Voiture): Voiture => ({ ...v, r: 1 });
const suite = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
type Rame = (c1: string, c2: string, wagons: number) => Voiture[];
const deuxNez =
  (f: (c1: string, c2: string, nez: number) => Voiture): Rame =>
  (a, b, n) => [f(a, b, 1), ...suite(n, (i) => (i === n - 1 ? DOS(f(a, b, 1)) : f(a, b, 0)))];
const RAMES: Record<string, Rame> = {
  tramway: (a, b, n) => [tramway(a, b, 0), ...suite(n, () => tramway(a, b, 1))],
  navette: deuxNez(navette),
  rapide: deuxNez(rapide),
  diesel: (a, b, n) => [diesel(a, b), ...suite(n, () => plateau(a))],
  camion: (a, b, n) => [camion(a, b), ...suite(n, () => benne(b))],
  vapeur: (a, b, n) => [vapeur(a, b), ...suite(n, (i) => (i % 2 ? wagon(a, b, 1) : wagon(b, a, 0)))],
};
// Wagons au choix derrière n'importe quel modèle aimanté. Sans choix, chaque train garde les siens.
export const WAGONS: Record<string, Wagon> = {
  bois: [trad`Marchandises`, (a, b) => wagon(b, a, 0)],
  voyageurs: [trad`Voyageurs`, (a, b) => wagon(a, b, 1)],
  benne: [trad`Benne`, () => benne('#FFCB1F')],
  plateau: [trad`Plateau`, (a) => plateau(a)],
  ...WAGONS_PHOTO,
};
// Voitures d'un train, de la tête à la queue. `o` = distance entre le nez du train et le milieu de la voiture.
export function rame(t: Dessinable): Attelee[] {
  const [a, b, n] = [t.c1 || RED, t.c2 || YEL, Math.max(0, Math.min(4, t.w || 0))],
    e = ENGINS[t.f],
    w = WAGONS[t.wag!]?.[1] || (e && !RAMES[t.f] && WAGONS.bois[1]),
    l = !w
      ? (RAMES[t.f] || RAMES.vapeur)(a, b, n)
      : [e ? e(a, b) : RAMES[t.f in RAMES ? t.f : 'vapeur'](a, b, 0)[0], ...suite(n, (i) => w(a, b, i))];
  let o = 0;
  return l.map((v) => {
    const q = { ...v, o: o + v.l / 2 };
    o += v.l + 5;
    return q;
  });
}
export const longueur = (voitures: Attelee[]) => {
  const d = voitures[voitures.length - 1];
  return d.o + d.l / 2;
};

const LUM = [-0.42, -0.5, 0.76],
  tons = new Map<string, string>();
const ton = (c: string, k: number) => {
  const q = Math.round(k * 12),
    id = c + q;
  if (!tons.has(id)) tons.set(id, q >= 0 ? mix(c, '#ffffff', q / 12) : mix(c, INK, -q / 12));
  return tons.get(id)!;
};
// Aplats à peindre, du fond vers l'avant. `monde` place un point de la voiture, `P` le projette en [x, y, profondeur].
export function facettes(
  v: Voiture,
  monde: (u: number, v: number, z: number) => Point,
  P: (p: Point) => Point,
): Aplat[] {
  const out: Aplat[] = [],
    pt: typeof monde = v.r ? (u, w, z) => monde(-u, -w, z) : monde;
  const face = (pts: Point[], c: string, motif?: number) => {
    const m = pts.map((q) => pt(...(q as XYZ))),
      s = m.map((q) => P(q));
    let a = 0;
    s.forEach((q, i) => {
      const r = s[(i + 1) % s.length];
      a += q[0] * r[1] - r[0] * q[1];
    });
    if (a >= -1e-6) return false;
    // Éclairage d'après la normale de la face.
    const [p, q, r] = [m[0], m[1], m[2]],
      e = [0, 1, 2].map((i) => q[i] - p[i]),
      f = [0, 1, 2].map((i) => r[i] - p[i]),
      n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
      l = Math.hypot(...n) || 1,
      k = (n[0] * LUM[0] + n[1] * LUM[1] + n[2] * LUM[2]) / l;
    out.push({ s, c: ton(c, (k - 0.42) * (motif ? 0.25 : k > 0.42 ? 0.34 : 0.5)) });
    return true;
  };
  const devant = P(pt(0, -1, 0))[2] < P(pt(0, 1, 0))[2] ? -1 : 1,
    couche = (q: Bloc) => (q.v && Math.sign(q.v) !== devant ? -1 : q.n);
  const vols = v.v.map((q): [Bloc, number] => {
    const m = q.p.reduce((a, b) => a + b[0], 0) / q.p.length;
    return [q, P(pt(m, 0, 0))[2]];
  });
  vols.sort((a, b) => couche(a[0]) - couche(b[0]) || b[1] - a[1]);
  vols.forEach(([q]) => {
    const larg = q.w,
      w = typeof larg === 'function' ? larg : () => larg,
      e = q.v || 0,
      N = q.p.length;
    q.p.forEach((a, i) => {
      const b = q.p[(i + 1) % N];
      face(
        [
          [a[0], e - w(a[1]), a[1]],
          [a[0], e + w(a[1]), a[1]],
          [b[0], e + w(b[1]), b[1]],
          [b[0], e - w(b[1]), b[1]],
        ],
        q.c,
      );
    });
    [-1, 1].forEach((s) => {
      // `m` : milieu d'un texte, retourné sur le flanc gauche pour se lire des deux côtés.
      const cote = (p: Point[], m?: number) => {
        const l = p.map(([u, z]) => [s > 0 && m != null ? 2 * m - u : u, e + s * w(z), z]);
        return s < 0 || m != null ? l : l.reverse();
      };
      if (face(cote(q.p), q.c)) (q.d || []).forEach((m) => face(cote(m.p, m.m), m.c, 1));
    });
    (q.x || []).forEach((m) => face(m.p, m.c, 1));
  });
  return out;
}
// Portrait fixe de trois quarts : aplats et cadre pour un SVG.
export function portrait(t: Dessinable) {
  const l = rame(t),
    L = longueur(l),
    a = -24 * (Math.PI / 180),
    [C, S] = [Math.cos(a), Math.sin(a)],
    [sp, cp] = [Math.sin(0.36), Math.cos(0.36)],
    P = ([x, y, z]: Point) => [x * C - y * S, -(x * S + y * C) * sp - z * cp, x * S + y * C],
    faces: Aplat[] = [];
  [...l].reverse().forEach((v) => faces.push(...facettes(v, (u, w, z) => [L / 2 - v.o + u, w, z], P)));
  const xs = faces.flatMap((f) => f.s.map((q) => q[0])),
    ys = faces.flatMap((f) => f.s.map((q) => q[1])),
    [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  return { faces, x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 };
}

// Voitures vues de dessus, l'avant vers la droite. `recul` : distance entre le milieu de la tête et celui de la voiture.
export function vueDessus(t: Dessinable) {
  const l = rame(t);
  return l.map((v) => ({
    l: v.l,
    recul: v.o - l[0].o,
    // Les roues passent sous la caisse des deux côtés.
    faces: facettes(
      { ...v, v: v.v.map((q) => (q.v && q.p.every(([, z]) => z < 24) ? { ...q, n: -1 } : q)) },
      (u, w, z) => [u, w, z],
      ([x, y, z]) => [x, -y, -z],
    ),
  }));
}
// Trains qui peuvent passer sur le logo : ceux de la vitrine, et ceux de la famille avec leurs couleurs.
export const defile = (miens: Train[]): Train[] => {
  const trains = [...TRAINS, ...VEHICULES.filter((v) => v.g === 'train')],
    connu = (t: Train) => trains.some((x) => x.id === t.id);
  return [
    ...trains.map((t) => miens.find((x) => x.id === t.id) || t),
    ...miens.filter((t) => FORMES[t.f] && !connu(t)),
  ];
};
// Un train au hasard, différent du précédent.
export const tirer = (l: Train[], avant?: string, hasard = Math.random) => {
  const q = l.filter((t) => t.id !== avant);
  return q[Math.floor(hasard() * q.length)];
};

// Les phares existent sur les trains à piles ou télécommandés. `feux` permet de corriger pour un modèle précis.
export const aDesFeux = (t: Pick<Train, 'feux' | 'pow'>) => t.feux ?? t.pow !== 'push';
