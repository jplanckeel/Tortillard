// Bâtiments et accessoires en relief : dépôts, stations, grues, ponts… Un dessin par code d'EMPRISE.
// Dépôt, station de chargement, grue et poste d'aiguillage suivent les photos des jouets LUPILU, le pont en arc aussi.
// Pour les autres, seule la taille vient des fiches quand elle existe : couleurs et détails sont une interprétation.
import { BLUE, INK, RED, YEL } from '../shared/data.ts';
import { EMPRISE, HAUT, circ, mix, offset, reperer } from '../shared/geometry.ts';
import { ranger } from './ordre.ts';
import { essence } from './vie.ts';
import type { Accessoire, Code, Point, XY } from '../shared/types.ts';
import type { Objet, Scene } from './scene.ts';

const BOIS = '#F0C48C',
  BRUN = '#C98F52',
  ECORCE = '#8A5428',
  GRIS = '#C6C2D0',
  PLOMB = '#746C84',
  BLANC = '#F7F4FA',
  VERT = '#3FB873',
  CIEL = '#8FD3FF',
  EAU = '#4DB4F0',
  NUIT = '#3A2A4A',
  RAIL = 14; // dessus d'un rail posé au sol

// Outils de dessin dans le repère de l'accessoire : u le long de la voie, v en s'éloignant d'elle, h la hauteur.
type Sommet = [u: number, v: number, h: number];
// Porte ou fenêtre d'un volume : [p, q, bas, haut, couleur].
type Pan = [p: XY, q: XY, b: number, t: number, c: string];
type Mur = 'a' | 'b' | 'g' | 'd';
type PanMur = [mur: Mur, x: number, y: number, b: number, t: number, c: string];
interface Reglages {
  k?: number;
  penche?: XY;
  dessus?: string;
  eau?: number;
}
type Outils = ReturnType<typeof outils>;
function outils(S: Scene, a: Accessoire) {
  const W = reperer(a),
    [o, i, j] = [W(0, 0), W(1, 0), W(0, 1)],
    droit = (i[0] - o[0]) * (j[1] - o[1]) - (i[1] - o[1]) * (j[0] - o[0]) > 0,
    l: Objet[] = [];
  // Volume à base polygonale. `k` rétrécit le dessus. `pans` : [p, q, h0, h1, couleur], portes et fenêtres sur un mur.
  const bloc = (
    base: XY[],
    h0: number,
    h1: number,
    c: string,
    { k = 1, penche, pans = [], dessus = mix(c, '#ffffff', 0.25), eau }: Reglages & { pans?: Pan[] } = {},
  ) => {
    const sol = base.map((p) => W(...p)),
      pts = droit ? sol : [...sol].reverse(),
      m = [0, 1].map((n) => pts.reduce((s, p) => s + p[n], 0) / pts.length),
      // `penche` : décalage [u, v] du dessus, pour un pied incliné.
      d = penche ? [0, 1].map((n) => W(...penche)[n] - o[n]) : [0, 0],
      up =
        k === 1 && !penche
          ? pts
          : pts.map((p) => [m[0] + (p[0] - m[0]) * k + d[0], m[1] + (p[1] - m[1]) * k + d[1]]);
    l.push({
      pts,
      z0: h0,
      z1: h1,
      f: () => {
        const neige = S.toits;
        if (eau) S.toits = 0;
        S.ext(pts, h0, h1, c, dessus, up);
        S.toits = neige;
        pans.forEach(([p, q, b, t, col]) => {
          const [P, Q] = [W(...p), W(...q)],
            n = [P[0] + Q[0] - 2 * m[0], P[1] + Q[1] - 2 * m[1]],
            // Normale du mur, vers l'extérieur du volume.
            e = [Q[1] - P[1], P[0] - Q[0]],
            s = e[0] * n[0] + e[1] * n[1] > 0 ? 1 : -1;
          // Un tout petit pas suffit : à bord du train, on passe très près des murs.
          if (S.P([P[0] + e[0] * s * 0.01, P[1] + e[1] * s * 0.01, 0])[2] >= S.P([P[0], P[1], 0])[2]) return;
          S.x.fillStyle = col;
          S.poly(
            [
              [...P, b],
              [...Q, b],
              [...Q, t],
              [...P, t],
            ],
            0,
          );
          S.x.closePath();
          S.x.fill();
        });
      },
    });
  };
  // Boîte. Ses `pans` sont [mur, de, à, bas, haut, couleur], mur valant « a » (voie), « b » (fond), « g » ou « d ».
  const boite = (
    u0: number,
    u1: number,
    v0: number,
    v1: number,
    h0: number,
    h1: number,
    c: string,
    { pans = [], ...r }: Reglages & { pans?: PanMur[] } = {},
  ) =>
    bloc(
      [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ],
      h0,
      h1,
      c,
      {
        ...r,
        pans: pans.map(([mur, x, y, b, t, col]): Pan => {
          const p = (q: number): XY =>
            mur === 'a' ? [q, v0] : mur === 'b' ? [q, v1] : mur === 'g' ? [u0, q] : [u1, q];
          return [p(x), p(y), b, t, col];
        }),
      },
    );
  const rond = (u: number, v: number, r: number, h0: number, h1: number, c: string, o?: Reglages) =>
    bloc(circ(u, v, r), h0, h1, c, o);
  // Panneau mince vu des deux côtés, donné par ses sommets [u, v, h].
  const voile = (q: Sommet[], c: string) => {
    const pts = q.map(([u, v, h]) => [...W(u, v), h]),
      [x, y, z] = [0, 1, 2].map((n) => pts.map((p) => p[n]));
    // Emprise épaissie d'un millimètre, pour que le tri ait une surface.
    const [p0, p1] = [
      pts.reduce((s, p) => (p[0] + p[1] * 0.01 < s[0] + s[1] * 0.01 ? p : s)),
      pts.reduce((s, p) => (p[0] + p[1] * 0.01 > s[0] + s[1] * 0.01 ? p : s)),
    ];
    const plat = Math.max(...x) - Math.min(...x) + Math.max(...y) - Math.min(...y) < 1;
    const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1,
      n = plat ? [0.5, 0] : [(p0[1] - p1[1]) / d / 2, (p1[0] - p0[0]) / d / 2];
    l.push({
      pts: [
        [p0[0] - n[0], p0[1] - n[1]],
        [p1[0] - n[0], p1[1] - n[1]],
        [p1[0] + n[0], p1[1] + n[1]],
        [p0[0] + n[0], p0[1] + n[1]],
      ],
      z0: Math.min(...z),
      z1: Math.max(...z),
      f: () => {
        S.x.fillStyle = c;
        S.poly(pts, 0);
        S.x.closePath();
        S.x.fill();
      },
    });
  };
  // Pan de toit incliné, vu de dessus et de dessous, avec sa neige.
  const toit = (q: Sommet[], c: string, ep = 0) => {
    const pts = q.map(([u, v, h]) => [...W(u, v), h]),
      z = q.map((p) => p[2]);
    l.push({
      pts: pts.map((p) => p.slice(0, 2)),
      z0: Math.min(...z) - ep,
      z1: Math.max(...z) + 0.1,
      f: () => {
        const peindre = (p: Point[], col: string) => {
          S.x.fillStyle = col;
          S.poly(p, 0);
          S.x.closePath();
          S.x.fill();
        };
        if (ep)
          pts.forEach((a, i) => {
            const b = pts[(i + 1) % pts.length];
            peindre([a, b, [b[0], b[1], b[2] - ep], [a[0], a[1], a[2] - ep]], mix(c, INK, 0.3));
          });
        peindre(pts, mix(c, '#ffffff', S.toits || 0));
      },
    });
  };
  // Bout de voie posé sur un plateau.
  const voie = (v0: number, v1: number, h0: number) => {
    boite(-20, 20, v0, v1, h0, RAIL, BOIS, { eau: 1 });
    [-13, 13].forEach((u) =>
      boite(u - 2.5, u + 2.5, v0, v1, RAIL, RAIL + 0.4, '#B57A3D', { eau: 1, dessus: '#B57A3D' }),
    );
  };
  return { S, a, W, l, bloc, boite, rond, voile, toit, voie };
}
const fenetres = (mur: Mur, us: number[], r: number, b: number, t: number, c = CIEL) =>
  us.map((u): PanMur => [mur, u - r, u + r, b, t, c]);
