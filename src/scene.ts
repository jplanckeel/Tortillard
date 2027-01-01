// Scène en relief dessinée sur un canvas 2D.
import { DESSINES, batiment } from './batiments.ts';
import { INK, PINK, RAD, RED, YEL } from '../shared/data.ts';
import { berge, circ, mix, repere, rr, HAUT, type Repere } from '../shared/geometry.ts';
import { facettes, longueur, rame, type Attelee, type Dessinable } from './modeles.ts';
import type { Accessoire, Circuit, Point, RailPose, XY, XYZ } from '../shared/types.ts';
import { enveloppe, ranger, type Volume } from './ordre.ts';
import { decorer, LAC, RIVIERE } from './decor.ts';
import { saisonDu, TEINTES, vent, type Saison } from './saisons.ts';
import { avancer, nezANez, placer, position, quiTient, type Convoi, type Roulant } from './trafic.ts';
import { arbre, meteo, peupler, sol, type Vol } from './vie.ts';
import { aire, conduire, decouper, projeter, ruban, volume, type Oeil, type Vitre } from './cabine.ts';

// Volume à peindre. `plein` : jamais transparent (rails et trains). `nu` : sans neige. `vit` : décor vivant.
export interface Objet extends Volume {
  f: () => void;
  plein?: number;
  nu?: number;
  vit?: number;
  cheminee?: () => Point;
  rail?: (q: Point) => number | null; // altitude du rail sous ce point, s'il y en a un
}
// Voiture placée sur la voie. `W` : repère de la voiture.
interface Caisse extends Objet {
  W: (u: number, v: number, z: number) => XYZ;
  l: number;
  avec(o: Objet): number;
  cheminee: () => Point;
}
interface Camera {
  pitch: number;
  yaw: number;
  s: number;
  cx: number;
  cy: number;
  x: number;
  y: number;
}
// Ordres de la télécommande pour un train.
export interface Ordre {
  sens?: number;
  feux?: boolean;
}
export type Ordres = Record<string, Ordre>;
export type EnPiste = Dessinable & { id: string };
export type TrainPose = Roulant & { id: string; f: string; voitures: Attelee[]; feux?: boolean };
interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  r: number;
  c: string;
}
type Pave = [u0: number, u1: number, v0: number, v1: number, h0: number, h1: number, c: string];

