// Atelier : construire son propre circuit, rail par rail.
// Un circuit est une liste de rails { t: genre, s: sens (1 gauche, -1 droite), b: voie partant de l'aiguillage }.
// Un rail se désigne par son rang [i], ou [i, j] pour le rail j de la voie qui part de l'aiguillage i.
import { MISSIONS_PERSO, RAD, RAY, dim } from './data.ts';
import { TONS } from './circuits.ts';
import { conflits } from './controle.ts';
import { HAUT, arrivee, build, depart, place } from './geometry.ts';
import type {
  Circuit,
  Code,
  Curseur,
  Etape,
  Ligne,
  Perso,
  Point,
  Pose,
  Quantites,
  Rail,
  Ref,
  Voie,
} from './types.ts';

// Aiguillage posé : `d` s'il sépare la voie, `b` ses rails, `port` le début de sa voie et `fin` son bout.
interface Aiguillage {
  i: number;
  d: boolean;
  b: Rail[];
  port: Curseur;
  fin: Curseur;
  joint?: boolean;
}
export interface Bout extends Curseur {
  voie: number | null;
}
export interface Analyse {
  c: Pose | null;
  ferme: boolean;
  gap: number;
  fin: Curseur;
  fautes: number[];
  rouges: string[];
  bon: boolean;
  bouts: Bout[];
  aig: Aiguillage[];
}
type Lieu = Pick<Curseur, 'x' | 'y' | 'h'>;

export const POSABLES = [
  ...['D', 'A', 'A1', 'A2', 'E', 'E1', 'N', 'H', 'GA', 'P', 'PN', 'PN1'],
  ...['L', 'M', 'L1', 'M1', 'O1', 'P1', 'BU', 'VI', 'PL', 'D4', 'A3'],
];
const JEU = 20, // jeu admis pour refermer, le même que pour les circuits de l'application
  PLATS = ['D', 'A', 'A1', 'A2', 'E', 'E1', 'GA', 'P', 'PN', 'PN1', 'D4', 'A3', 'BU'],
  EN_HAUTEUR = ['D', 'A', 'A1', 'A2', 'E', 'E1', 'N', 'VI', 'D4', 'A3'];
export const aiguillage = (t: Code) => depart(t) || arrivee(t);
export const orientable = (t: Code) => !!RAY[t] || aiguillage(t);
const cap = (h: number) => ((Math.round(h / RAD / 45) % 8) + 8) % 8;
const loin = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

// Garde seulement ce que l'atelier sait poser, par exemple en relisant la mémoire de l'appareil.
export const nettoyer = (m: unknown): Rail[] => {
  const rail = (p: Partial<Rail>): Rail => ({ t: p.t!, s: p.s === -1 ? -1 : 1 });
  return (Array.isArray(m) ? (m as Rail[]) : [])
    .filter((p) => p && POSABLES.includes(p.t) && p.t !== 'BU')
    .map((p) =>
      aiguillage(p.t)
        ? {
            ...rail(p),
            b: (Array.isArray(p.b) ? p.b : []).filter((q) => q && PLATS.includes(q.t)).map(rail),
          }
        : rail(p),
    );
};