const wagonnet = ({ boite }: Outils, u: number, v: number, c: string) => {
  boite(u - 16, u + 16, v - 9, v + 9, 3, 14, c);
  boite(u - 7, u + 11, v - 8, v + 8, 14, 23, CIEL, { k: 0.85 });
};
const conteneur = ({ boite }: Outils, u: number, v: number, h: number, c: string, r = 24) =>
  boite(u - r, u + r, v - 11, v + 11, h, h + 22, c, {
    pans: [-0.6, -0.2, 0.2, 0.6].flatMap((k) =>
      (['a', 'b'] as const).map((m): PanMur => [
        m,
        u + k * r - 1.5,
        u + k * r + 1.5,
        h + 3,
        h + 19,
        mix(c, INK, 0.25),
      ]),
    ),
  });
const sapin = ({ rond }: Outils, u: number, v: number, k = 1) => {
  rond(u, v, 5 * k, 0, 16 * k, ECORCE);
  rond(u, v, 25 * k, 16 * k, 46 * k, '#2E9E5B', { k: 0.45 });
  rond(u, v, 19 * k, 44 * k, 68 * k, VERT, { k: 0.4 });
  rond(u, v, 12 * k, 66 * k, 90 * k, '#5CCB8A', { k: 0.05 });
};
const fusee = ({ rond, boite }: Outils, u: number, v: number, h: number, k = 1) => {
  [-1, 1].forEach((s) => {
    boite(u + s * 17 * k - 7 * k, u + s * 17 * k + 7 * k, v - 2, v + 2, h, h + 26 * k, RED);
    boite(u - 2, u + 2, v + s * 17 * k - 7 * k, v + s * 17 * k + 7 * k, h, h + 26 * k, RED);
  });
  rond(u, v, 14 * k, h + 6, h + 74 * k, BLANC);
  rond(u, v, 14.4 * k, h + 44 * k, h + 52 * k, BLUE);
  rond(u, v, 14 * k, h + 74 * k, h + 108 * k, RED, { k: 0.08 });
};
const coque = (
  { bloc }: Outils,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  h0: number,
  h1: number,
  c: string,
  k?: number,
) => {
  const m = (v0 + v1) / 2,
    r = (v1 - v0) / 2;
  bloc(
    [
      [u0, v0 + r * 0.25],
      [u0 + 12, v0],
      [u1 - r * 1.3, v0],
      [u1 - r * 0.4, m - r * 0.55],
      [u1, m],
      [u1 - r * 0.4, m + r * 0.55],
      [u1 - r * 1.3, v1],
      [u0 + 12, v1],
      [u0, v1 - r * 0.25],
    ],
    h0,
    h1,
    c,
    { k },
  );
};

