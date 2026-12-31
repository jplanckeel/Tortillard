// Scène en relief dessinée sur un canvas 2D.
import { BLUE, INK, PINK, RAD, RED, YEL } from '../shared/data.js';
import { berge, circ, mix, repere, rr } from '../shared/geometry.js';

export class Scene {
  constructor(cv) {
    this.W = 390;
    this.H = 844;
    this.x = cv.getContext('2d');
    this.cam = { pitch: 40, s: 0.3, cx: 0, cy: 0, x: 195, y: 420 };
    this.to = { ...this.cam };
    this.dist = 420;
    this.v = 0;
    this.speed = 1;
    this.smoke = [];
    this.conf = [];
    this.drag = 0;
    this.orbit = 0;
    this.tilt = 0;
    this.rm = matchMedia('(prefers-reduced-motion: reduce)');
  }
  P(p, dz = 0) {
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
  poly(pts, dz) {
    const x = this.x;
    x.beginPath();
    pts.forEach((p, i) => {
      const q = this.P(p, dz);
      i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
    });
  }
  // Solide convexe : seules les faces tournées vers nous sont peintes, puis le dessus.
  ext(pts, h0, h1, side, top, up = pts) {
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
    }
  }
  load(c, inst) {
    this.c = c;
    this.t0 = performance.now();
    this.out = 0;
    this.dist = c.sides.some((v) => v.de != null && v.vers != null) ? c.len / 2 - 300 : 420;
    this.smoke = [];
    if (inst || this.rm.matches) this.t0 -= 9999;
  }
  change(c, dir) {
    if (this.rm.matches || !this.c) return this.load(c, 1);
    this.next = c;
    this.dir = dir;
    this.out = performance.now();
  }
  best(w, h, pitch) {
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
  fit(x, y, w, h, pitch, yaw, z = 1) {
    const c = this.c;
    if (yaw === null) yaw = this.best(w, h, pitch);
    const k = yaw * RAD,
      sp = Math.sin(pitch * RAD),
      xs = [],
      ys = [];
    c.all.forEach((q) => {
      const X = q[0] - c.cx,
        Y = q[1] - c.cy;
      xs.push(Math.abs(X * Math.cos(k) - Y * Math.sin(k)));
      ys.push(Math.abs(X * Math.sin(k) + Y * Math.cos(k)));
    });
    const s = Math.min(w / 2 / (Math.max(...xs) + 24), h / 2 / ((Math.max(...ys) + 24) * sp), 1) * z;
    Object.assign(this.to, { x, y, s, pitch, yaw, cx: c.cx, cy: c.cy });
  }
  at(d) {
    const p = this.c.path,
      L = this.c.len;
    d = ((d % L) + L) % L;
    let a = 0,
      b = p.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      p[m][3] <= d ? (a = m) : (b = m);
    }
    const u = p[a],
      v = p[b],
      t = Math.min(1, (d - u[3]) / (v[3] - u[3] || 1));
    return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t];
  }
  piece(p, dz, al, hot, now) {
    const x = this.x,
      s = this.k.s;
    x.globalAlpha = al;
    const zt = Math.max(...p.lines[0].map((q) => q[2])),
      ramp = !p.hi && zt > 0,
      tk = 14,
      n = Math.max(2, Math.ceil(((ramp ? zt + tk : tk) * this.k.cp * s) / 1.1));
    const pl = p.t === 'P' || p.t === 'GA',
      cS = pl ? '#2E2838' : '#B57A3D';
    if (p.t === 'GA') {
      const l = p.lines[0],
        h = Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]),
        W = (q) =>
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
    if (p.t.startsWith('PN')) {
      const [a, b] = p.lines[0],
        m = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
        at = (k, o) => {
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
            ux = (b[0] - a[0]) / d,
            uy = (b[1] - a[1]) / d;
          return [a[0] + ux * k - uy * o, a[1] + uy * k + ux * o, 0];
        };
      x.fillStyle = '#4A4458';
      this.poly([at(m - 33, 21), at(m + 33, 21), at(m + 33, -21), at(m - 33, -21)], dz + tk);
      x.fill();
    }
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
  // Voitures du train : celui choisi dans la collection, sinon les couleurs du circuit. [forme, couleur, seconde couleur]
  wagons(c) {
    const t = this.train;
    if (!t)
      return [
        [0, c.loco],
        [1, c.loco === YEL ? RED : YEL],
        [2, c.loco === BLUE ? RED : BLUE],
      ];
    const n = Array.from({ length: Math.min(4, t.w) });
    return t.f === 'tram'
      ? [[3, t.c1, t.c2], ...n.map(() => [3, t.c1, t.c2])]
      : [[0, t.c1], ...n.map((_, i) => [1 + (i % 2), i % 2 ? t.c1 : t.c2, i % 2 ? t.c2 : t.c1])];
  }
  tower([X, Y, w, h, c]) {
    const sq = (k) => [
      [X - k, Y - k],
      [X + k, Y - k],
      [X + k, Y + k],
      [X - k, Y + k],
    ];
    return {
      d: this.P([X, Y])[2],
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
  car(d, kind, col, col2) {
    const a = this.at(d - 24),
      b = this.at(d + 24),
      h = Math.atan2(b[1] - a[1], b[0] - a[0]),
      C = Math.cos(h),
      S = Math.sin(h),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      z = (a[2] + b[2]) / 2 + 14,
      sl = (b[2] - a[2]) / 48;
    const w = (pts) => pts.map(([x, y]) => [m[0] + x * C - y * S, m[1] + x * S + y * C, z + x * sl]),
      dp = this.P(m)[2];
    const E = (pts, h0, h1, c, t = mix(c, '#ffffff', 0.22)) => this.ext(w(pts), h0, h1, c, t);
    return {
      d: dp,
      hi: z > 50,
      f: () => {
        E(rr(-44, 44, 13, 4), 2, 11, INK);
        if (kind) {
          E(rr(-38, 38, 17, 7), 11, 26, col);
          if (kind === 1) {
            const q = [
              [-20, col2 || (YEL === col ? RED : YEL)],
              [6, '#8FD3FF'],
            ]
              .map(([x, c]) => [x, c, this.P(w([[x, 0]])[0])[2]])
              .sort((p, r) => r[2] - p[2]);
            q.forEach(([x, c]) => E(rr(x - 11, x + 13, 12, 3), 26, 50, c));
          } else {
            E(rr(-32, 32, 14, 5), 26, 48, kind === 3 ? '#BFE6FF' : '#FFFFFF');
            E(rr(-38, 38, 18, 7), 48, 55, kind === 3 ? col2 : col);
          }
        } else {
          E(rr(-38, 40, 17, 8), 11, 32, col);
          const cab = () => {
              E(rr(-36, -6, 15, 4), 32, 58, col);
              E(rr(-40, -2, 19, 6), 58, 65, INK, '#54306A');
            },
            boil = () => {
              E(rr(-4, 36, 12, 9), 32, 45, col);
              E(circ(22, 0, 6), 45, 62, INK);
              E(circ(22, 0, 8.5), 62, 68, YEL);
            };
          this.P(w([[-20, 0]])[0])[2] > this.P(w([[20, 0]])[0])[2] ? (cab(), boil()) : (boil(), cab());
          const nose = this.P(w([[41, 0]])[0], 22),
            mid = this.P(w([[0, 0]])[0], 22);
          if (nose[1] > mid[1] - 2) {
            this.x.fillStyle = YEL;
            this.x.beginPath();
            this.x.arc(nose[0], nose[1], 5 * this.k.s, 0, 7);
            this.x.fill();
          }
        }
      },
      top: () => w([[22, 0]])[0],
    };
  }
  tree([X, Y], i) {
    const r = 34 + (i % 3) * 8;
    return {
      d: this.P([X, Y])[2],
      f: () => {
        const x = this.x,
          s = this.k.s,
          g = this.P([X, Y, 0]),
          t = this.P([X, Y, 58 + r * 0.5]);
        x.fillStyle = 'rgba(42,16,54,.22)';
        x.beginPath();
        x.ellipse(g[0] + 12 * s, g[1] + 6 * s, r * s * 0.9, r * s * 0.9 * this.k.sp, 0, 0, 7);
        x.fill();
        x.strokeStyle = '#8A5428';
        x.lineWidth = 11 * s;
        x.beginPath();
        x.moveTo(g[0], g[1]);
        x.lineTo(t[0], t[1]);
        x.stroke();
        x.fillStyle = '#0F7A48';
        x.beginPath();
        x.arc(t[0], t[1], r * s, 0, 7);
        x.fill();
        x.save();
        x.clip();
        x.fillStyle = '#4CCB83';
        x.beginPath();
        x.arc(t[0] - r * 0.3 * s, t[1] - r * 0.32 * s, r * 0.86 * s, 0, 7);
        x.fill();
        x.restore();
      },
    };
  }
  // Gare LUPILU : voûte bleue, pignons en brique, porte tournante et panneaux.
  gare(W) {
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
      q = (u, v, z) => {
        const w = W(u, v);
        return [w[0], w[1], z];
      },
      c = W(0, 142),
      deep = (a, b) => this.P(a)[2] > this.P(b)[2];
    const f = (pts, col) => {
      this.x.fillStyle = this.x.strokeStyle = col;
      this.x.lineWidth = 0.7;
      this.poly(pts, 0);
      this.x.closePath();
      this.x.fill();
      this.x.stroke();
    };
    return {
      d: this.P(c)[2],
      f: () => {
        const e = deep(W(-90, 142), W(90, 142)) ? 1 : -1,
          sd = deep(W(0, 300), W(0, 0)) ? 1 : -1,
          wall = (u, col, d) => {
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
          R = rf.slice(1).map((b, i) => [rf[i], b, cl[i]]);
        (sd > 0 ? R.reverse() : R).forEach(([a, b, k]) =>
          f([q(-94, a[0], a[1]), q(94, a[0], a[1]), q(94, b[0], b[1]), q(-94, b[0], b[1])], k),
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
  props(p, out, near) {
    const l = p.lines[0],
      a = l[0],
      b = l[l.length - 1],
      h = Math.atan2(b[1] - a[1], b[0] - a[0]),
      C = Math.cos(h),
      S = Math.sin(h),
      mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      W = (u, v) => [mx + u * C - v * S, my + u * S + v * C];
    const box = (u0, u1, v0, v1, h0, h1, c, bias = 0) =>
      out.push({
        d: this.P(W((u0 + u1) / 2, (v0 + v1) / 2))[2] - bias,
        f: () => this.ext([W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)], h0, h1, c, mix(c, '#ffffff', 0.25)),
      });
    const cone = (u, v) => {
      const q = W(u, v);
      out.push({
        d: this.P(q)[2],
        f: () => {
          this.ext(circ(q[0], q[1], 9), 0, 24, RED, YEL, circ(q[0], q[1], 2.5));
        },
      });
    };
    const legs = (c, t) =>
      [
        [-34, 34],
        [34, 34],
        [-34, -34],
        [34, -34],
      ].forEach(([u, v]) => box(u - 5, u + 5, v - 5, v + 5, 9, t, c));
    if (p.t === 'GA') return out.push(this.gare(W));
    if (p.t === 'BU') {
      box(4, 18, -19, 19, 14, 40, RED);
      return box(3, 19, -20, 20, 40, 48, '#FFFFFF', 1);
    }
    if (p.t === 'VI') {
      for (let i = 0; i < 5; i++) box(-180 + i * 84, -156 + i * 84, -26, 26, 0, 72, '#8C869A');
      return;
    }
    if (p.t === 'PL') {
      const e = 116;
      [-e, e].forEach((u) => [-34, 34].forEach((v) => box(u - 9, u + 9, v - 8, v + 8, 0, 190, RED)));
      [-e, e].forEach((u) => box(u - 11, u + 11, -44, 44, 190, 204, YEL, 300));
      return;
    }
    if (p.t.startsWith('PN')) {
      [
        [-46, 36],
        [46, -36],
      ].forEach(([u, v]) => {
        box(u - 6, u + 6, v - 6, v + 6, 0, 34, INK);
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
              2 + i * 0.01,
            );
        else
          for (let i = 0; i < 4; i++)
            box(u - 3, u + 3, v - 3, v + 3, 34 + i * 17, 51 + i * 17, i % 2 ? '#FFFFFF' : RED, 2 + i);
      });
      return;
    }
    if (p.k === 0) {
      legs('#F0C48C', 80);
      [
        [-42, 42, -44, 44, 80, 90, YEL],
        [-16, 16, -16, 16, 90, 124, '#746C84'],
        [-6, 6, -6, 6, 124, 158, YEL],
        [92, 96, -2, 2, 104, 158, INK],
        [84, 104, -10, 10, 92, 106, RED],
        [-52, 122, -5, 5, 158, 168, YEL],
        [-62, -40, -10, 10, 146, 166, INK],
      ].forEach((q, i) => box(...q, 60 + i * 200));
    }
    if (p.k === 1) {
      [
        [-34, 50],
        [-10, 56],
        [14, 50],
      ].forEach((q) => cone(...q));
      box(-30, 24, -58, -52, 0, 24, '#FFFFFF');
      box(-30, -12, -59, -51, 10, 25, RED, 1);
      box(4, 24, -59, -51, 10, 25, RED, 1);
    }
    if (p.k === 2) {
      legs('#54306A', 116);
      box(-44, 44, -42, 42, 70, 76, '#EFC189', 90);
      [
        [-34, -34],
        [34, -34],
        [-34, 34],
        [34, 34],
      ].forEach(([u, v]) =>
        box(
          u - 5,
          u + 5,
          v - 5,
          v + 5,
          76,
          116,
          '#54306A',
          200 + (this.P(W(u, v))[2] > this.P(W(0, 0))[2] ? 0 : 9),
        ),
      );
      box(-44, 44, -42, 42, 116, 122, '#EFC189', 400);
    }
  }
  // Accessoires posés sur un rail ou à côté. `v` compte vers le côté choisi.
  accessoire(a, out) {
    const R = repere(a.sur),
      W = (u, v) => R(u, v * a.s);
    if (a.t === 'TU') return out.push(this.tunnel(R));
    const box = (u0, u1, v0, v1, h0, h1, c, bias = 0, k = 1) => {
        const q = [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)],
          pts = a.s > 0 ? q : q.reverse(),
          m = W((u0 + u1) / 2, (v0 + v1) / 2),
          up = k === 1 ? pts : pts.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]);
        out.push({
          d: this.P(m)[2] - bias,
          f: () => this.ext(pts, h0, h1, c, mix(c, '#ffffff', 0.25), up),
        });
      },
      // Côté de la voie tourné vers nous : les portes ne se dessinent que si on les voit.
      face = this.P(W(0, 0))[2] < this.P(W(0, 100))[2],
      porte = (u0, u1, v, h, c, bias) => face && box(u0, u1, v - 3, v + 1, 0, h, c, bias);
    if (a.t === 'GR') {
      [-34, 34].forEach((u) => [-36, 36].forEach((v) => box(u - 5, u + 5, v - 5, v + 5, 0, 104, YEL)));
      box(-42, 42, -44, 44, 104, 114, YEL, 200);
      box(-16, 16, -16, 16, 114, 140, BLUE, 210);
      box(-5, 5, -96, 60, 140, 150, RED, 220);
      box(-2, 2, -88, -84, 84, 140, INK, 150);
      return box(-14, 14, -98, -74, 58, 84, '#8FD3FF', 149);
    }
    if (a.t === 'SI') {
      box(-5, 5, 37, 47, 0, 74, INK);
      box(-9, 9, 33, 51, 74, 112, '#54306A', 1);
      return box(-6, 6, 36, 48, 112, 120, RED, 2);
    }
    if (a.t === 'GB') {
      box(-105, 105, 32, 152, 0, 12, '#C6C2D0', -200);
      box(-72, 72, 78, 144, 12, 74, '#FFFFFF');
      [-44, 0, 44].forEach((u) => porte(u - 11, u + 11, 77, 52, u ? '#8FD3FF' : RED, 50));
      box(-84, 84, 66, 150, 74, 112, RED, 100, 0.45);
      return box(-12, 12, 98, 122, 104, 140, YEL, 150);
    }
    const caserne = a.t === 'CA',
      mur = caserne ? '#FFFFFF' : RED;
    box(-60, 60, 48, 144, 0, 70, mur);
    (caserne ? [-28, 28] : [0]).forEach((u) => porte(u - 20, u + 20, 47, 50, caserne ? RED : '#FFFFFF', 50));
    if (caserne) {
      box(-66, 66, 42, 150, 70, 80, RED, 100);
      box(34, 60, 108, 134, 80, 142, '#FFFFFF', 150);
      return box(30, 64, 104, 138, 142, 152, RED, 160);
    }
    box(-66, 66, 42, 150, 70, 104, '#8A5428', 100, 0.62);
    box(-41, 41, 63, 129, 104, 122, '#8A5428', 110, 0.25);
  }
  tunnel(W) {
    const n = 12,
      pr = (k, hh) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const t = (Math.PI * i) / n;
          return [Math.cos(t) * k, Math.pow(Math.sin(t), 0.7) * hh];
        }),
      A = pr(66, 118),
      B = pr(29, 88),
      L = 82;
    return {
      d: this.P(W(0, 0))[2] - 6,
      f: () => {
        const x = this.x,
          quad = (q, c) => {
            const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
            if (ar > 0) return;
            x.fillStyle = x.strokeStyle = c;
            x.lineWidth = 0.8;
            x.beginPath();
            q.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
            x.closePath();
            x.fill();
            x.stroke();
          };
        const cap = (e, P, c) =>
          quad(
            (e > 0 ? P : P.slice().reverse()).map((p) => this.P([...W(e * L, p[0]), p[1]])),
            c,
          );
        for (let i = 0; i < n; i++) {
          const a = A[i],
            b = A[i + 1];
          quad(
            [
              this.P([...W(L, a[0]), a[1]]),
              this.P([...W(L, b[0]), b[1]]),
              this.P([...W(-L, b[0]), b[1]]),
              this.P([...W(-L, a[0]), a[1]]),
            ].reverse(),
            i > 8 ? '#0F7A48' : i > 4 ? '#1FA463' : '#4CCB83',
          );
        }
        [1, -1].forEach((e) => {
          cap(e, A, '#0F7A48');
          cap(e, B, INK);
        });
      },
    };
  }
  frame(now, dt) {
    const x = this.x,
      c0 = this.cam,
      t = this.to;
    if (!this.c) return;
    if (this.out && now - this.out > 330) {
      const n = this.next;
      this.load(n);
      this.drag = 0;
      this.onload && this.onload();
    }
    const e = this.rm.matches ? 1 : 1 - Math.exp(-dt * 5.5);
    const loc = this.at(this.dist);
    if (this.fol) {
      t.cx = loc[0];
      t.cy = loc[1];
    }
    ['yaw', 'pitch', 's', 'cx', 'cy', 'x', 'y'].forEach((k) => {
      const g =
        k === 'yaw'
          ? t.yaw + this.orbit + (this.sway && !this.rm.matches ? Math.sin(now / 2600) * 5 : 0)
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
    x.globalAlpha = ga;
    const rug = circ(c.cx, c.cy, rs, 64);
    x.fillStyle = c.rug2;
    for (let i = 0; i < 4; i++) {
      this.poly(rug, -9 + i * 2.2);
      x.fill();
    }
    x.fillStyle = c.rug;
    this.poly(rug, 0);
    x.fill();
    x.strokeStyle = c.rug2;
    x.lineWidth = 9 * K.s;
    this.poly(circ(c.cx, c.cy, rs - 20, 64), 0);
    x.closePath();
    x.stroke();
    if (c.eau != null) {
      x.save();
      this.poly(circ(c.cx, c.cy, rs - 26, 64), 0);
      x.clip();
      x.strokeStyle = x.fillStyle = '#8FD3FF';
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
      x.strokeStyle = '#8FD3FF';
      x.lineCap = 'round';
      x.lineWidth = 84 * K.s;
      this.poly(
        [
          [288, -90],
          [286, 10],
          [296, 90],
          [330, 170],
          [390, 215],
        ],
        0,
      );
      x.stroke();
      x.fillStyle = '#8FD3FF';
      this.poly(
        circ(385, 210, 92, 30).map((p) => [385 + (p[0] - 385) * 1.35, p[1]]),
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
        const o = this.rm.matches ? 0 : Math.sin(now / 700 + a) * 8;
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
    x.globalAlpha = 1;
    const st = c.pieces.map((p, i) => {
      if (step != null) {
        if (p.st > step) return null;
        if (p.st < step) return [0, 1, 0];
        const a = Math.min(1, Math.max(0, (now - this.ts - (i % 6) * 80) / 420));
        return this.rm.matches ? [0, 1, 1] : [200 * Math.pow(1 - a, 3), Math.min(1, a * 3), 1];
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
    const idx = c.pieces
      .map((p, i) => i)
      .sort((a, b) => this.P(c.pieces[b].lines[0][0])[2] - this.P(c.pieces[a].lines[0][0])[2]);
    idx.forEach((i) => {
      if (!c.pieces[i].hi && st[i] && st[i][1] > 0)
        this.piece(c.pieces[i], Math.max(0, st[i][0]), st[i][1], st[i][2], now);
    });
    const items = [],
      built = step == null && !this.out && age > 700 + c.pieces.length * 48,
      deco = this.out ? 1 - oa : Math.min(1, Math.max(0, (age - 300) / 400));
    c.piles.forEach(([X, Y, h], k) => {
      if (!c.pieces.some((p, i) => p.piles.includes(k) && st[i] && st[i][0] < 30)) return;
      const C = Math.cos(h),
        S = Math.sin(h);
      items.push({
        d: this.P([X, Y])[2],
        f: () =>
          this.ext(
            [
              [-11, -24],
              [11, -24],
              [11, 24],
              [-11, 24],
            ].map(([u, v]) => [X + u * C - v * S, Y + u * S + v * C]),
            0,
            72,
            RED,
            RED,
          ),
      });
    });
    if (deco > 0) {
      c.trees.forEach((q, i) => items.push(this.tree(q, i)));
      c.pieces.forEach((p, i) => {
        if (['P', 'PN', 'PN1', 'GA', 'BU', 'VI', 'PL'].includes(p.t) && st[i] && st[i][1] === 1 && !this.out)
          this.props(
            p,
            items,
            p.t.startsWith('PN') &&
              built &&
              [0, 120, 240].some((o) => {
                const q = this.at(this.dist + 60 - o);
                return Math.hypot(q[0] - p.lines[0][0][0], q[1] - p.lines[0][0][1]) < 230;
              }),
          );
      });
      (c.towers || []).forEach((q) => items.push(this.tower(q)));
      if (!this.out) c.acc.forEach((a) => (step == null || a.st <= step) && this.accessoire(a, items));
    }
    if (built) {
      this.v += ((this.rm.matches && !this.user ? 0 : this.speed) - this.v) * Math.min(1, dt * 1.6);
      this.dist += this.v * 190 * dt;
    } else this.v = 0;
    const cars = [];
    if (built) this.wagons(c).forEach(([k, a, b], i) => cars.push(this.car(this.dist - i * 94, k, a, b)));
    items.push(...cars.filter((q) => !q.hi));
    items
      .sort((a, b) => b.d - a.d)
      .forEach((q) => {
        if (!cars.includes(q)) x.globalAlpha = deco;
        q.f();
        x.globalAlpha = 1;
      });
    idx.forEach((i) => {
      if (c.pieces[i].hi && st[i] && st[i][1] > 0)
        this.piece(c.pieces[i], Math.max(0, st[i][0]), st[i][1], st[i][2], now);
    });
    cars
      .filter((q) => q.hi)
      .sort((a, b) => b.d - a.d)
      .forEach((q) => q.f());
    if (built && !this.rm.matches && this.v > 0.15) {
      this.sm = (this.sm || 0) + dt * this.v;
      if (this.sm > 0.16 || this.puff > 0) {
        this.sm = 0;
        this.puff = Math.max(0, (this.puff || 0) - 1);
        const q = cars[0].top();
        this.smoke.push([q[0] + Math.random() * 6, q[1], q[2] + 72, 9 + Math.random() * 6, 0]);
      }
    }
    x.fillStyle = '#fff';
    this.smoke = this.smoke.filter((q) => {
      q[4] += dt;
      q[2] += 62 * dt;
      const l = q[4] / 1.3;
      if (l > 1) return 0;
      const p = this.P(q);
      x.beginPath();
      x.arc(p[0] + l * 6, p[1], (q[3] + 15 * l) * (1 - l * l) * K.s * 1.1, 0, 7);
      x.fill();
      return 1;
    });
    this.conf = this.conf.filter((q) => {
      q.t += dt;
      q.vy += 620 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.y > this.H + 40) return 0;
      x.save();
      x.translate(q.x, q.y);
      x.rotate(q.t * q.r);
      x.fillStyle = q.c;
      x.fillRect(-8, -6, 16, 12 * (0.35 + 0.65 * Math.abs(Math.cos(q.t * 7))));
      x.restore();
      return 1;
    });
  }
  party() {
    if (this.rm.matches) return;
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
