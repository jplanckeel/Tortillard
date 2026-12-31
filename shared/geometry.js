// Géométrie des rails : pose, fermeture des boucles, icônes et plans.
import { CIRCUITS, RAD, RAY, dim } from './data.js';

export const arcPts = (x, y, h, r, a, s) => {
  const o = [];
  for (let i = 0; i <= 8; i++) {
    const t = (a * i) / 8,
      l = r * Math.sin(t),
      v = s * r * (1 - Math.cos(t));
    o.push([x + l * Math.cos(h) - v * Math.sin(h), y + l * Math.sin(h) + v * Math.cos(h), 0]);
  }
  return o;
};
export const linePts = (x, y, h, l, z0, z1) => {
  const o = [],
    n = z0 === z1 ? 1 : 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      e = t * t * (3 - 2 * t);
    o.push([x + l * t * Math.cos(h), y + l * t * Math.sin(h), z0 + (z1 - z0) * e]);
  }
  return o;
};
export const outline = (p) => {
  const a = [],
    b = [];
  p.forEach((q, i) => {
    const u = p[Math.max(0, i - 1)],
      v = p[Math.min(p.length - 1, i + 1)],
      d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1,
      nx = -(v[1] - u[1]) / d,
      ny = (v[0] - u[0]) / d;
    a.push([q[0] + nx * 20, q[1] + ny * 20, q[2]]);
    b.push([q[0] - nx * 20, q[1] - ny * 20, q[2]]);
  });
  return a.concat(b.reverse());
};
export const offset = (p, k) =>
  p.map((q, i) => {
    const u = p[Math.max(0, i - 1)],
      v = p[Math.min(p.length - 1, i + 1)],
      d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
    return [q[0] - ((v[1] - u[1]) / d) * k, q[1] + ((v[0] - u[0]) / d) * k, q[2]];
  });
export const toD = (ls) =>
  ls.map((l) => 'M' + l.map((p) => p[0].toFixed(1) + ' ' + (-p[1]).toFixed(1)).join('L')).join('');
export const boxOf = (ls, m) => {
  const f = [].concat(...ls),
    x = f.map((p) => p[0]),
    y = f.map((p) => -p[1]),
    a = Math.min(...x) - m,
    b = Math.min(...y) - m;
  return [a, b, Math.max(...x) + m - a, Math.max(...y) + m - b].map((v) => v.toFixed(0)).join(' ');
};