// `volant` : outils des volumes qui passent au-dessus du train, triés à part.
const DESSINS: Record<Code, (o: Outils, volant: Outils) => void> = {
  // Dépôt LUPILU : plaque tournante devant, trois voies sous un toit rouge ondulé, piliers gris et bois.
  RO: ({ boite, rond, toit, bloc }) => {
    const FER = '#4A4854',
      SOL = '#8F8890';
    bloc(
      [
        [-135, 118],
        [-122, 106],
        [122, 106],
        [135, 118],
        [135, 252],
        [123, 264],
        [-123, 264],
        [-135, 252],
      ],
      0,
      9,
      '#6F6A76',
      { dessus: SOL, eau: 1 },
    );
    rond(0, 84, 60, 0, 10, '#B9B5C2', { eau: 1, dessus: '#B9B5C2' });
    rond(0, 84, 41, 10, 12, FER, { eau: 1, dessus: '#55525F' });
    [-11, 11].forEach((u) => boite(u - 2.5, u + 2.5, 46, 122, 12, 12.6, INK, { eau: 1, dessus: '#2B2833' }));
    [-24, 24].forEach((u) => boite(u - 3, u + 3, 66, 102, 12, 26, FER));
    // Voies en éventail vers les places 1, 2 et 3, hachures jaunes entre les rails.
    [-86, 0, 86].forEach((u) => {
      const p = [u * 0.36, 140],
        noir = (d: number) =>
          bloc(
            [
              [p[0] + d - 2.5, p[1]],
              [p[0] + d + 2.5, p[1]],
              [u + d + 2.5, 176],
              [u + d + 2.5, 256],
              [u + d - 2.5, 256],
              [u + d - 2.5, 176],
            ],
            9,
            9.6,
            INK,
            { eau: 1, dessus: '#2B2833' },
          );
      [-13, 13].forEach(noir);
      for (let v = 180; v < 246; v += 13)
        boite(u - 7, u + 7, v, v + 6, 9, 9.5, YEL, { eau: 1, dessus: '#D9CB3C' });
      boite(u - 14, u + 14, 247, 256, 9, 34, u ? '#D3322F' : BOIS);
    });
    [-1, 1].forEach((k) => {
      [152, 200, 250].forEach((v) => boite(k * 126 - 5, k * 126 + 5, v - 5, v + 5, 9, 82, FER));
      boite(k * 126 - 4, k * 126 + 4, 147, 255, 70, 84, FER);
      boite(k * 43 - 6, k * 43 + 6, 158, 212, 9, 84, BOIS);
    });
    [-116, -34, 52].forEach((u) =>
      boite(u - 9, u + 9, 144, 148, 70, 90, FER, {
        pans: [
          ['a', u - 6, u + 6, 73, 87, YEL],
          ['a', u - 4, u + 4, 75, 85, FER],
          ['a', u - 1.3, u + 1.3, 76, 84, BLANC],
        ],
      }),
    );
    const y = (u: number) => 94 + 7 * Math.cos((u / 135) * Math.PI * 3);
    for (let k = 0; k < 18; k++) {
      const [u, w] = [-135 + k * 15, -120 + k * 15];
      toit(
        [
          [u, 140, y(u)],
          [w, 140, y(w)],
          [w, 264, y(w) + 8],
          [u, 264, y(u) + 8],
        ],
        ['#D8322F', '#E03A37', '#E84A46'][Math.round(1 + Math.sin((u / 135) * Math.PI * 3))],
        4,
      );
    }
  },
  // Grande rotonde BRIO 33736 : cinq places en éventail autour de la plaque, 43 × 43 cm.
  RB: ({ bloc, rond, voie }) => {
    const [C, R] = [170, 92],
      p = (r: number, t: number): XY => [
        r * Math.cos((t * Math.PI) / 180),
        C + r * Math.sin((t * Math.PI) / 180),
      ];
    rond(0, C, R + 14, 0, 5, PLOMB, { eau: 1 });
    voie(24, C - R - 8, 0);
    rond(0, C, R, 5, 8, BRUN, { eau: 1 });
    voie(C - R + 4, C + R - 4, 8);
    rond(-70, C - 34, 7, 8, 28, RED);
    [18, 54, 90, 126, 162].forEach((t, i) => {
      const [a, b, c, d] = [p(116, t - 17), p(226, t - 17), p(226, t + 17), p(116, t + 17)],
        entre = (k: number): XY => [a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k],
        fond = (k: number): XY => [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
      bloc([a, b, c, d], 0, 86, i % 2 ? '#EFE3D3' : BOIS, {
        pans: [
          [entre(0.12), entre(0.88), 0, 70, NUIT],
          [entre(0.26), entre(0.74), 8, 46, [RED, BLUE, YEL, VERT, RED][i]],
          [fond(0.16), fond(0.84), 6, 68, '#B9602F'],
        ],
      });
      bloc(
        [p(110, t - 18), p(232, t - 17.6), p(232, t + 17.6), p(110, t + 18)],
        86,
        107,
        i % 2 ? '#C9382A' : RED,
        {
          k: 0.74,
        },
      );
    });
  },
  TQ: ({ rond, voie }) => {
    rond(0, 124, 98, 0, 6, PLOMB, { eau: 1 });
    voie(24, 48, 0);
    rond(0, 124, 76, 6, 9, BRUN, { eau: 1 });
    voie(50, 198, 9);
    rond(-52, 90, 8, 9, 30, RED);
  },
  // Station de chargement LUPILU : maison blanche à balcon et toit verts, grue grise sur portique orange.
  QC: ({ boite, toit, voile }, volant) => {
    const V = '#2FA04E',
      ORANGE = '#F6A31C',
      FER = '#5C606B';
    boite(-90, 90, 32, 172, 0, 10, '#6A6D75', { dessus: '#868A92' });
    boite(-88, 88, 33, 44, 10, 10.5, '#5C7A3A', { dessus: '#6E8C48', eau: 1 });
    [-74, 6].forEach((u) =>
      [70, 156].forEach((v) => boite(u - 6, u + 6, v - 7, v + 7, 10, 136 + (v > 100 ? 14 : 0), BLANC)),
    );
    boite(-68, 0, 146, 160, 10, 68, BLANC, {
      pans: [...fenetres('a', [-34], 14, 10, 54, '#3F7FB8'), ...fenetres('b', [-34], 14, 24, 54, BRUN)],
    });
    boite(-84, 16, 60, 166, 68, 75, V);
    [84, 94].forEach((h) => boite(-84, 16, 56, 60, h, h + 4, V));
    [-82, -50, -18, 14].forEach((u) => boite(u - 2, u + 2, 56, 60, 72, 96, V));
    // Murs de l'étage, avec leurs arches de brique.
    [-77, 3].forEach((u) =>
      boite(u - 3, u + 9, 78, 148, 75, 138, BLANC, {
        pans: (['g', 'd'] as const).flatMap((m): PanMur[] => [
          [m, 92, 134, 75, 126, '#A5532F'],
          [m, 97, 129, 75, 120, NUIT],
        ]),
      }),
    );
    boite(-46, -20, 98, 124, 75, 97, BOIS);
    toit(
      [
        [-90, 52, 134],
        [22, 52, 134],
        [22, 172, 158],
        [-90, 172, 158],
      ],
      '#35AD58',
      6,
    );
    [38, 74].forEach((u) => {
      [92, 150].forEach((v) => {
        boite(u - 7, u + 7, v - 7, v + 7, 10, 24, FER);
        boite(u - 4, u + 4, v - 4, v + 4, 24, 128, ORANGE);
      });
      boite(u - 4, u + 4, 96, 146, 74, 82, ORANGE);
    });
    boite(34, 78, 88, 154, 128, 136, ORANGE);
    boite(24, 34, 96, 146, 76, 82, V);
    boite(48, 64, 100, 124, 136, 158, FER);
    voile(
      Array.from({ length: 12 }, (_, i) => [
        82,
        121 + 17 * Math.cos((i * Math.PI) / 6),
        104 + 17 * Math.sin((i * Math.PI) / 6),
      ]),
      INK,
    );
    [50, 62].forEach((u) => boite(u - 2, u + 2, 60, 104, 150, 156, FER));
    // La flèche et sa caisse passent au-dessus du train.
    const { boite: b, rond: r } = volant;
    [50, 62].forEach((u) => b(u - 2, u + 2, -8, 60, 150, 156, FER));
    [6, 24, 42].forEach((v) => b(52, 60, v - 2, v + 2, 150, 154, FER));
    b(50, 62, -8, 4, 124, 150, FER);
    r(56, -1, 11, 114, 124, INK, { k: 0.6 });
    b(40, 72, -12, 12, 90, 114, BOIS, {
      pans: (['a', 'b'] as const).flatMap((m) => fenetres(m, [56], 9, 96, 108, '#5A4632')),
    });
  },
  // Grue-portique LUPILU : pieds jaunes inclinés sur des roues, poutre en bois, cabine qui coulisse.
  GR: ({ boite, rond, bloc }) => {
    [-1, 1].forEach((s) => {
      const v = (a: number, b: number): XY => (s > 0 ? [a, b] : [-b, -a]);
      boite(-45, 45, ...v(33, 45), 5, 15, BOIS);
      [-35, 35].forEach((u) => boite(u - 7, u + 7, ...v(31, 46), 0, 13, INK, { k: 0.8 }));
      [-1, 1].forEach((k) => {
        const [v0, v1] = v(34, 44);
        bloc(
          [
            [k * 34 - 6, v0],
            [k * 34 + 6, v0],
            [k * 34 + 6, v1],
            [k * 34 - 6, v1],
          ],
          15,
          126,
          YEL,
          { penche: [-k * 22, 0] },
        );
      });
      boite(-22, 22, ...v(32, 46), 126, 148, YEL);
    });
    boite(-9, 9, -32, 32, 130, 144, BOIS);
    boite(-18, 18, -16, 20, 122, 156, YEL);
    boite(-14, 14, -2, 20, 156, 186, YEL, {
      pans: [
        ...fenetres('a', [0], 8, 164, 180),
        ...fenetres('g', [9], 7, 164, 180),
        ...fenetres('d', [9], 7, 164, 180),
      ],
    });
    boite(-17, 17, -6, 23, 186, 192, PLOMB, { k: 0.85 });
    [-1, 1].forEach((k) => boite(k * 16 - 2, k * 16 + 2, -16, -2, 166, 169, YEL));
    boite(-18, 18, -16, -13, 166, 169, YEL);
    rond(0, 2, 1.6, 108, 122, INK);
    boite(-17, 17, -10, 14, 103, 108, PLOMB);
    boite(-15, 15, -8, 12, 84, 103, '#2FA04E', {
      pans: (['a', 'b'] as const).flatMap((m) => fenetres(m, [-9, -3, 3, 9], 0.8, 87, 101, '#1F7A38')),
    });
  },
  // Pont-levis : portique, balanciers et chaînes au-dessus de la voie, le canal passe dessous.
  PW: ({ boite, voile }) => {
    [-1, 1].forEach((s) => {
      const v = (a: number, b: number): XY => (s > 0 ? [a, b] : [-b, -a]);
      boite(-40, 40, ...v(24, 60), 0, 3, EAU, { eau: 1 });
      [-55, 55].forEach((u) => {
        boite(u - 15, u + 15, ...v(27, 60), 0, 12, GRIS);
        boite(u - 6, u + 6, ...v(34, 46), 12, 142, '#B4482C');
        boite(u - 3, u + 3, ...v(49, 55), 12, 34, u > 0 ? RED : BLANC);
      });
      [-1, 1].forEach((k) => {
        boite(...((k > 0 ? [8, 70] : [-70, -8]) as XY), ...v(36, 44), 152, 161, BOIS);
        voile(
          [
            [k * 11, s * 40, 152],
            [k * 13, s * 40, 152],
            [k * 9, s * 31, 14],
            [k * 7, s * 31, 14],
          ],
          INK,
        );
      });
    });
    [-55, 55].forEach((u) => boite(u - 7, u + 7, -48, 48, 142, 152, '#B4482C'));
    [-1, 1].forEach((k) => boite(k * 64 - 6, k * 64 + 6, -36, 36, 152, 164, RED));
  },
  // Poste d'aiguillage LUPILU : mur en bois à briques, plateforme et échelle vertes, toit rouge, signal noir.
  PO: ({ boite, rond, toit }) => {
    const V = '#1FA04A',
      FER = '#4A4854';
    boite(-80, 80, 34, 178, 0, 9, FER, { dessus: '#6B6875' });
    boite(-62, -46, 76, 164, 9, 124, BOIS, {
      pans: (['g', 'd'] as const).flatMap((m): PanMur[] =>
        [
          [92, 30],
          [104, 38],
          [140, 60],
          [128, 68],
          [96, 92],
          [146, 100],
        ].map(([v, h]) => [m, v - 6, v + 6, h, h + 5, '#6B5A4A']),
      ),
    });
    boite(-46, -20, 150, 164, 9, 124, BOIS);
    [84, 158].forEach((v) => boite(54, 60, v - 3, v + 3, 9, 124, V));
    boite(-44, 60, 80, 162, 66, 70, V);
    boite(-44, 60, 80, 83, 70, 92, V);
    boite(-44, 60, 159, 162, 70, 92, V);
    [100, 124].forEach((v) => boite(64, 67, v - 2, v + 2, 9, 92, V));
    [22, 36, 50, 64, 78].forEach((h) => boite(64, 67, 100, 124, h, h + 3, V));
    [
      [70, 121],
      [170, 121],
    ].forEach(([v, h]) =>
      toit(
        [
          [-72, v, h],
          [72, v, h],
          [72, 120, 148],
          [-72, 120, 148],
        ],
        v < 100 ? '#D93A3F' : '#B92C33',
        4,
      ),
    );
    boite(18, 24, 54, 58, 9, 44, INK);
    boite(12, 30, 51, 60, 44, 82, INK, {
      pans: [...fenetres('a', [21], 5, 66, 76, RED), ...fenetres('a', [21], 5, 50, 60, VERT)],
    });
    boite(66, 80, 48, 62, 9, 22, '#D3322F');
    rond(-30, 60, 6, 9, 14, PLOMB);
  },
  // Garage à trains : la voie le traverse, le bouton du toit ouvre les portes.
  GG: ({ boite, rond }) => {
    [-1, 1].forEach((s) => {
      const v: XY = s > 0 ? [31, 46] : [-46, -31];
      boite(-81, 81, ...v, 0, 78, RED, { pans: fenetres(s > 0 ? 'b' : 'a', [-52, 0, 52], 15, 30, 58) });
      [-81, 75].forEach((u) => boite(u, u + 6, ...((s > 0 ? [25, 31] : [-31, -25]) as XY), 0, 78, BOIS));
    });
    boite(-81, 81, -46, 46, 78, 84, BOIS);
    boite(-81, 81, -46, 46, 84, 104, PLOMB, { k: 0.7 });
    rond(0, 0, 12, 104, 114, YEL);
  },
  // Parking BRIO 33204 : trois niveaux, un ascenseur à manivelle et une rampe, 37 × 27 cm.
  PK: (o) => {
    const { boite, rond } = o;
    boite(-185, 185, 34, 308, 0, 6, PLOMB);
    [86, 172].forEach((h) => {
      [-172, 0, 172].forEach((u) =>
        [92, 296].forEach((v) => boite(u - 6, u + 6, v - 6, v + 6, h - 80, h, BLANC)),
      );
      boite(-185, 185, 80, 308, h, h + 8, h > 100 ? '#9F97AE' : PLOMB);
      boite(-185, 185, 302, 308, h + 8, h + 24, YEL);
      [-179, 179].forEach((u) => boite(u - 6, u + 6, 80, 302, h + 8, h + 20, YEL));
    });
    boite(-150, -92, 34, 80, 6, 246, BLUE, {
      pans: [
        ...fenetres('a', [-121], 20, 6, 66, NUIT),
        ...fenetres('a', [-121], 20, 96, 156),
        ...fenetres('a', [-121], 20, 184, 230),
        ...fenetres('g', [57], 12, 96, 230),
      ],
    });
    boite(-156, -86, 34, 86, 246, 256, YEL);
    rond(-121, 58, 13, 256, 270, RED);
    (
      [
        [-60, 60, 6, RED],
        [40, 62, 6, YEL],
        [110, 60, 6, VERT],
      ] as [number, number, number, string][]
    ).forEach(([u, v, , c]) => wagonnet(o, u, v, c));
    (
      [
        [-90, 150, CIEL],
        [20, 180, RED],
        [100, 240, VERT],
      ] as [number, number, string][]
    ).forEach(([u, v, c]) => {
      boite(u - 16, u + 16, v - 9, v + 9, 183, 194, c);
      boite(u - 7, u + 11, v - 8, v + 8, 194, 203, BLANC, { k: 0.85 });
    });
  },
  PG: ({ boite, rond }) => {
    boite(-80, 80, 36, 156, 0, 6, GRIS);
    boite(-70, 70, 58, 150, 6, 62, BLANC, {
      pans: [
        ...fenetres('a', [0], 16, 6, 46, BLUE),
        ...fenetres('a', [-44, 44], 14, 22, 46),
        ...fenetres('b', [-40, 0, 40], 12, 22, 46),
        ...fenetres('g', [104], 24, 22, 46),
        ...fenetres('d', [104], 24, 22, 46),
      ],
    });
    boite(-76, 76, 52, 156, 62, 72, BLUE);
    boite(-34, 34, 74, 140, 72, 104, BLANC, {
      pans: [
        ...fenetres('a', [-16, 16], 10, 80, 98),
        ...fenetres('g', [107], 20, 80, 98),
        ...fenetres('d', [107], 20, 80, 98),
      ],
    });
    boite(-40, 40, 68, 146, 104, 112, BLUE);
    rond(0, 107, 12, 112, 124, CIEL, { k: 0.6 });
  },
  SE: ({ S, W, l }) => {
    const [a, b] = [W(0, 64), W(1, 64)];
    l.push(essence(S, { x: a[0], y: a[1], h: Math.atan2(b[1] - a[1], b[0] - a[0]) }));
  },
  VO: (o) => {
    const { rond } = o;
    rond(0, 134, 100, 0, 44, '#7A5236', { k: 0.76 });
    rond(0, 134, 76, 44, 92, '#8E6040', { k: 0.7 });
    rond(0, 134, 53, 92, 136, '#A06E49', { k: 0.62 });
    rond(0, 134, 36, 122, 128, RED, { eau: 1, dessus: RED });
    rond(0, 134, 26, 134, 142, '#FF8A2B', { eau: 1, dessus: YEL });
    [
      [-34, 96, 74],
      [28, 92, 60],
      [46, 120, 82],
      [-20, 82, 44],
    ].forEach(([u, v, h]) => rond(u, v, 9, h - 16, h, '#FF6A2B', { k: 0.5, eau: 1, dessus: YEL }));
    sapin(o, -84, 60, 0.6);
    sapin(o, 86, 62, 0.7);
  },
  // Entrepôt BRIO 33887 : monte-charge et chariot élévateur.
  EN: (o) => {
    const { boite, rond } = o;
    boite(-80, 80, 34, 164, 0, 6, GRIS);
    boite(-76, 20, 74, 160, 6, 86, '#D65A3A', {
      pans: [
        ...fenetres('a', [-28], 26, 6, 58, NUIT),
        ...fenetres('a', [-28], 26, 42, 58, BLANC),
        ...fenetres('b', [-54, -4], 14, 40, 66),
        ...fenetres('g', [117], 22, 40, 66),
      ],
    });
    boite(-80, 24, 70, 164, 86, 106, PLOMB, { k: 0.66 });
    [34, 74].forEach((u) => [84, 150].forEach((v) => boite(u - 4, u + 4, v - 4, v + 4, 6, 138, YEL)));
    boite(28, 80, 78, 156, 138, 148, YEL);
    rond(54, 117, 12, 148, 156, RED);
    boite(38, 70, 90, 144, 62, 68, BOIS);
    boite(42, 66, 100, 128, 68, 90, BRUN);
    boite(-14, 14, 42, 60, 9, 24, YEL);
    boite(-12, 4, 43, 59, 24, 40, INK, { k: 0.9 });
    boite(14, 18, 42, 60, 8, 44, PLOMB);
    boite(18, 32, 44, 58, 10, 13, PLOMB);
  },
  SS: (o) => {
    const { boite, rond } = o;
    boite(-100, 100, 34, 194, 0, 6, '#B9B2C9');
    rond(-44, 128, 46, 6, 30, BLANC);
    rond(-44, 128, 42, 30, 60, CIEL, { k: 0.72 });
    rond(-44, 128, 30, 60, 74, '#C5E8FF', { k: 0.3 });
    boite(-58, -30, 72, 90, 6, 34, BLUE, { pans: fenetres('a', [-44], 9, 6, 28, NUIT) });
    rond(48, 122, 38, 6, 14, PLOMB);
    boite(84, 92, 118, 126, 6, 118, RED);
    boite(62, 84, 119, 125, 84, 90, RED);
    fusee(o, 48, 122, 14, 1);
    boite(-2, 26, 50, 68, 12, 22, BLANC);
    [2, 22].forEach((u) => [50, 68].forEach((v) => boite(u - 4, u + 4, v - 3, v + 3, 6, 14, INK)));
    boite(10, 14, 57, 61, 22, 38, PLOMB);
  },
  FU: (o) => {
    o.rond(0, 76, 40, 0, 8, PLOMB);
    o.rond(0, 76, 28, 8, 12, YEL);
    fusee(o, 0, 76, 12, 1.1);
  },
  AV: ({ boite, voile }) => {
    [-30, 34].forEach((u) => boite(u - 4, u + 4, 98, 120, 0, 10, INK));
    boite(-14, 18, 36, 97, 22, 28, RED);
    boite(-14, 18, 121, 182, 22, 28, RED);
    boite(-64, 48, 97, 121, 12, 40, BLANC, {
      pans: (['a', 'b'] as const).flatMap((m) => fenetres(m, [-44, -28, -12, 4, 20], 5, 24, 33)),
    });
    boite(48, 76, 97, 121, 12, 40, BLUE, { k: 0.7 });
    boite(-62, -46, 80, 97, 30, 34, RED);
    boite(-62, -46, 121, 138, 30, 34, RED);
    voile(
      [
        [-64, 109, 40],
        [-40, 109, 40],
        [-56, 109, 72],
        [-68, 109, 72],
      ],
      RED,
    );
  },
  BA: (o) => {
    const { boite } = o;
    boite(-110, 110, 34, 124, 0, 3, EAU, { eau: 1 });
    coque(o, -100, 104, 50, 108, 3, 30, '#C9382A');
    coque(o, -98, 100, 52, 106, 30, 36, BLANC);
    (
      [
        [-34, 0, BLUE],
        [16, 0, YEL],
        [-34, 1, VERT],
        [16, 1, '#FF8A2B'],
      ] as [number, number, string][]
    ).forEach(([u, k, c]) => conteneur(o, u, 66 + k * 26, 36, c, 23));
    conteneur(o, -34, 79, 58, RED, 23);
    boite(-94, -64, 58, 100, 36, 78, BLANC, {
      pans: [
        ...fenetres('d', [68, 79, 90], 4, 60, 72),
        ...fenetres('a', [-79], 10, 60, 72),
        ...fenetres('b', [-79], 10, 60, 72),
      ],
    });
    boite(-88, -72, 72, 86, 78, 98, BLUE);
  },
  FE: (o) => {
    const { boite, rond } = o;
    boite(-95, 95, 34, 134, 0, 3, EAU, { eau: 1 });
    coque(o, -88, 90, 48, 120, 3, 26, BLUE);
    coque(o, -86, 86, 50, 118, 26, 34, BLANC);
    boite(-60, 30, 58, 110, 34, 58, BLANC, {
      pans: (['a', 'b'] as const).flatMap((m) => fenetres(m, [-46, -24, -2, 20], 8, 40, 53)),
    });
    boite(-46, 14, 64, 104, 58, 76, YEL, {
      pans: (['a', 'b'] as const).flatMap((m) => fenetres(m, [-32, -14, 4], 6, 63, 72)),
    });
    rond(-22, 84, 9, 76, 104, RED);
    boite(44, 66, 76, 92, 34, 44, RED);
  },
  DN: ({ boite, rond }) => {
    [-20, 14].forEach((u) => [48, 70].forEach((v) => rond(u, v, 7, 0, 22, '#2E9E5B')));
    boite(-32, 24, 44, 74, 20, 48, VERT, { k: 0.8 });
    boite(-52, -32, 53, 65, 22, 36, VERT, { k: 0.7 });
    [-20, -4, 12].forEach((u) => boite(u - 5, u + 5, 57, 61, 48, 58, YEL, { k: 0.3 }));
    boite(18, 32, 52, 66, 40, 88, VERT, { k: 0.8 });
    boite(16, 50, 50, 68, 84, 102, VERT, {
      pans: [...fenetres('a', [38], 3, 93, 98, INK), ...fenetres('b', [38], 3, 93, 98, INK)],
    });
  },
  TE: ({ boite }) => {
    const F = '#A8734A';
    [-28, 28].forEach((u) =>
      [48, 104].forEach((v) => boite(u - 11, u + 11, v - 11, v + 11, 0, 48, F, { k: 0.8 })),
    );
    boite(-36, 36, 40, 112, 48, 56, '#C48A5A');
    boite(-24, 24, 52, 100, 56, 98, F, { k: 0.6 });
    boite(-19, 19, 57, 95, 98, 104, '#C48A5A');
    boite(-12, 12, 64, 88, 104, 176, F, { k: 0.2 });
    boite(-2, 2, 74, 78, 174, 192, INK);
  },
  RV: ({ rond, boite }) => {
    rond(0, 42, 8, 0, 6, PLOMB);
    boite(-2.5, 2.5, 39.5, 44.5, 6, 84, INK);
    rond(0, 42, 9, 84, 102, YEL, { k: 1.1 });
    rond(0, 42, 11, 102, 110, INK, { k: 0.3 });
  },
  DI: (o) => sapin(o, 0, 60),
  // Ponts posés sur une voie en hauteur.
  PS: ({ boite, voile }) => {
    const h = HAUT + RAIL;
    [-1, 1].forEach((s) => {
      const v = s * 26,
        cable = (u0: number, h0: number, u1: number, h1: number) =>
          voile(
            [
              [u0, v, h0],
              [u1, v, h1],
              [u1, v, h1 - 5],
              [u0, v, h0 - 5],
            ],
            BLANC,
          ),
        y = (u: number) => h + 14 + 84 * (u / 56) ** 2;
      [-56, 56].forEach((u) => boite(u - 6, u + 6, v - 4, v + 4, HAUT, h + 108, RED));
      for (let i = 0; i < 8; i++) cable(-56 + i * 14, y(-56 + i * 14), -42 + i * 14, y(-42 + i * 14));
      [-1, 1].forEach((k) => cable(k * 106, h + 10, k * 56, h + 98));
      [-102, 0, 0, 102].forEach((u) => boite(u - 2, u + 2, v - 2, v + 2, HAUT, h + 14, BLANC));
      boite(-106, 106, v - 3, v + 3, HAUT, h + 6, BRUN);
    });
    [-56, 56].forEach((u) => boite(u - 7, u + 7, -31, 31, h + 108, h + 118, YEL));
  },
  PA: ({ boite, voile }) => {
    const h = HAUT + RAIL,
      y = (u: number) => h + 78 * (1 - (u / 104) ** 2);
    [-26, 26].forEach((v) => {
      boite(-106, 106, v - 3, v + 3, HAUT, h + 5, BRUN);
      for (let u = -104; u < 104; u += 16)
        voile(
          [
            [u, v, y(u)],
            [u + 16, v, y(u + 16)],
            [u + 16, v, y(u + 16) + 11],
            [u, v, y(u) + 11],
          ],
          RED,
        );
      [-64, -32, 0, 32, 64].forEach((u) => boite(u - 2, u + 2, v - 2, v + 2, h + 5, y(u), YEL));
    });
  },
  PC: ({ S, a, l }) => {
    // Le garde-corps suit la courbe du rail.
    [-26, 26].forEach((v) => {
      const o = offset(a.sur.lines[0], v);
      o.slice(1).forEach((q, i) => {
        const p = o[i],
          c = i % 2 ? RED : BLANC,
          n = [(p[1] - q[1]) * 0.04, (q[0] - p[0]) * 0.04],
          pts = [
            [p[0] - n[0], p[1] - n[1]],
            [q[0] - n[0], q[1] - n[1]],
            [q[0] + n[0], q[1] + n[1]],
            [p[0] + n[0], p[1] + n[1]],
          ];
        l.push({
          pts,
          z0: HAUT,
          z1: HAUT + 38,
          f: () => S.ext(pts, HAUT, HAUT + 38, c, mix(c, '#ffffff', 0.25)),
        });
      });
    });
  },
  PX: ({ boite, rond }) => {
    const h = HAUT + RAIL;
    [-1, 1].forEach((s) => {
      [-62, 62].forEach((u) => boite(u - 6, u + 6, s * 26 - 4, s * 26 + 4, HAUT, h + 52, '#8A5428'));
      [0, 1, 2, 3].forEach((i) =>
        boite(-56 + i * 28, -28 + i * 28, s * 26 - 3, s * 26 + 3, h + 12, h + 24, i % 2 ? BLANC : RED),
      );
    });
    [-62, 62].forEach((u) => boite(u - 7, u + 7, -31, 31, h + 52, h + 62, YEL));
    rond(62, 0, 10, h + 62, h + 72, RED);
  },
};
export const DESSINES = Object.keys(DESSINS);
// Volumes passés un par un au tri de la scène, car le train passe entre eux.
const OUVERTS = ['GR', 'PW', 'GG', 'PS', 'PA', 'PC', 'PX'];

// Ajoute l'accessoire `a` à la liste `out`. Un bâtiment au bord de la voie ne compte que pour un volume.
export function batiment(S: Scene, a: Accessoire, out: Objet[]): void {
  const o = outils(S, a),
    volant = outils(S, a);
  DESSINS[a.t](o, volant);
  out.push(...volant.l);
  if (OUVERTS.includes(a.t)) return void out.push(...o.l);
  const [u0, u1, v0, v1] = EMPRISE[a.t],
    pts = [o.W(u0, v0), o.W(u1, v0), o.W(u1, v1), o.W(u0, v1)];
  out.push({
    pts,
    z0: 0,
    z1: Math.max(...o.l.map((q) => q.z1)),
    f: () => ranger(o.l, (q) => S.P(q), S.regard).forEach((q) => q.f()),
  });
}