// Pose les rails, passe tout droit dans un croisement déjà posé et raccorde les voies des aiguillages.
function poser(m: Rail[], lu: number) {
  const k: Curseur = { x: 0, y: 0, h: 0, z: 0, lu },
    seq: Etape[] = [],
    fautes: number[] = [],
    croix: { l: Ligne; pris?: boolean }[] = [],
    aig: Aiguillage[] = [];
  m.forEach((p, i) => {
    if (k.z ? !EN_HAUTEUR.includes(p.t) : p.t === 'VI') fautes.push(i);
    const z = p.t === 'N' ? (k.z ? 0 : HAUT) : k.z,
      h = k.h,
      q = place(p.t, p.s, z, k);
    seq.push([p.t, p.s, z, [i]]);
    if (p.t === 'H') croix.push({ l: q.lines[1] });
    if (aiguillage(p.t)) {
      const d = depart(p.t),
        e = d ? q.lines[1].at(-1)! : q.lines[1][0],
        port = { x: e[0], y: e[1], z: 0, h: d ? h + p.s * 45 * RAD : h + Math.PI - p.s * 45 * RAD, lu },
        fin = { ...port };
      p.b!.forEach((r) => place(r.t, r.s, 0, fin));
      aig.push({ i, d, b: p.b!, port, fin });
    }
    for (
      let c: (typeof croix)[number] | undefined;
      !k.z && (c = croix.find((q) => !q.pris && enFace(q.l, k)));
    ) {
      c.pris = true;
      seq.push(['h', 1, 0]);
      place('h', 1, 0, k);
    }
  });
  const sides: Voie[] = [],
    rang = (a: Aiguillage) => aig.filter((q) => q.d === a.d).indexOf(a),
    voie = (a: Aiguillage) => a.b.map((r, j): Etape => [r.t, r.s, 0, [a.i, j]]),
    touche = (a: Aiguillage, o: Aiguillage) =>
      !o.b.length && !o.joint && loin(a.fin, o.port) <= JEU && cap(a.fin.h) === (cap(o.port.h) + 4) % 8;
  aig
    .filter((a) => a.b.length)
    .forEach((a) => {
      const o = aig.find((q) => q.d !== a.d && touche(a, q));
      if (o) a.joint = o.joint = true;
      if (a.d) sides.push({ de: rang(a), vers: o && rang(o), seq: voie(a) });
      else if (!o) sides.push({ vers: rang(a), seq: voie(a) });
      // Voie posée depuis le talon : le train la parcourt dans l'autre sens.
      else
        sides.push({
          de: rang(o),
          vers: rang(a),
          seq: voie(a)
            .reverse()
            .map(([t, s, z, r]): Etape => [t, -s!, z, r]),
        });
    });
  const gap = Math.hypot(k.x, k.y),
    ferme = m.length > 3 && !k.z && !cap(k.h) && gap <= (seq.some((q) => q[0] === 'h') ? 11 : JEU);
  return { lu, seq, sides, fautes, aig, fin: k, gap, ferme };
}
const enFace = (l: Ligne, k: Curseur) =>
  [l, l.slice().reverse()].some(([a, b]) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return (
      Math.hypot(a[0] - k.x, a[1] - k.y) < 19 &&
      ((b[0] - a[0]) * Math.cos(k.h) + (b[1] - a[1]) * Math.sin(k.h)) / d > 0.99
    );
  });
// Les rails BRIO et LUPILU diffèrent de quelques millimètres : on garde les cotes qui referment le mieux.
const choisir = (m: Rail[]) => {
  const [a, b] = [poser(m, 0), poser(m, 1)],
    lupilu = m.some((p) => ['P', 'PN', 'GA'].includes(p.t));
  if (a.ferme !== b.ferme) return a.ferme ? a : b;
  return a.ferme ? (a.gap <= b.gap ? a : b) : lupilu ? b : a;
};

// Tout ce que l'écran doit savoir : circuit posé, bouts libres, rails en faute et boucle fermée ou non.
export function analyser(m: Rail[]): Analyse {
  if (!m.length)
    return {
      c: null,
      bouts: [{ x: 0, y: 0, h: 0, z: 0, voie: null }],
      rouges: [],
      fautes: [],
      ferme: false,
      gap: 0,
      bon: false,
      aig: [],
      fin: { x: 0, y: 0, h: 0, z: 0 },
    };
  const p = choisir(m),
    c = build({
      title: '',
      lu: p.lu,
      seq: p.seq,
      sides: p.sides,
      ouvert: !p.ferme,
      trees: [],
    }),
    { rails, piles } = conflits(c),
    ref = (i: number) => c.pieces[i].ref!.join(),
    rouges = new Set([...rails.flat().map(ref), ...piles.map((q) => ref(q[1])), ...p.fautes.map(String)]);
  return {
    c,
    ferme: p.ferme,
    gap: p.gap,
    fin: p.fin,
    fautes: p.fautes,
    rouges: [...rouges],
    bon: p.ferme && !rouges.size,
    // `voie` : null pour la boucle, sinon le rang de l'aiguillage d'où part la voie.
    bouts: [
      ...(p.ferme ? [] : [{ ...p.fin, voie: null }]),
      ...p.aig.filter((a) => !a.joint && a.b.at(-1)?.t !== 'BU').map((a) => ({ ...a.fin, voie: a.i })),
    ],
    aig: p.aig,
  };
}
// Pourquoi ce rail ne peut pas aller au bout choisi. Chaîne vide s'il convient.
export function refus(t: Code, a: { fin: { z: number } }, voie: number | null): string {
  if (voie != null)
    return PLATS.includes(t) ? '' : 'Sur cette voie, pose seulement des droits et des courbes.';
  if (t === 'BU') return 'Le butoir se pose au bout d’une voie de garage, après un aiguillage.';
  if (a.fin.z && !EN_HAUTEUR.includes(t)) return 'Redescends d’abord avec une rampe.';
  if (!a.fin.z && t === 'VI') return 'Le viaduc se pose en hauteur, après une rampe.';
  return '';
}
const neuf = (t: Code, s: number): Rail =>
  aiguillage(t) ? { t, s, b: [] } : { t, s: orientable(t) ? s : 1 };