export class Scene {
  x: CanvasRenderingContext2D;
  rm: MediaQueryList;
  pause = false; // demandée par le bouton pause
  W = 390;
  H = 844;
  cam: Camera = { pitch: 40, yaw: NaN, s: 0.3, cx: 0, cy: 0, x: 195, y: 420 };
  to: Camera = { ...this.cam };
  // Projection de l'image en cours : sinus et cosinus de la caméra, échelle.
  k!: { cy: number; sy: number; sp: number; cp: number; s: number };
  c!: Circuit;
  next?: Circuit;
  trains: Convoi<TrainPose> = [];
  ordres: Ordres = {};
  garage: EnPiste[] = [];
  speed = 1;
  smoke: Point[] = []; // [x, y, z, rayon, âge]
  conf: Confetti[] = [];
  drag = 0;
  orbit = 0;
  tilt = 0;
  sway = false;
  held = 0;
  user = 0;
  fol = 0; // rang du train suivi, 0 pour aucun
  step: number | null = null; // étape de montage
  t0 = 0;
  ts = 0;
  out = 0;
  dpr = 0;
  sm = 0;
  sc = 0;
  puff = 0;
  siffle?: string;
  toits = 0;
  nez?: boolean;
  onnez?: (nez: boolean) => void;
  onload?: () => void;
  saison: Saison = saisonDu();
  vie = true; // décors vivants et météo, coupés pendant le montage et sur le plan
  nu = 0; // de 0 (caché) à 1 (visible)
  blanc = 0; // épaisseur de neige sur le tapis et les toits
  ailes = 0.4;
  bord: string | null = null; // train à bord duquel on est, null vu de dehors
  vitre: Vitre = { x: 0, y: 0, w: 390, h: 500 };
  oeil: Oeil | null = null; // posé par cabine.ts le temps d'une image
  conduite: { id: string; dir: number; c: Circuit; cap: number; pente: number; t0: number } | null = null;
  vole: Vol = [];
  constructor(cv: HTMLCanvasElement) {
    this.x = cv.getContext('2d')!;
    this.rm = matchMedia('(prefers-reduced-motion: reduce)');
  }
  P(p: Point, dz = 0): XYZ {
    if (this.oeil) {
      const q = projeter(this.oeil, p, dz);
      this.k.s = this.oeil.f / Math.max(18, q[5]);
      this.k.sp = Math.min(1, Math.max(0.05, (this.oeil.p[2] - (p[2] || 0) - dz) / (q[2] || 1)));
      return q as Point as XYZ;
    }
    const X = p[0] - this.cam.cx,
      Y = p[1] - this.cam.cy,
      c = this.k;
    const a = X * c.cy - Y * c.sy,
      b = X * c.sy + Y * c.cy;
    return [
      this.cam.x + this.drag + a * c.s,
      this.cam.y - b * c.sp * c.s - ((p[2] || 0) + dz) * c.cp * c.s,
      b,
    ];
  }
  // Sens du regard, pour le tri des volumes : une direction au sol, ou la place de l'œil à bord du train.
  get regard(): Point {
    return this.oeil ? this.oeil.p : [-this.k.sy, -this.k.cy];
  }
  // Contour de points déjà projetés. `suite` : ajouté au contour en cours.
  tracer(q: Point[], suite = false) {
    const x = this.x;
    if (!suite) x.beginPath();
    (this.oeil ? decouper(this.oeil, q) : q).forEach((p, i) =>
      i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]),
    );
  }
  // Négatif quand la face est tournée vers nous.
  aire(q: Point[]) {
    if (this.oeil) return aire(q);
    let a = 0;
    q.forEach((p, i) => {
      const o = q[(i + 1) % q.length];
      a += p[0] * o[1] - o[0] * p[1];
    });
    return a;
  }
  // Trait de largeur `l` mm posé à plat, de la couleur strokeStyle.
  trait(pts: Point[], l: number, tirets?: XY) {
    const x = this.x,
      s = this.k.s;
    if (this.oeil) {
      x.fillStyle = x.strokeStyle;
      return ruban(this, pts, l, tirets);
    }
    x.lineWidth = l * s;
    if (tirets) x.setLineDash(tirets.map((t) => t * s));
    this.poly(pts, 0);
    x.stroke();
    if (tirets) x.setLineDash([]);
  }
  poly(pts: Point[], dz?: number) {
    const x = this.x;
    if (this.oeil) return this.tracer(pts.map((p) => this.P(p, dz)));
    x.beginPath();
    pts.forEach((p, i) => {
      const q = this.P(p, dz);
      i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
    });
  }
  // Solide convexe : seules les faces tournées vers nous sont peintes, puis le dessus.
  ext(pts: Point[], h0: number, h1: number, side: string, top: string, up = pts) {
    if (this.oeil) return volume(this, pts, h0, h1, side, top, up);
    const x = this.x,
      n = pts.length,
      dark = mix(side, INK, 0.32);
    x.lineWidth = 0.7;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = this.P(pts[i], h0),
        b = this.P(pts[j], h0),
        c = this.P(up[j], h1),
        d = this.P(up[i], h1),
        ar = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
      if (ar >= 0) continue;
      const t = Math.max(
        0,
        Math.min(1, 0.5 + ((b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.01)) * 0.7),
      );
      x.fillStyle = x.strokeStyle = t > 0.55 ? dark : side;
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.lineTo(c[0], c[1]);
      x.lineTo(d[0], d[1]);
      x.closePath();
      x.fill();
      x.stroke();
    }
    if (top) {
      x.fillStyle = top;
      this.poly(up, h1);
      x.closePath();
      x.fill();
      if (this.toits) {
        x.fillStyle = `rgba(255,255,255,${this.toits})`;
        x.fill();
      }
    }
  }
  load(c: Circuit, inst?: boolean) {
    this.c = c;
    this.t0 = performance.now();
    this.out = 0;
    this.atteler();
    this.smoke = [];
    if (inst || this.fige) this.t0 -= 9999;
  }
  change(c: Circuit) {
    if (this.fige || !this.c) return this.load(c, true);
    this.next = c;
    this.out = performance.now();
  }
  best(w: number, h: number, pitch: number) {
    let b = 0,
      y0 = -35;
    for (let y = -68; y <= -22; y += 3) {
      this.fit(0, 0, w, h, pitch, y);
      if (this.to.s > b * 1.004) {
        b = this.to.s;
        y0 = y;
      }
    }
    return y0;
  }
  fit(x: number, y: number, w: number, h: number, pitch: number, yaw: number | null, z = 1) {
    const c = this.c;
    if (yaw === null) yaw = this.best(w, h, pitch);
    const k = yaw * RAD,
      sp = Math.sin(pitch * RAD),
      xs: number[] = [],
      ys: number[] = [];
    c.all.forEach((q) => {
      const X = q[0] - c.cx,
        Y = q[1] - c.cy;
      xs.push(Math.abs(X * Math.cos(k) - Y * Math.sin(k)));
      ys.push(Math.abs(X * Math.sin(k) + Y * Math.cos(k)));
    });
    const s = Math.min(w / 2 / (Math.max(...xs) + 24), h / 2 / ((Math.max(...ys) + 24) * sp), 1) * z;
    Object.assign(this.to, { x, y, s, pitch, yaw, cx: c.cx, cy: c.cy });
  }
  at(d: number) {
    return position(this.c, d);
  }
  // Prépare les trains choisis, ou une locomotive aux couleurs du circuit si la collection est vide.
  atteler(garage = this.garage) {
    this.garage = garage;
    if (!this.c) return;
    const c = this.c,
      l: EnPiste[] = garage.length
        ? garage
        : [{ id: 'c', f: 'vapeur', c1: c.loco, c2: c.loco === RED ? YEL : RED, w: 2 }];
    this.trains = placer(
      c,
      quiTient(
        c,
        l.map((t) => {
          const voitures = rame(t);
          return { id: t.id, f: t.f, voitures, long: longueur(voitures) };
        }),
      ),
      c.tours > 1 ? c.len / c.tours - 300 : 420,
    );
    this.commander(this.ordres);
    this.smoke = [];
  }
  // Quai de la gare ou socle d'un rail de chantier, sous les rails.
  socle(p: RailPose, dz: number) {
    const x = this.x;
    if (p.t === 'GA') {
      const l = p.lines[0],
        h = Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]),
        W = (q: XY[]) =>
          q.map(([u, v]) => [
            l[0][0] + u * Math.cos(h) - v * Math.sin(h),
            l[0][1] + u * Math.sin(h) + v * Math.cos(h),
            dz,
          ]);
      this.ext(
        W([
          [214, 230],
          [1, 230],
          [1, -38],
          [214, -38],
        ]),
        0,
        12,
        '#8C869A',
        '#C6C2D0',
      );
      x.fillStyle = '#77718A';
      this.poly(
        W([
          [214, 230],
          [1, 230],
          [1, 160],
          [214, 160],
        ]),
        12,
      );
      x.fill();
      x.fillStyle = '#FFFFFF';
      this.poly(
        W([
          [214, 34],
          [1, 34],
          [1, 27],
          [214, 27],
        ]),
        12,
      );
      x.fill();
    }
    if (p.t === 'P') {
      const l = p.lines[0],
        a = l[0],
        b = l[l.length - 1],
        h = Math.atan2(b[1] - a[1], b[0] - a[0]),
        mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      this.ext(
        rr(-49, 49, 72, 16).map(([u, v]) => [
          mx + u * Math.cos(h) - v * Math.sin(h),
          my + u * Math.sin(h) + v * Math.cos(h),
          dz,
        ]),
        0,
        9,
        '#5A5368',
        p.k === 1 ? '#8B8399' : '#746C84',
      );
    }
  }
  // Plancher entre les rails d'un passage à niveau.
  plancher(p: RailPose, dz: number) {
    const x = this.x;
    if (p.t.startsWith('PN')) {
      const [a, b] = p.lines[0],
        m = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
        at = (k: number, o: number) => {
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
            ux = (b[0] - a[0]) / d,
            uy = (b[1] - a[1]) / d;
          return [a[0] + ux * k - uy * o, a[1] + uy * k + ux * o, 0];
        };
      x.fillStyle = '#4A4458';
      this.poly([at(m - 33, 21), at(m + 33, 21), at(m + 33, -21), at(m - 33, -21)], dz + 14);
      x.fill();
    }
  }
  piece(p: RailPose, dz: number, al: number, hot: number, now: number) {
    const x = this.x,
      s = this.k.s;
    x.globalAlpha = al;
    const zt = Math.max(...p.lines[0].map((q) => q[2])),
      ramp = !p.hi && zt > 0,
      tk = 14,
      n = Math.max(2, Math.ceil(((ramp ? zt + tk : tk) * this.k.cp * s) / 1.1));
    const pl = p.t === 'P' || p.t === 'GA',
      cS = pl ? '#2E2838' : '#B57A3D';
    this.socle(p, dz);
    x.fillStyle = cS;
    for (let i = 0; i < n; i++)
      p.out.forEach((o) => {
        x.beginPath();
        o.forEach((q, j) => {
          const u = ramp ? this.P([q[0], q[1], ((q[2] + tk) * i) / n], dz) : this.P(q, dz + (tk * i) / n);
          j ? x.lineTo(u[0], u[1]) : x.moveTo(u[0], u[1]);
        });
        x.fill();
      });
    x.fillStyle = hot
      ? mix('#FFE9C9', '#FFFFFF', 0.5 + 0.5 * Math.sin(now / 160))
      : pl
        ? '#A79FB6'
        : '#F0C48C';
    p.out.forEach((o) => {
      this.poly(o, dz + tk);
      x.fill();
    });
    this.plancher(p, dz);
    x.strokeStyle = cS;
    x.lineWidth = 5.5 * s;
    p.gr.forEach((g) => {
      this.poly(g, dz + tk);
      x.stroke();
    });
    x.lineWidth = Math.max(0.6, 2 * s);
    p.out.forEach((o) => {
      this.poly([o[0], o[o.length - 1]], dz + tk);
      x.stroke();
    });
    const e = p.lines[0],
      u = this.P(e[0], dz + tk);
    x.fillStyle = '#C98F52';
    x.beginPath();
    x.ellipse(u[0], u[1], 7 * s, 7 * s * this.k.sp, 0, 0, 7);
    x.fill();
    x.globalAlpha = 1;
  }
  tower([X, Y, w, h, c]: NonNullable<Circuit['towers']>[number]): Objet {
    const sq = (k: number) => [
      [X - k, Y - k],
      [X + k, Y - k],
      [X + k, Y + k],
      [X - k, Y + k],
    ];
    return {
      pts: sq(w / 2),
      z0: 0,
      z1: h + 16,
      f: () => {
        const n = Math.round(h / 40);
        for (let i = 0; i < n; i++) {
          this.ext(sq(w / 2 - 3), (i * h) / n, (i * h) / n + 14, INK, INK);
          this.ext(sq(w / 2), (i * h) / n + 14, ((i + 1) * h) / n, c, mix(c, '#ffffff', 0.25));
        }
        this.ext(sq(w / 4), h, h + 16, '#FFFFFF', '#FFFFFF');
      },
    };
  }
  // Ordres de la télécommande, par train : { sens, feux }.
  commander(ordres: Ordres) {
    this.ordres = ordres;
    this.trains.forEach((t) => {
      t.sens = ordres[t.id]?.sens ?? 1;
      t.feux = !!ordres[t.id]?.feux;
    });
  }
  // Faisceau posé devant le bout qui mène, rangé avec les autres volumes pour passer derrière les décors.
  faisceau(q: Caisse, dir: number): Objet {
    const W = (u: number, w: number) => q.W(dir * u, dir * w, 3),
      b = q.l / 2,
      pts = [W(b, -9), W(b + 115, -24), W(b + 115, 24), W(b, 9)],
      z = q.W(0, 0, 0)[2];
    return {
      pts,
      z0: z + 3,
      z1: z + 4,
      plein: 1,
      avec: q.avec,
      f: () => {
        const x = this.x,
          a = this.P(W(b, 0)),
          c = this.P(W(b + 115, 0)),
          g = x.createLinearGradient(a[0], a[1], c[0], c[1]);
        g.addColorStop(0, 'rgba(255,246,190,.85)');
        g.addColorStop(1, 'rgba(255,246,190,0)');
        x.fillStyle = g;
        this.poly(pts, 0);
        x.fill();
      },
    };
  }
  halo(q: Caisse, dir: number) {
    const m = q.W(0, 0, 20),
      n = q.W((dir * q.l) / 2, 0, 20);
    if (this.P(n)[2] > this.P(m)[2] + 2) return;
    const x = this.x,
      p = this.P(n),
      r = 26 * this.k.s,
      g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, 'rgba(255,255,235,1)');
    g.addColorStop(0.3, 'rgba(255,240,150,.85)');
    g.addColorStop(1, 'rgba(255,240,150,0)');
    x.fillStyle = g;
    x.beginPath();
    x.arc(p[0], p[1], r, 0, 7);
    x.fill();
  }
  voiture(t: TrainPose, v: Attelee): Caisse {
    const e = v.l * 0.27,
      a = this.at(t.d - v.o - e),
      b = this.at(t.d - v.o + e),
      h = Math.atan2(b[1] - a[1], b[0] - a[0]),
      C = Math.cos(h),
      S = Math.sin(h),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      z = (a[2] + b[2]) / 2 + 13,
      sl = (b[2] - a[2]) / (2 * e),
      W = (u: number, w: number, k: number): XYZ => [
        m[0] + u * C - w * S,
        m[1] + u * S + w * C,
        z + u * sl + k,
      ],
      pente = Math.abs(sl) * (v.l / 2),
      cadre = {
        pts: [W(-v.l / 2, -18, 0), W(v.l / 2, -18, 0), W(v.l / 2, 18, 0), W(-v.l / 2, 18, 0)],
        z0: z - pente,
        z1: z + pente + 58,
      };
    return {
      ...cadre,
      W,
      l: v.l,
      // Sur une rampe ou un pont, la voiture passe devant le rail qui la porte et derrière celui qui la surplombe.
      avec: (o) => {
        if (!o.rail) return 0;
        for (const u of [0, -0.5, 0.5, -0.25, 0.25]) {
          const q = W(u * v.l, 0, 0),
            zr = o.rail!(q);
          // Vu d'en dessous, c'est le rail qui cache la voiture.
          if (zr != null) return q[2] > zr - 20 === !(this.oeil && this.oeil.p[2] < zr) ? 1 : -1;
        }
        return 0;
      },
      cheminee: () => W(26, 0, 60),
      f: () => {
        const x = this.x;
        x.lineWidth = 0.6;
        facettes(v, W, (q) => this.P(q)).forEach((q) => {
          x.fillStyle = x.strokeStyle = q.c;
          this.tracer(q.s);
          x.closePath();
          x.fill();
          x.stroke();
        });
      },
    };
  }
  // Gare LUPILU : voûte bleue, pignons en brique, porte tournante et panneaux.
  gare(W: Repere): Objet {
    const pf = [
        [78, 0],
        [78, 66],
        [92, 96],
        [116, 118],
        [142, 126],
        [168, 118],
        [192, 96],
        [206, 66],
        [206, 0],
      ],
      q = (u: number, v: number, z: number) => {
        const w = W(u, v);
        return [w[0], w[1], z];
      },
      deep = (a: Point, b: Point) => this.P(a)[2] > this.P(b)[2];
    const f = (pts: Point[], col: string) => {
      this.x.fillStyle = this.x.strokeStyle = col;
      this.x.lineWidth = 0.7;
      this.poly(pts, 0);
      this.x.closePath();
      this.x.fill();
      this.x.stroke();
    };
    return {
      pts: [W(-94, 48), W(100, 48), W(100, 218), W(-94, 218)],
      z0: 12,
      z1: 151,
      f: () => {
        const e = deep(W(-90, 142), W(90, 142)) ? 1 : -1,
          sd = deep(W(0, 300), W(0, 0)) ? 1 : -1,
          wall = (u: number, col: string, d: string) => {
            f(
              pf.map(([v, z]) => q(u, v, z + 12)),
              col,
            );
            f([q(u, 122, 12), q(u, 122, 66), q(u, 132, 76), q(u, 152, 76), q(u, 162, 66), q(u, 162, 12)], d);
          };
        wall(-78 * e, '#B9602F', '#3A2A4A');
        const v = sd > 0 ? 82 : 202;
        f([q(-78, v, 12), q(78, v, 12), q(78, v, 78), q(-78, v, 78)], '#5B5570');
        f([q(-26, v, 12), q(26, v, 12), q(26, v, 70), q(-26, v, 70)], '#D9D5E2');
        f([q(-3, v, 12), q(3, v, 12), q(3, v, 70), q(-3, v, 70)], '#8C869A');
        [-60, 44].forEach((u) =>
          f([q(u, v, 12), q(u + 16, v, 12), q(u + 16, v, 52), q(u, v, 52)], '#E89255'),
        );
        wall(78 * e, '#E8894B', '#2A1036');
        const z = 100;
        f([q(78 * e, 134, z), q(78 * e, 142, z - 8), q(78 * e, 150, z), q(78 * e, 142, z + 8)], '#FFFFFF');
        const rf = [
            [66, 70],
            [84, 104],
            [112, 130],
            [142, 139],
            [172, 130],
            [200, 104],
            [218, 70],
          ],
          cl = ['#1677C4', '#2389D8', '#2E9BE6', '#45ACF0', '#2E9BE6', '#2389D8'],
          R = rf.slice(1).map((b, i): [Point, Point, string] => [rf[i], b, cl[i]]);
        (sd > 0 ? R.reverse() : R).forEach(([a, b, k]) =>
          f(
            [q(-94, a[0], a[1]), q(94, a[0], a[1]), q(94, b[0], b[1]), q(-94, b[0], b[1])],
            this.toits && (k === cl[2] || k === cl[3]) ? mix(k, '#ffffff', this.toits) : k,
          ),
        );
        const s0 = W(94, 52),
          a = this.P(s0, 12),
          b = this.P(s0, 78),
          k = this.k.s;
        this.x.strokeStyle = '#FFFFFF';
        this.x.lineWidth = 5 * k;
        this.x.beginPath();
        this.x.moveTo(a[0], a[1]);
        this.x.lineTo(b[0], b[1]);
        this.x.stroke();
        this.x.fillStyle = '#23A566';
        this.x.beginPath();
        this.x.arc(b[0], b[1], 15 * k, 0, 7);
        this.x.fill();
        this.x.fillStyle = YEL;
        this.x.beginPath();
        this.x.arc(b[0], b[1], 11 * k, 0, 7);
        this.x.fill();
      },
    };
  }
  // Décors du coffret Chantier : grue, travaux, échafaudage, et barrières du passage à niveau.
  props(p: RailPose, out: Objet[], near: boolean) {
    const l = p.lines[0],
      a = l[0],
      b = l[l.length - 1],
      h = Math.atan2(b[1] - a[1], b[0] - a[0]),
      C = Math.cos(h),
      S = Math.sin(h),
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      W = (u: number, v: number): XY => [mx + u * C - v * S, my + u * S + v * C];
    const box = (...[u0, u1, v0, v1, h0, h1, c]: Pave) => {
      const pts = [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
      out.push({ pts, z0: h0, z1: h1, f: () => this.ext(pts, h0, h1, c, mix(c, '#ffffff', 0.25)) });
    };
    const cone = (u: number, v: number) => {
      const q = W(u, v);
      out.push({
        pts: circ(q[0], q[1], 9, 8),
        z0: 0,
        z1: 24,
        f: () => {
          this.ext(circ(q[0], q[1], 9), 0, 24, RED, YEL, circ(q[0], q[1], 2.5));
        },
      });
    };
    const legs = (c: string, t: number) =>
      [
        [-34, 34],
        [34, 34],
        [-34, -34],
        [34, -34],
      ].forEach(([u, v]) => box(u - 5, u + 5, v - 5, v + 5, 9, t, c));
    if (p.t === 'GA') return out.push(this.gare(W));
    if (p.t === 'BU') {
      box(4, 18, -19, 19, 14, 40, RED);
      return box(3, 19, -20, 20, 40, 48, '#FFFFFF');
    }
    if (p.t === 'VI') {
      for (let i = 0; i < 5; i++) box(-180 + i * 84, -156 + i * 84, -26, 26, 0, 72, '#8C869A');
      return;
    }
    if (p.t === 'PL') {
      const e = 116;
      [-e, e].forEach((u) => [-34, 34].forEach((v) => box(u - 9, u + 9, v - 8, v + 8, 0, 190, RED)));
      [-e, e].forEach((u) => box(u - 11, u + 11, -44, 44, 190, 204, YEL));
      return;
    }
    if (p.t.startsWith('PN')) {
      [
        [-46, 36],
        [46, -36],
      ].forEach(([u, v]) => {
        box(u - 6, u + 6, v - 6, v + 6, 0, near ? 28 : 34, INK);
        const s = Math.sign(-u);
        if (near)
          for (let i = 0; i < 4; i++)
            box(
              Math.min(u, u + s * 21) + s * i * 21,
              Math.max(u, u + s * 21) + s * i * 21,
              v - 3,
              v + 3,
              28,
              35,
              i % 2 ? '#FFFFFF' : RED,
            );
        else
          for (let i = 0; i < 4; i++)
            box(u - 3, u + 3, v - 3, v + 3, 34 + i * 17, 51 + i * 17, i % 2 ? '#FFFFFF' : RED);
      });
      return;
    }
    if (p.k === 0) {
      legs('#F0C48C', 80);
      const grue: Pave[] = [
        [-42, 42, -44, 44, 80, 90, YEL],
        [-16, 16, -16, 16, 90, 124, '#746C84'],
        [-6, 6, -6, 6, 124, 158, YEL],
        [92, 96, -2, 2, 104, 158, INK],
        [84, 104, -10, 10, 92, 106, RED],
        [-52, 122, -5, 5, 158, 168, YEL],
        [-62, -40, -10, 10, 146, 166, INK],
      ];
      grue.forEach((q) => box(...q));
    }
    if (p.k === 1) {
      [
        [-34, 50],
        [-10, 56],
        [14, 50],
      ].forEach(([u, v]) => cone(u, v));
      box(-30, 24, -58, -52, 0, 24, '#FFFFFF');
      box(-30, -12, -59, -51, 10, 25, RED);
      box(4, 24, -59, -51, 10, 25, RED);
    }
    if (p.k === 2) {
      legs('#54306A', 116);
      box(-44, 44, -42, 42, 70, 76, '#EFC189');
      [
        [-34, -34],
        [34, -34],
        [-34, 34],
        [34, 34],
      ].forEach(([u, v]) => box(u - 5, u + 5, v - 5, v + 5, 76, 116, '#54306A'));
      box(-44, 44, -42, 42, 116, 122, '#EFC189');
    }
  }
  // Accessoires posés sur un rail ou à côté. `v` compte vers le côté choisi.
  accessoire(a: Accessoire, out: Objet[]) {
    const R = repere(a.sur),
      W = (u: number, v: number) => R(u, v * a.s);
    if (a.t === 'TU') return this.tunnel(R, out);
    if (DESSINES.includes(a.t)) return batiment(this, a, out);
    const box = (...[u0, u1, v0, v1, h0, h1, c, k = 1]: [...Pave, k?: number]) => {
        const q = [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)],
          pts = a.s > 0 ? q : [...q].reverse(),
          m = W((u0 + u1) / 2, (v0 + v1) / 2),
          up = k === 1 ? pts : pts.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]);
        out.push({
          pts: q,
          z0: h0,
          z1: h1,
          f: () => this.ext(pts, h0, h1, c, mix(c, '#ffffff', 0.25), up),
        });
      },
      // Côté de la voie tourné vers nous : les portes ne se dessinent que si on les voit.
      face = this.P(W(0, 0))[2] < this.P(W(0, 100))[2],
      porte = (u0: number, u1: number, v: number, h: number, c: string, bas = 0) =>
        face && box(u0, u1, v - 3, v + 1, bas, h, c);
    if (a.t === 'SI') {
      box(-5, 5, 37, 47, 0, 74, INK);
      box(-9, 9, 33, 51, 74, 112, '#54306A');
      return box(-6, 6, 36, 48, 112, 120, RED);
    }
    if (a.t === 'GB') {
      box(-105, 105, 32, 152, 0, 12, '#C6C2D0');
      box(-72, 72, 78, 144, 12, 74, '#FFFFFF');
      [-44, 0, 44].forEach((u) => porte(u - 11, u + 11, 77, 52, u ? '#8FD3FF' : RED, 12));
      box(-84, 84, 66, 150, 74, 112, RED, 0.45);
      return box(-12, 12, 98, 122, 104, 140, YEL);
    }
    const caserne = a.t === 'CA',
      mur = caserne ? '#FFFFFF' : RED;
    box(-60, 60, 48, 144, 0, 70, mur);
    (caserne ? [-28, 28] : [0]).forEach((u) => porte(u - 20, u + 20, 47, 50, caserne ? RED : '#FFFFFF'));
    if (caserne) {
      box(-66, 66, 42, 150, 70, 80, RED);
      box(34, 60, 108, 134, 80, 142, '#FFFFFF');
      return box(30, 64, 104, 138, 142, 152, RED);
    }
    box(-66, 66, 42, 150, 70, 104, '#8A5428', 0.62);
    box(-41, 41, 63, 129, 104, 122, '#8A5428', 0.25);
  }
  // Voûte découpée en douze voussoirs, pour que le train passe entre eux : visible à l'entrée, caché à l'intérieur.
  tunnel(W: Repere, out: Objet[]) {
    // Vu de la cabine, l'intérieur s'éclaire quand on allume les phares.
    const clair = this.trains.find((t) => t.id === this.bord)?.feux,
      voute = (i: number) => (clair ? ['#A98458', '#94714A'] : ['#43295A', '#38204D'])[i % 2];
    const n = 12,
      L = 82,
      pr = (k: number, hh: number, i: number): XY => {
        const t = (Math.PI * i) / n;
        return [Math.cos(t) * k, Math.pow(Math.sin(t), 0.7) * hh];
      },
      face = (pts: Point[], c: string) => {
        const x = this.x,
          q = pts.map(([u, v, z]) => this.P([...W(u, v), z]));
        if (this.aire(q) >= 0) return;
        x.fillStyle = x.strokeStyle = c;
        x.lineWidth = 0.8;
        this.tracer(q);
        x.closePath();
        x.fill();
        x.stroke();
      };
    for (let i = 0; i < n; i++) {
      const a = pr(66, 118, i),
        b = pr(66, 118, i + 1),
        c = pr(29, 88, i + 1),
        d = pr(29, 88, i),
        coupe = [a, b, c, d],
        vs = coupe.map((q) => q[0]),
        zs = coupe.map((q) => q[1]),
        [v0, v1] = [Math.min(...vs), Math.max(...vs)],
        long = (p: XY, q: XY, k: string) =>
          face(
            [
              [-L, ...p],
              [-L, ...q],
              [L, ...q],
              [L, ...p],
            ],
            k,
          );
      out.push({
        pts: [W(-L, v0), W(L, v0), W(L, v1), W(-L, v1)],
        z0: Math.min(...zs),
        z1: Math.max(...zs),
        f: () => {
          long(c, d, this.oeil ? voute(i) : INK);
          face(
            coupe.map((q) => [L, ...q]),
            '#0F7A48',
          );
          face(
            [...coupe].reverse().map((q) => [-L, ...q]),
            '#0F7A48',
          );
          const vert = i > 8 ? '#0F7A48' : i > 4 ? '#1FA463' : '#4CCB83';
          long(a, b, this.toits && i > 2 && i < 9 ? mix(vert, '#ffffff', this.toits) : vert);
        },
      });
    }
  }
  // Piles des ponts. `pose(k)` : la pile k est-elle déjà en place ?
  soutiens(out: Objet[], pose: (k: number) => boolean = () => true) {
    this.c.piles.forEach(([X, Y, h], k) => {
      if (!pose(k)) return;
      const C = Math.cos(h),
        S = Math.sin(h);
      const pts = [
        [-11, -20],
        [11, -20],
        [11, 20],
        [-11, 20],
      ].map(([u, v]) => [X + u * C - v * S, Y + u * S + v * C]);
      out.push({ pts, z0: 0, z1: 72, f: () => this.ext(pts, 0, 72, RED, RED) });
    });
  }
  // Un train est-il tout près de ce passage à niveau ?
  approche(p: RailPose) {
    const [X, Y] = p.lines[0][0];
    return this.trains.some((t) =>
      [-120, -40, t.long / 2, t.long, t.long + 60].some((o) => {
        const q = this.at(t.d - o);
        return Math.hypot(q[0] - X, q[1] - Y) < 170;
      }),
    );
  }
  // Ce point est-il sous un tunnel ?
  couvert(p: Point, r = 84) {
    return this.c.acc.some((a) => {
      if (a.t !== 'TU' && a.t !== 'GG') return false;
      const q = repere(a.sur)(0, 0);
      return Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
    });
  }
  // Décor et trains immobiles : l'appareil demande moins de mouvement, ou la famille a mis en pause.
  get fige() {
    return this.rm.matches || this.pause;
  }
  circuler(dt: number) {
    avancer(this.c, this.trains, (this.fige && !this.user ? 0 : this.speed) * 190, dt);
    const nez = nezANez(this.trains);
    if (nez !== this.nez) {
      this.nez = nez;
      this.onnez && this.onnez(nez);
    }
  }
  frame(now: number, dt: number) {
    const x = this.x,
      c0 = this.cam,
      t = this.to;
    if (!this.c) return;
    if (this.out && now - this.out > 330) {
      const n = this.next;
      this.load(n!);
      this.drag = 0;
      this.onload && this.onload();
    }
    const e = this.fige ? 1 : 1 - Math.exp(-dt * 5.5);
    const suivi = this.trains[(this.fol || 1) - 1] || this.trains[0];
    if (this.fol && suivi) {
      const loc = this.at(suivi.d - suivi.long / 2);
      t.cx = loc[0];
      t.cy = loc[1];
    }
    (['yaw', 'pitch', 's', 'cx', 'cy', 'x', 'y'] as const).forEach((k) => {
      const g =
        k === 'yaw'
          ? t.yaw + this.orbit + (this.sway && !this.fige ? Math.sin(now / 2600) * 5 : 0)
          : k === 'pitch'
            ? Math.max(18, Math.min(90, t.pitch + this.tilt))
            : t[k];
      c0[k] += (g - c0[k]) * e;
    });
    if (!this.held && !this.out) this.drag += (0 - this.drag) * e;
    this.k = {
      cy: Math.cos(c0.yaw * RAD),
      sy: Math.sin(c0.yaw * RAD),
      sp: Math.sin(c0.pitch * RAD),
      cp: Math.cos(c0.pitch * RAD),
      s: c0.s,
    };
    const c = this.c,
      K = this.k,
      step = this.step;
    x.setTransform(this.dpr || 2, 0, 0, this.dpr || 2, 0, 0);
    x.clearRect(0, 0, this.W, this.H);
    x.lineJoin = 'round';
    const age = now - this.t0,
      oa = this.out ? (now - this.out) / 330 : 0,
      ga = this.out ? 1 - oa : Math.min(1, age / 260);
    const rs =
      (c.rad + 62) *
      (this.out ? 1 - oa * 0.25 : 0.75 + 0.25 * Math.min(1, 1 - Math.pow(1 - Math.min(1, age / 450), 3)));
    const temps = now / 1000,
      fige = this.fige,
      v = fige ? 0 : vent(temps),
      d = decorer(c),
      eau = TEINTES[this.saison].eau,
      tend = (k: 'nu' | 'blanc', but: number) =>
        (this[k] += (but - this[k]) * (fige ? 1 : 1 - Math.exp(-dt * 4)));
    tend('nu', this.vie && step == null ? 1 : 0);
    tend('blanc', this.saison === 'hiver' && this.vie && step == null ? 1 : 0);
    this.ailes += fige ? 0 : dt * (0.7 + v * 3.5);
    const built = step == null && !this.out && age > 700 + c.pieces.length * 48;
    if (this.bord != null && built) {
      this.circuler(dt);
      return conduire(this, now, dt);
    }
    this.conduite = null;
    const neige = (k: string) => (this.blanc > 0.01 ? mix(k, '#ffffff', this.blanc * 0.82) : k);
    x.globalAlpha = ga;
    const rug = circ(c.cx, c.cy, rs, 64);
    x.fillStyle = c.rug2;
    for (let i = 0; i < 4; i++) {
      this.poly(rug, -9 + i * 2.2);
      x.fill();
    }
    x.fillStyle = neige(c.rug);
    this.poly(rug, 0);
    x.fill();
    x.strokeStyle = this.blanc > 0.01 ? mix(c.rug2, '#ffffff', this.blanc * 0.5) : c.rug2;
    x.lineWidth = 9 * K.s;
    this.poly(circ(c.cx, c.cy, rs - 20, 64), 0);
    x.closePath();
    x.stroke();
    if (c.eau != null) {
      x.save();
      this.poly(circ(c.cx, c.cy, rs - 26, 64), 0);
      x.clip();
      x.strokeStyle = x.fillStyle = eau;
      x.lineWidth = 78 * K.s;
      berge(c).forEach((l) => {
        this.poly(l, 0);
        x.stroke();
        this.poly(circ(l[1][0], l[1][1], 72, 30), 0);
        x.fill();
      });
      x.restore();
    }
    if (c.river) {
      x.strokeStyle = eau;
      x.lineCap = 'round';
      x.lineWidth = 84 * K.s;
      this.poly(RIVIERE, 0);
      x.stroke();
      x.fillStyle = eau;
      this.poly(
        circ(...LAC, 30).map((p) => [LAC[0] + (p[0] - LAC[0]) * 1.35, p[1]]),
        0,
      );
      x.fill();
      x.strokeStyle = '#fff';
      x.lineWidth = 5 * K.s;
      [
        [270, 40],
        [350, 215],
        [400, 180],
      ].forEach(([a, b]) => {
        const o = this.fige ? 0 : Math.sin(now / 700 + a) * 8;
        this.poly(
          [
            [a + o, b],
            [a + 34 + o, b],
          ],
          0,
        );
        x.stroke();
      });
      x.lineCap = 'butt';
    }
    const deco = this.out ? 1 - oa : Math.min(1, Math.max(0, (age - 300) / 400)),
      vit = this.nu * deco;
    if (vit > 0.01) {
      x.globalAlpha = vit;
      sol(this, d, now);
    }
    x.globalAlpha = 1;
    // Chaque rail : [hauteur, opacité, surligné], ou null s'il n'est pas encore posé.
    const st = c.pieces.map((p, i): XYZ | null => {
      if (step != null) {
        if (p.st > step) return null;
        if (p.st < step) return [0, 1, 0];
        const a = Math.min(1, Math.max(0, (now - this.ts - (i % 6) * 80) / 420));
        return this.fige ? [0, 1, 1] : [200 * Math.pow(1 - a, 3), Math.min(1, a * 3), 1];
      }
      if (this.out) return [oa * oa * 260, 1 - oa, 0];
      const a = Math.min(1, Math.max(0, (age - 120 - i * 48) / 460)),
        b = 1 - a;
      return [240 * b * b * b * Math.cos(a * 5), Math.min(1, a * 3), 0];
    });
    c.pieces.forEach((p, i) => {
      const s = st[i];
      if (!s) {
        x.fillStyle = 'rgba(255,255,255,.2)';
        p.out.forEach((o) => {
          this.poly(
            o.map((q) => [q[0], q[1], 0]),
            0,
          );
          x.fill();
        });
        return;
      }
      if (s[1] <= 0) return;
      x.globalAlpha = 0.2 * s[1];
      x.fillStyle = INK;
      const k = 8 + (s[0] + p.lines[0][0][2]) * 0.35;
      p.out.forEach((o) => {
        this.poly(
          o.map((q) => [q[0] + k, q[1] - k, 0]),
          0,
        );
        x.fill();
      });
      x.globalAlpha = 1;
    });
    // Les rails au sol se peignent d'abord ; rampes et ponts sont rangés avec les décors et les trains.
    const haut = (p: RailPose) => p.lines[0].some((q) => q[2] > 0);
    const idx = c.pieces
      .map((_, i) => i)
      .sort((a, b) => this.P(c.pieces[b].lines[0][0])[2] - this.P(c.pieces[a].lines[0][0])[2]);
    idx.forEach((i) => {
      if (!haut(c.pieces[i]) && st[i] && st[i][1] > 0)
        this.piece(c.pieces[i], Math.max(0, st[i][0]), st[i][1], st[i][2], now);
    });
    const items: Objet[] = [];
    this.soutiens(items, (k) => c.pieces.some((p, i) => p.piles.includes(k) && (st[i]?.[0] ?? 30) < 30));
    c.pieces.forEach((p, i) => {
      const pose = st[i];
      if (!haut(p) || !pose || pose[1] <= 0) return;
      const l = p.lines.flat();
      items.push({
        pts: enveloppe(p.out.flat()),
        z0: p.hi ? HAUT : 0,
        z1: Math.max(...l.map((q) => q[2])) + 14,
        plein: 1,
        // Altitude du dessus du rail au point q, si q est sur ce rail.
        rail: (q) => {
          let d = 26,
            z: number | null = null;
          p.lines.forEach((g) =>
            g.forEach((b, j) => {
              if (!j) return;
              const a = g[j - 1],
                [ux, uy] = [b[0] - a[0], b[1] - a[1]],
                t = Math.max(
                  0,
                  Math.min(1, ((q[0] - a[0]) * ux + (q[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)),
                ),
                e = Math.hypot(a[0] + ux * t - q[0], a[1] + uy * t - q[1]);
              if (e < d) [d, z] = [e, a[2] + (b[2] - a[2]) * t + 13];
            }),
          );
          return z;
        },
        f: () => this.piece(p, Math.max(0, pose[0]), pose[1], pose[2], now),
      });
    });
    if (deco > 0) {
      d.arbres.forEach((q, i) => items.push(arbre(this, q, i, temps, v)));
      c.pieces.forEach((p, i) => {
        if (['P', 'PN', 'PN1', 'GA', 'BU', 'VI', 'PL'].includes(p.t) && st[i] && st[i][1] === 1 && !this.out)
          this.props(p, items, p.t.startsWith('PN') && built && this.approche(p));
      });
      (c.towers || []).forEach((q) => items.push(this.tower(q)));
      if (!this.out) c.acc.forEach((a) => (step == null || a.st <= step) && this.accessoire(a, items));
    }
    if (built) this.circuler(dt);
    else this.trains.forEach((t) => (t.v = 0));
    const cars: Caisse[] = [],
      fumee: [TrainPose, Caisse][] = [];
    if (built)
      this.trains.forEach((t) =>
        t.voitures.forEach((v, j) => {
          const q = this.voiture(t, v);
          q.plein = 1;
          cars.push(q);
          if (!j && (t.f === 'vapeur' || t.f === 'diesel')) fumee.push([t, q]);
          if (t.feux && j === (t.dir < 0 ? t.voitures.length - 1 : 0)) {
            const f = q.f;
            q.f = () => {
              f();
              this.halo(q, t.dir);
            };
            items.push(this.faisceau(q, t.dir));
          }
        }),
      );
    items.push(...cars);
    if (vit > 0.01) {
      const n = items.length,
        nez = built ? this.trains.flatMap((t) => [this.at(t.d), this.at(t.d - t.long)]) : [];
      peupler(this, d, items, fige ? 0 : temps, (X, Y) =>
        nez.some((q) => Math.hypot(q[0] - X, q[1] - Y) < 170),
      );
      for (let i = n; i < items.length; i++) items[i].vit = 1;
    }
    // Ombre portée sur la voie à l'intérieur des tunnels.
    if (deco > 0 && !this.out)
      c.acc.forEach((a) => {
        if ((a.t !== 'TU' && a.t !== 'GG') || (step != null && a.st > step)) return;
        const W = repere(a.sur);
        x.globalAlpha = 0.6 * deco;
        x.fillStyle = INK;
        this.poly([W(-78, -28), W(78, -28), W(78, 28), W(-78, 28)], 14);
        x.fill();
        x.globalAlpha = 1;
      });
    // Direction de l'œil au sol : opposée à la profondeur.
    ranger(items, (q) => this.P(q), this.regard).forEach((q) => {
      if (!q.plein) x.globalAlpha = q.vit ? vit : deco;
      // La neige se pose sur les bâtiments et les accessoires, pas sur les rails ni sur les trains.
      this.toits = q.plein || q.nu ? 0 : this.blanc * 0.88;
      q.f();
      this.toits = 0;
      x.globalAlpha = 1;
    });
    if (built && !this.fige) {
      this.sm = (this.sm || 0) + dt;
      if (this.sm > 0.17 || this.puff > 0) {
        this.sm = 0;
        fumee.forEach(([t, q]) => {
          if (t.v < 25 && !(this.puff > 0 && t.id === this.siffle)) return;
          const p = q.cheminee();
          if (this.couvert(p)) return;
          const r = t.f === 'vapeur' || (this.puff > 0 && t.id === this.siffle) ? 8 : 4;
          this.smoke.push([p[0] + Math.random() * 6, p[1], p[2], r + Math.random() * 5, 0]);
        });
        this.puff = Math.max(0, (this.puff || 0) - 1);
      }
      // Quand il fait froid, les cheminées des maisons fument aussi.
      this.sc = (this.sc || 0) + dt;
      if (this.sc > 0.5 && vit > 0.9 && (this.saison === 'hiver' || this.saison === 'automne')) {
        this.sc = 0;
        items.forEach((q) => q.vit && q.cheminee && this.smoke.push([...q.cheminee(), 4, 0]));
      }
    }
    x.fillStyle = this.blanc > 0.5 ? '#E4E0EE' : '#fff';
    this.smoke = this.smoke.filter((q) => {
      q[4] += dt;
      q[2] += 62 * dt;
      q[0] += v * 150 * K.cy * dt;
      q[1] -= v * 150 * K.sy * dt;
      const l = q[4] / 1.3;
      if (l > 1) return false;
      const p = this.P(q);
      x.beginPath();
      x.arc(p[0] + l * 6, p[1], (q[3] + 15 * l) * (1 - l * l) * K.s * 1.1, 0, 7);
      x.fill();
      return true;
    });
    if (this.nu > 0.01) {
      x.globalAlpha = this.nu;
      meteo(this, now, dt, v);
      x.globalAlpha = 1;
    }
    this.conf = this.conf.filter((q) => {
      q.t += dt;
      q.vy += 620 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.y > this.H + 40) return false;
      x.save();
      x.translate(q.x, q.y);
      x.rotate(q.t * q.r);
      x.fillStyle = q.c;
      x.fillRect(-8, -6, 16, 12 * (0.35 + 0.65 * Math.abs(Math.cos(q.t * 7))));
      x.restore();
      return true;
    });
  }
  party() {
    if (this.fige) return;
    this.conf = Array.from({ length: this.W > 740 ? 180 : 90 }, (_, i) => ({
      x: this.to.x,
      y: this.H * 0.56,
      vx: (Math.random() - 0.5) * Math.max(620, this.W * 0.9),
      vy: -300 - Math.random() * 560,
      t: 0,
      r: (Math.random() - 0.5) * 12,
      c: [RED, YEL, PINK, '#8FD3FF', '#fff', '#4CCB83'][i % 6],
    }));
  }
}