export function place(t, s, z1, c) {
  const h = c.h,
    p = { t, s, lines: [] };
  if (RAY[t]) {
    const l = arcPts(c.x, c.y, h, dim(t, c), 45 * RAD, s);
    p.lines = [l];
    const e = l[8];
    c.x = e[0];
    c.y = e[1];
    c.h += s * 45 * RAD;
    return p;
  }
  const L = dim(t, c),
    sr = dim(t[1] === '1' ? 'E1' : 'E', c),
    l = linePts(c.x, c.y, h, L, c.z, z1);
  p.lines = [l];
  const e = l[l.length - 1];
  if (t[0] === 'L') p.lines.push(arcPts(c.x, c.y, h, sr, 45 * RAD, s));
  if (t[0] === 'M') p.lines.push(arcPts(e[0], e[1], h + Math.PI, sr, 45 * RAD, -s).reverse());
  if (t === 'H') {
    const mx = (c.x + e[0]) / 2,
      my = (c.y + e[1]) / 2;
    p.lines.push(linePts(mx + 54 * Math.sin(h), my - 54 * Math.cos(h), h + Math.PI / 2, L, 0, 0));
  }
  c.x = e[0];
  c.y = e[1];
  c.z = z1;
  return p;
}
// Plus petit rectangle qui contient le circuit posé, bords des rails et bâtiment de la gare compris, en cm.
// Arrondi aux 5 cm supérieurs. `jeu` ajoute 50 cm de chaque côté pour s'asseoir autour.
export function espace(ps) {
  const pts = [];
  ps.forEach((p) => {
    p.lines.forEach((l) => pts.push(...outline(l)));
    if (p.t === 'GA') {
      const [a, b] = [p.lines[0][0], p.lines[0][p.lines[0].length - 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      [a, b].forEach((q) => pts.push([q[0] + n[0] * 210, q[1] + n[1] * 210]));
    }
  });
  let best;
  for (let i = 0; i < 36; i++) {
    const t = i * 5 * RAD,
      u = pts.map((q) => q[0] * Math.cos(t) + q[1] * Math.sin(t)),
      v = pts.map((q) => q[1] * Math.cos(t) - q[0] * Math.sin(t)),
      w = Math.max(...u) - Math.min(...u),
      h = Math.max(...v) - Math.min(...v);
    if (!best || w * h < best[0] * best[1] - 1) best = [w, h];
  }
  const [l, p] = best.sort((a, b) => b - a).map((q) => Math.ceil(q / 50) * 5);
  return { l, p, jeu: [l + 100, p + 100] };
}
// Calcule tout ce qui découle de la suite de pièces : tracé, écarts, pièces nécessaires, étapes, plan.
export function build(c) {
  const lu = c.lu,
    k = { x: 0, y: 0, h: 0, z: 0, lu },
    ps = [],
    path = [];
  let sw;
  // L'écart de fermeture est réparti sur les joints, comme le jeu réel des rails.
  const spread = (list, dx, dy) =>
    list.forEach((p, i) =>
      p.lines.forEach((l) =>
        l.forEach((q) => {
          q[0] -= (dx * i) / list.length;
          q[1] -= (dy * i) / list.length;
        }),
      ),
    );
  c.seq.forEach(([t, s = 1, z = 0]) => {
    const p = place(t, s, z, k);
    if (t[0] === 'L') sw = p;
    path.push(p.lines[0]);
    p.hi = p.lines[0].every((q) => q[2] > 60);
    if (t !== 'h') ps.push(p);
  });
  c.gap = Math.hypot(k.x, k.y);
  if (!c.seq.some((q) => q[0] === 'h')) spread(ps, k.x, k.y);
  let laps = [path];
  if (c.side) {
    const iL = c.seq.findIndex((q) => q[0][0] === 'L'),
      iM = c.seq.findIndex((q) => q[0][0] === 'M'),
      m = ps[iM],
      e = sw.lines[1][8],
      b = { x: e[0], y: e[1], h: Math.atan2(e[1] - sw.lines[1][7][1], e[0] - sw.lines[1][7][0]), z: 0, lu };
    b.h = Math.round(b.h / RAD / 45) * 45 * RAD;
    const sp = c.side.map(([t, s = 1]) => place(t, s, 0, b)),
      f = m.lines[1][0];
    c.gap2 = Math.hypot(b.x - f[0], b.y - f[1]);
    spread(
      [{ lines: [] }, ...sp],
      ((b.x - f[0]) * (sp.length + 1)) / sp.length,
      ((b.y - f[1]) * (sp.length + 1)) / sp.length,
    );
    ps.splice(iL + 1, 0, ...sp);
    laps = [
      path,
      [...path.slice(0, iL), sw.lines[1], ...sp.map((p) => p.lines[0]), m.lines[1], ...path.slice(iM + 1)],
    ];
  }
  c.pieces = ps;
  const dense = [];
  [].concat(...laps).forEach((l) =>
    l.forEach((q) => {
      const u = dense[dense.length - 1],
        d = u ? Math.hypot(q[0] - u[0], q[1] - u[1]) : 0;
      if (u && d < 0.5) return;
      const n = u ? Math.ceil(d / 8) : 1;
      for (let i = 1; i <= n; i++)
        dense.push(u ? [0, 1, 2].map((j) => u[j] + ((q[j] - u[j]) * i) / n) : q.slice());
    }),
  );
  let s = 0;
  dense.forEach((q, i) => {
    if (i) s += Math.hypot(q[0] - dense[i - 1][0], q[1] - dense[i - 1][1]);
    q[3] = s;
  });
  c.path = dense;
  c.len = s;
  const all = [].concat(...ps.map((p) => [].concat(...p.lines))),
    xs = all.map((q) => q[0]),
    ys = all.map((q) => q[1]);
  c.cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  c.cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  c.all = all;
  c.rad = Math.max(...all.map((q) => Math.hypot(q[0] - c.cx, q[1] - c.cy)));
  if (c.center)
    c.trees = [
      [c.cx, c.cy + 40],
      [c.cx - 60, c.cy - 30],
      [c.cx + 62, c.cy - 24],
    ];
  let np = 0;
  ps.forEach((p) => {
    if (p.t === 'P') p.k = np++;
  });
  c.need = {};
  ps.forEach((p) => {
    c.need[p.t] = (c.need[p.t] || 0) + 1;
    p.out = p.lines.map(outline);
    p.gr = [].concat(...p.lines.map((l) => [offset(l, 13), offset(l, -13)]));
  });
  c.metres = ps.reduce((a, p) => a + (RAY[p.t] ? dim(p.t, c) * 45 * RAD : dim(p.t, c)), 0) / 1000;
  c.steps = [];
  ps.forEach((p) => {
    const l = c.steps[c.steps.length - 1];
    if (l && l.t === p.t && l.s === p.s) l.n++;
    else c.steps.push({ t: p.t, s: p.s, n: 1 });
    p.st = c.steps.length - 1;
  });
  c.d = toD(ps.map((p) => p.lines[0]));
  if (c.side) c.d += toD([sw.lines[1], ...ps.filter((p) => p.t[0] === 'M').map((p) => p.lines[1])]);
  c.vb = boxOf(
    ps.map((p) => p.lines[0]),
    60,
  );
  c.espace = espace(ps);
  c.end = { x: k.x, y: k.y, h: k.h };
  c.flat = c.title.replace('\n', ' ');
  return c;
}
CIRCUITS.forEach(build);
export const icon = (t, s = 1) => {
  const wo = t === 'P' || t === 'GA' ? '#A79FB6' : '#F0C48C',
    gr = t === 'P' || t === 'GA' ? '#2E2838' : '#B57A3D',
    pa =
      t === 'PN'
        ? 'M45 -20H105V20H45Z'
        : t === 'PN1'
          ? 'M21 -20H87V20H21Z'
          : t === 'GA'
            ? 'M0 -20V-160H215V-20Z'
            : 'M0 0',
    pb = t === 'GA' ? 'M28 -34V-110A80 46 0 0 1 187 -110V-34Z' : 'M0 0';
  if (t === 'N') {
    const l = [
      [
        [0, 0],
        [60, 8],
        [150, 62],
        [210, 70],
      ],
    ];
    return { wo, gr, pa, pb, d: toD(l), vb: boxOf(l, 26) };
  }
  const p = place(t, s, 0, { x: 0, y: 0, h: 0, z: 0 });
  return { wo, gr, pa, pb, d: toD(p.lines), vb: t === 'GA' ? '-6 -172 227 206' : boxOf(p.lines, 26) };
};
export const mix = (a, b, t) => {
  const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    p = f(a),
    q = f(b);
  return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)).join() + ')';
};
export const rr = (x0, x1, w, r) => {
  const o = [];
  [
    [x1 - r, w - r, 0],
    [x0 + r, w - r, 90],
    [x0 + r, r - w, 180],
    [x1 - r, r - w, 270],
  ].forEach(([x, y, a]) => {
    for (let i = 0; i <= 3; i++) {
      const t = (a + i * 30) * RAD;
      o.push([x + r * Math.cos(t), y + r * Math.sin(t)]);
    }
  });
  return o;
};
export const circ = (x, y, r, n = 14) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + r * Math.sin((i * 2 * Math.PI) / n),
  ]);