const dans = (m: Rail[], i: number, f: (b: Rail[]) => Rail[]) =>
  m.map((p, k) => (k === i ? { ...p, b: f(p.b!) } : p));
export const lire = (m: Rail[], [i, j]: Ref): Rail | undefined => (j == null ? m[i] : m[i]?.b?.[j]);
export const ajouter = (m: Rail[], voie: number | null, t: Code, s: number): Rail[] =>
  voie == null ? [...m, neuf(t, s)] : dans(m, voie, (b) => [...b, neuf(t, s)]);
export const inserer = (m: Rail[], [i, j]: Ref, t: Code, s: number): Rail[] =>
  j == null ? m.toSpliced(i + 1, 0, neuf(t, s)) : dans(m, i, (b) => b.toSpliced(j + 1, 0, neuf(t, s)));
export const retirer = (m: Rail[], [i, j]: Ref): Rail[] =>
  j == null ? m.toSpliced(i, 1) : dans(m, i, (b) => b.toSpliced(j, 1));
export const tourner = (m: Rail[], [i, j]: Ref): Rail[] => {
  const f = (p: Rail) => ({ ...p, s: -p.s });
  return j == null ? m.with(i, f(m[i])) : dans(m, i, (b) => b.with(j, f(b[j])));
};
export const compter = (m: Rail[]): Quantites => {
  const o: Quantites = {};
  m.flatMap((p) => [p, ...(p.b || [])]).forEach((p) => (o[p.t] = (o[p.t] || 0) + 1));
  return o;
};

