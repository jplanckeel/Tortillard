// Circulation de plusieurs trains sur un même circuit : chacun a son allure, suit celui de devant
// sans le toucher et laisse passer l'autre aux croisements et aux aiguillages.
export const MAX_TRAINS = 3;
const ALLURE = { rapide: 1.2, navette: 1.08, diesel: 0.92, vapeur: 1, tramway: 0.82, camion: 0.88 };
const ARRET = 78, // distance gardée devant le nez
  VUE = 330,
  PROCHE = 46;

export function position(c, d) {
  const p = c.path,
    L = c.len;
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
// Longueur d'un tour. Avec une voie secondaire, le tracé enchaîne un tour par chaque voie.
export const tour = (c) => c.len / (c.tours || 1);
// Garde les premiers trains tant qu'ils laissent plus de la moitié de la voie libre.
// Un petit circuit à croisement n'en prend que deux : à trois, chacun finit par attendre l'autre.
export function quiTient(c, trains) {
  let l = 0;
  const max = c.seq?.some((q) => q[0] === 'h') && tour(c) < 2500 ? 2 : MAX_TRAINS;
  return trains.slice(0, max).filter((t, i) => {
    if (i && l + t.long + 60 > tour(c) * 0.46) return false;
    l += t.long + 60;
    return true;
  });
}
// Points occupés par un train, du nez à la queue.
const corps = (c, t) => {
  const o = [];
  for (let k = 0; k < t.long; k += 22) o.push(position(c, t.d - k));
  o.push(position(c, t.d - t.long));
  return o;
};
const touche = (a, b, r) => Math.abs(a[2] - b[2]) < 45 && Math.hypot(a[0] - b[0], a[1] - b[1]) < r;

// Place les trains à distance égale. `d` = position du nez du premier.
export function placer(c, trains, d = 420) {
  const T = tour(c),
    n = trains.length;
  trains.forEach((t, i) => {
    t.v = 0;
    for (let k = 0; k < T; k += 30) {
      t.d = d + (i * T) / n + k;
      const m = corps(c, t);
      if (trains.slice(0, i).every((a) => !corps(c, a).some((p) => m.some((q) => touche(p, q, 110))))) break;
    }
  });
  return trains;
}
export function avancer(c, trains, vitesse, dt) {
  if (trains.length < 2) {
    trains.forEach((t) => {
      t.v += (vitesse - t.v) * Math.min(1, dt * 1.6);
      t.d += t.v * dt;
    });
    return;
  }
  const devant = trains.map((t) => {
      const o = [];
      for (let k = 10; k <= VUE; k += 20) o.push([...position(c, t.d + k), k]);
      return o.map((q, i) => {
        const r = o[i + 1] || q,
          p = o[i + 1] ? q : o[i - 1],
          l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
        return [...q, (r[0] - p[0]) / l, (r[1] - p[1]) / l];
      });
    }),
    occ = trains.map((t) => corps(c, t));
  let bouge = false;
  const vises = trains.map((t, i) => {
    let libre = VUE;
    trains.forEach((_, j) => {
      if (j === i) return;
      const h = devant[i].find((q) => occ[j].some((p) => touche(p, q, PROCHE)));
      if (h) libre = Math.min(libre, h[3]);
      // Priorité au premier de la liste là où les voies se coupent, sauf si l'on est déjà engagé.
      if (j < i && !(t.passe > 0)) {
        const x = devant[i].find(
          (q) =>
            q[3] >= ARRET - 8 &&
            devant[j].some((p) => touche(p, q, PROCHE) && Math.abs(p[4] * q[5] - p[5] * q[4]) > 0.35),
        );
        if (x) libre = Math.min(libre, x[3]);
      }
    });
    const max = vitesse * (ALLURE[t.f] || 1),
      v = Math.max(0, Math.min(max, (libre - ARRET) * 2.4));
    if (v > 3 || !max) bouge = true;
    return v;
  });
  // Si tout le monde attend, un train qui ne gêne personne est prié d'avancer.
  trains.bloque = bouge ? 0 : (trains.bloque || 0) + dt;
  trains.forEach((t, i) => {
    t.passe = Math.max(0, (t.passe || 0) - dt);
    if (trains.bloque > 1.5 && i === Math.floor(trains.bloque / 1.5) % trains.length) t.passe = 2.5;
    const g = vises[i] < t.v ? 14 : 1.6;
    t.v += (vises[i] - t.v) * Math.min(1, dt * g);
    if (t.v < 0.5) t.v = 0;
    t.d += t.v * dt;
  });
}
