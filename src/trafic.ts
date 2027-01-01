// Circulation de plusieurs trains sur un même circuit : chacun a son allure, suit celui de devant
// sans le toucher et laisse passer l'autre aux croisements et aux aiguillages.
import type { Point, Pose, Train } from '../shared/types.ts';
import { longueur, rame } from './modeles.ts';

// Ce que la circulation doit savoir du circuit.
export type Parcours = Pick<Pose, 'path' | 'len'> & { tours?: number; seq?: Pose['seq'] };
// Train sur la voie. `d` : position du nez, `v` : vitesse, `dir` : sens de marche, `sens` : sens demandé.
export interface Roulant {
  long: number;
  f?: string;
  d: number;
  v: number;
  dir: number;
  sens: number;
  passe?: number;
  arret?: number;
}
export type Convoi<T extends Roulant = Roulant> = T[] & { bloque?: number };
export const MAX_TRAINS = 3;
const ALLURE: Record<string, number> = {
  rapide: 1.2,
  navette: 1.08,
  diesel: 0.92,
  vapeur: 1,
  tramway: 0.82,
  camion: 0.88,
};
const ARRET = 78, // distance gardée devant le nez
  VUE = 330,
  PROCHE = 46;

export function position(c: Parcours, d: number): Point {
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
export const tour = (c: Parcours) => c.len / (c.tours || 1);
// Garde les premiers trains tant qu'ils laissent plus de la moitié de la voie libre.
// Un petit circuit à croisement n'en prend que deux : à trois, chacun finit par attendre l'autre.
// Autour d'une double courbe, les deux voies restent trop proches pour un troisième train.
export function quiTient<T extends { long: number }>(c: Parcours, trains: T[]): T[] {
  let l = 0;
  const croise = (t: string) => c.seq?.some((q) => q[0] === t),
    max = croise('xt') || (croise('h') && tour(c) < 2500) ? 2 : MAX_TRAINS;
  return trains.slice(0, max).filter((t, i) => {
    if (i && l + t.long + 60 > tour(c) * 0.46) return false;
    l += t.long + 60;
    return true;
  });
}
// Liste des trains qui roulent une fois `id` ajouté. On essaie de garder tout le monde,
// puis de lui donner la place de `quitte`, et sinon de le faire passer en premier : lui roule toujours.
export function surPiste(
  c: Parcours,
  trains: Train[],
  piste: string[],
  id: string,
  quitte: string,
): string[] {
  const connu = (x: string) => trains.find((t) => t.id === x);
  if (!connu(id)) return piste;
  const autres = piste.filter((x) => x !== id),
    roule = (l: string[]) =>
      l.length <= MAX_TRAINS &&
      quiTient(
        c,
        l.flatMap((x) => connu(x) || []).map((t) => ({ id: t.id, long: longueur(rame(t)) })),
      ).some((t) => t.id === id);
  return (
    [
      piste.includes(id) ? piste : [...piste, id],
      autres.map((x) => (x === quitte ? id : x)),
      [id, ...autres.filter((x) => x !== quitte)],
    ].find((l) => l.includes(id) && roule(l)) || [id]
  );
}
// Points occupés par un train, du nez à la queue.
const corps = (c: Parcours, t: Roulant) => {
  const o: Point[] = [];
  for (let k = 0; k < t.long; k += 22) o.push(position(c, t.d - k));
  o.push(position(c, t.d - t.long));
  return o;
};
const touche = (a: Point, b: Point, r: number) =>
  Math.abs(a[2] - b[2]) < 45 && Math.hypot(a[0] - b[0], a[1] - b[1]) < r;

// Place les trains à distance égale. `d` = position du nez du premier.
// Les champs de circulation sont ajoutés aux trains reçus.
export function placer<T extends { long: number; f?: string; sens?: number }>(
  c: Parcours,
  recus: T[],
  d = 420,
): Convoi<T & Roulant> {
  const trains = recus as Convoi<T & Roulant>;
  const T = tour(c),
    n = trains.length;
  trains.forEach((t, i) => {
    t.v = 0;
    t.dir = t.sens = t.sens || 1;
    for (let k = 0; k < T; k += 30) {
      t.d = d + (i * T) / n + k;
      const m = corps(c, t);
      if (trains.slice(0, i).every((a) => !corps(c, a).some((p) => m.some((q) => touche(p, q, 110))))) break;
    }
  });
  return trains;
}
// Point situé `k` mm devant le bout qui mène : le nez en marche avant, la queue en marche arrière.
const mene = (c: Parcours, t: Roulant, k: number) => position(c, t.dir < 0 ? t.d - t.long - k : t.d + k);
// `t.sens` : 1 avant, 0 arrêt, -1 arrière. Un train s'arrête avant de changer de sens (`t.dir`).
export function avancer(c: Parcours, trains: Convoi, vitesse: number, dt: number) {
  trains.forEach((t) => {
    t.dir = t.dir || 1;
    t.sens = t.sens ?? 1;
    if (t.sens && t.sens !== t.dir && !t.v) t.dir = t.sens;
  });
  const seul = trains.length < 2,
    devant = seul
      ? []
      : trains.map((t) => {
          const o: Point[] = [];
          for (let k = 10; k <= VUE; k += 20) o.push([...mene(c, t, k), k]);
          return o.map((q, i) => {
            const r = o[i + 1] || q,
              p = o[i + 1] ? q : o[i - 1],
              l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
            return [...q, (r[0] - p[0]) / l, (r[1] - p[1]) / l];
          });
        }),
    occ = seul ? [] : trains.map((t) => corps(c, t));
  let bouge = false;
  const vises = trains.map((t, i) => {
    if (t.sens !== t.dir) return 0;
    let libre = VUE;
    trains.forEach((a, j) => {
      if (j === i) return;
      const h = devant[i].find((q) => occ[j].some((p) => touche(p, q, PROCHE)));
      if (h) libre = Math.min(libre, h[3]);
      // Priorité au premier de la liste là où les voies se coupent, sauf si l'on est déjà engagé
      // ou si l'autre reste à l'arrêt.
      if (j < i && !(t.passe! > 0) && a.sens && !(a.arret! > 2)) {
        const x = devant[i].find(
          (q) =>
            q[3] >= ARRET - 8 &&
            devant[j].some((p) => touche(p, q, PROCHE) && Math.abs(p[4] * q[5] - p[5] * q[4]) > 0.35),
        );
        if (x) libre = Math.min(libre, x[3]);
      }
    });
    const max = vitesse * (seul ? 1 : ALLURE[t.f!] || 1),
      v = seul ? max : Math.max(0, Math.min(max, (libre - ARRET) * 2.4));
    if (v > 3 || !max) bouge = true;
    return v;
  });
  // Si tout le monde attend, un train qui ne gêne personne est prié d'avancer.
  const bloque = (trains.bloque = bouge ? 0 : (trains.bloque || 0) + dt);
  trains.forEach((t, i) => {
    t.passe = Math.max(0, (t.passe || 0) - dt);
    if (bloque > 1.5 && i === Math.floor(bloque / 1.5) % trains.length) t.passe = 2.5;
    const g = vises[i] < t.v ? (t.sens === t.dir && !seul ? 14 : 5) : 1.6;
    t.v += (vises[i] - t.v) * Math.min(1, dt * g);
    if (t.v < 0.5) t.v = 0;
    t.arret = t.v || !vitesse ? 0 : (t.arret || 0) + dt;
    t.d += t.dir * t.v * dt;
  });
}
// Vrai quand deux trains de sens opposés se bloquent la route.
export const nezANez = (trains: Pick<Roulant, 'sens' | 'arret'>[]) =>
  trains.some((t) => t.sens > 0 && t.arret! > 2) && trains.some((t) => t.sens < 0 && t.arret! > 2);