// Cherche les suites de rails les plus courtes entre deux positions, en partant des deux côtés à la fois.
const SUITES = ['D', 'A', 'A1', 'E', 'E1', 'A2', 'D4', 'A3'];
interface Pas {
  t: Code;
  s: number;
  n: number;
  v: number;
  d: Point[];
}
// Position atteinte par la recherche. `n` : rails utilisés, dans l'ordre de SUITES. `p` et `avant` : comment on y arrive.
interface Etat {
  x: number;
  y: number;
  h: number;
  n: number[];
  p?: Pas;
  avant?: Etat;
}
function* chemins(
  de: Lieu,
  vers: Lieu,
  stock: Quantites,
  lu: number,
  fini: () => boolean,
): Generator<Rail[]> {
  const pas: Pas[] = SUITES.filter((t) => stock[t] > 0).flatMap((t) =>
      (RAY[t] ? [1, -1] : [1]).map((s) => {
        const L = dim(t, { lu }),
          n = SUITES.indexOf(t);
        return {
          t,
          s,
          n,
          v: RAY[t] ? s : 0,
          d: Array.from({ length: 8 }, (_, h) => {
            const a = h * 45 * RAD,
              [u, w] = RAY[t] ? [L * Math.SQRT1_2, s * L * (1 - Math.SQRT1_2)] : [L, 0];
            return [u * Math.cos(a) - w * Math.sin(a), u * Math.sin(a) + w * Math.cos(a)];
          }),
        };
      }),
    ),
    vide = SUITES.map(() => 0),
    suivant = (niveau: Etat[], sens: number) => {
      const vus = new Set<string>(),
        o: Etat[] = [];
      for (const e of niveau) {
        if (fini()) break;
        for (const p of pas) {
          if (e.n[p.n] >= stock[p.t]) continue;
          const h = (e.h + sens * p.v + 8) % 8,
            [dx, dy] = p.d[sens > 0 ? e.h : h],
            x = e.x + sens * dx,
            y = e.y + sens * dy,
            n = e.n.slice();
          n[p.n]++;
          const cle = `${h},${Math.round(x)},${Math.round(y)},${n}`;
          if (vus.has(cle)) continue;
          vus.add(cle);
          o.push({ x, y, h, n, p, avant: e });
        }
        if (o.length > 120000) break;
      }
      return o;
    },
    suite = (e: Etat): Rail[] => (e.avant ? [...suite(e.avant), { t: e.p!.t, s: e.p!.s }] : []);
  let A: Etat[] = [{ x: de.x, y: de.y, h: cap(de.h), n: vide }],
    B: Etat[] = [{ x: vers.x, y: vers.y, h: cap(vers.h), n: vide }];
  const case_ = (x: number, y: number, h: number) => `${h},${x},${y}`;
  for (let l = 0; l < 14 && !fini() && A.length && B.length; l++) {
    const grille = new Map<string, Etat[]>(),
      o: [number, Etat, Etat][] = [];
    for (const b of B) {
      const c = case_(Math.floor(b.x / JEU), Math.floor(b.y / JEU), b.h);
      grille.has(c) ? grille.get(c)!.push(b) : grille.set(c, [b]);
    }
    for (const a of A)
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++)
          for (const b of grille.get(case_(Math.floor(a.x / JEU) + i, Math.floor(a.y / JEU) + j, a.h)) ||
            []) {
            const g = loin(a, b);
            if (l && g < 11 && a.n.every((n, k) => n + b.n[k] <= (stock[SUITES[k]] || 0))) o.push([g, a, b]);
          }
    o.sort((p, q) => p[0] - q[0]);
    for (const [, a, b] of o.slice(0, 60)) yield [...suite(a), ...suite(b).reverse()];
    if (l % 2) B = suivant(B, -1);
    else A = suivant(A, 1);
  }
}
// Termine la voie choisie avec les rails qui restent. Renvoie la nouvelle liste, ou null si rien ne convient.
export function terminer(m: Rail[], voie: number | null, stock: Quantites, delai = 1500): Rail[] | null {
  const a = analyser(m),
    bout = a.bouts.find((b) => b.voie === voie),
    fin = performance.now() + delai,
    fini = () => performance.now() > fin;
  if (!bout) return null;
  const pris = compter(m),
    reste = Object.fromEntries(SUITES.map((t) => [t, Math.max(0, (stock[t] || 0) - (pris[t] || 0))])),
    pose = (l: Rail[], n: Rail[]) => l.reduce((o, p) => ajouter(o, voie, p.t, p.s), n);
  let debut = m,
    de: Lieu = bout;
  if (bout.z) {
    if ((stock.N || 0) <= (pris.N || 0)) return null;
    debut = ajouter(m, null, 'N', 1);
    de = analyser(debut).fin as Curseur;
  }
  const cibles =
    voie == null
      ? [{ x: 0, y: 0, h: 0 }]
      : a.aig
          .filter((q) => !q.joint && !q.b.length && q.d !== a.aig.find((r) => r.i === voie)!.d)
          .map((q) => ({ ...q.port, h: q.port.h + Math.PI }));
  if (voie == null && debut !== m && analyser(debut).bon) return debut;
  for (const vers of cibles)
    for (const l of chemins(de, vers, reste, a.c?.lu || 0, fini)) {
      const n = pose(l, debut),
        b = analyser(n);
      if (b.rouges.length <= a.rouges.length && !b.bouts.some((q) => q.voie === voie)) return n;
      if (fini()) return null;
    }
  return null;
}
// Fiche complète d'un circuit enregistré, au même format que ceux de l'application. Null s'il n'est pas montable.
export function versCircuit({ id, nom, ton, m, inv }: Perso): Circuit | null {
  const p = m?.length && choisir(m);
  if (!p || !p.ferme) return null;
  const [bg, fg, rug, rug2, loco] = TONS[ton] || TONS.jaune;
  return build({
    id,
    title: nom,
    age: id === 'recu' ? 'reçu' : inv ? 'inventé' : 'fait maison',
    perso: true,
    inv,
    missions: MISSIONS_PERSO,
    ...{ bg, fg, rug, rug2, loco },
    lu: p.lu,
    seq: p.seq.map((q) => q.slice(0, 3) as Etape),
    sides: p.sides,
  });
}
