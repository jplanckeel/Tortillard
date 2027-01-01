// Atelier : construire son propre circuit, rail par rail.
// Un circuit est une liste de rails { t: genre, s: sens (1 gauche, -1 droite), b: voie partant de l'aiguillage }.
// `a` : [genre, côté] du bâtiment ou de l'accessoire posé contre ce rail. Il suit son rail.
// Un rail se désigne par son rang [i], ou [i, j] pour le rail j de la voie qui part de l'aiguillage i.
import { trad } from './langue.ts';
import { MISSIONS_PERSO, RAD, RAY, angle, dim } from './data.ts';
import { TONS } from './circuits.ts';
import { conflits, genes } from './controle.ts';
import { AU_BOUT, HAUT, PERCHES, TRAVERSES, arrivee, build, depart, place } from './geometry.ts';
import type {
  Appui,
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
  RailPose,
  Ref,
  Voie,
} from './types.ts';

// Aiguillage posé : `d` s'il sépare la voie, `b` ses rails, `port` le début de sa voie et `fin` son bout.
interface Aiguillage {
  i: number;
  t: Code;
  b: Rail[];
  port: Curseur;
  fin: Curseur;
  joint?: Aiguillage;
}
// Second passage encore libre sur une double courbe : ses deux entrées, `cote` 1 du côté où le train est entré d'abord.
interface Passage {
  i: number;
  l: Ligne;
  s: number;
  h: number;
  pris?: boolean;
}
// Ce que le train rencontre le long de la boucle : un rail, ou le second passage sur la double courbe `croix`.
type Jalon = { i: number; croix?: Passage; cote?: number };
// Un rail a un tenon d'un côté et un trou de l'autre. Ici, deux bouts pareils se touchent : il y faut l'adaptateur `faut`.
// `mal` : c'est un adaptateur qui est posé au mauvais endroit.
export interface Desaccord {
  ref: Ref;
  faut: Code;
  mal?: boolean;
}
// `o` : 1 si la voie finit par un tenon, -1 si elle finit par un trou.
export interface Bout extends Curseur {
  voie: number | null;
  o: number;
}
export interface Analyse {
  c: Pose | null;
  ferme: boolean;
  gap: number;
  fin: Curseur;
  fautes: number[];
  pareils: Desaccord[];
  rouges: string[];
  gene: string[];
  bon: boolean;
  bouts: Bout[];
  aig: Aiguillage[];
  entrees: Cible[]; // seconds passages libres sur les doubles courbes
  debut: number; // `o` attendu pour refermer la boucle
  branches: number[]; // 1 si la branche de l'aiguillage finit par un tenon, -1 par un trou
}
// Endroit à rejoindre, et ce par quoi la voie doit finir pour s'y emboîter.
interface Cible {
  x: number;
  y: number;
  h: number;
  o: number;
}
type Lieu = Pick<Curseur, 'x' | 'y' | 'h'>;

export const POSABLES = [
  ...['D', 'A', 'A1', 'A2', 'E', 'E1', 'EC', 'N', 'H', 'XT', 'GA', 'P', 'PN', 'PN1'],
  ...['L', 'M', 'L1', 'M1', 'O1', 'P1', 'T', 'YB', 'YC', 'BU', 'VI', 'PL', 'D4', 'A3', 'B2', 'C2'],
];
const JEU = 20, // jeu admis pour refermer, le même que pour les circuits de l'application
  PLATS = ['D', 'A', 'A1', 'A2', 'E', 'E1', 'EC', 'GA', 'P', 'PN', 'PN1', 'D4', 'A3', 'B2', 'C2', 'BU'],
  EN_HAUTEUR = ['D', 'A', 'A1', 'A2', 'E', 'E1', 'EC', 'N', 'VI', 'D4', 'A3', 'B2', 'C2'];
// Bâtiments et accessoires, dans l'ordre de la palette.
export const BATIMENTS = [
  ...['RO', 'QC', 'GR', 'PW', 'GB', 'PO', 'TU', 'GG', 'RB', 'TQ', 'SI', 'CA', 'PG', 'PK', 'SE', 'ET'],
  ...['PS', 'PA', 'PC', 'PX', 'BA', 'EN', 'SS', 'FU', 'AV', 'FE', 'VO', 'DN', 'TE', 'RV', 'DI'],
];
// Rails contre lesquels un bâtiment peut se poser. Les autres ont déjà un décor, une pente ou une branche.
const PORTEURS = ['D', 'A', 'A1', 'A2', 'E', 'E1', 'D4', 'A3'],
  DROITS = ['D', 'A', 'A1', 'D4'];
export const porte = (t: Code, p: { t: Code }, z = 0) => {
  if (!PORTEURS.includes(p.t)) return false;
  if (PERCHES.includes(t)) return z > 0 && (t === 'PC' ? !!RAY[p.t] : ['D', 'A', 'D4'].includes(p.t));
  return !z && (!TRAVERSES.includes(t) || DROITS.includes(p.t));
};
export const aiguillage = (t: Code) => depart(t) || arrivee(t);
export const orientable = (t: Code) => !!RAY[t] || aiguillage(t) || t === 'XT';
// Cap en seizièmes de tour : une demi-courbe tourne de 22,5°.
const cap = (h: number) => ((Math.round(h / RAD / 22.5) % 16) + 16) % 16;
// Angle entre la voie et la branche d'un aiguillage.
const ecartement = (t: Code) => (t === 'T' ? 90 : t[0] === 'Y' ? 0 : 45);
const loin = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

// Garde seulement ce que l'atelier sait poser, par exemple en relisant la mémoire de l'appareil.
export const nettoyer = (m: unknown): Rail[] => {
  const rail = (p: Partial<Rail>): Rail => {
    const [t, s]: Partial<Appui> = Array.isArray(p.a) ? p.a : [];
    return {
      t: p.t!,
      s: p.s === -1 ? -1 : 1,
      ...(BATIMENTS.includes(t!) && PORTEURS.includes(p.t!) && { a: [t!, s === -1 ? -1 : 1] }),
    };
  };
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
    doubles: Passage[] = [],
    jalons: Jalon[] = [],
    aig: Aiguillage[] = [];
  m.forEach((p, i) => {
    if (k.z ? !EN_HAUTEUR.includes(p.t) : p.t === 'VI') fautes.push(i);
    const z = p.t === 'N' ? (k.z ? 0 : HAUT) : k.z,
      h = k.h,
      q = place(p.t, p.s, z, k);
    seq.push([p.t, p.s, z, [i], p.a]);
    jalons.push({ i });
    if (p.t === 'H') croix.push({ l: q.lines[1] });
    if (p.t === 'XT') doubles.push({ i, l: q.lines[3], s: -p.s, h: h + p.s * 45 * RAD });
    if (aiguillage(p.t)) {
      const d = depart(p.t),
        e = d ? q.lines[1].at(-1)! : q.lines[1][0],
        b = p.s * ecartement(p.t) * RAD,
        port = { x: e[0], y: e[1], z: 0, h: d ? h + b : h + Math.PI - b, lu },
        fin = { ...port };
      p.b!.forEach((r) => place(r.t, r.s, 0, fin));
      aig.push({ i, t: p.t, b: p.b!, port, fin });
    }
    for (
      let c: (typeof croix)[number] | undefined;
      !k.z && (c = croix.find((q) => !q.pris && enFace(q.l, k)));
    ) {
      c.pris = true;
      seq.push(['h', 1, 0]);
      place('h', 1, 0, k);
    }
    for (let c: Passage | undefined; !k.z && (c = doubles.find((q) => !q.pris && enFace(q.l, k)));) {
      const cote = Math.hypot(c.l[0][0] - k.x, c.l[0][1] - k.y) < 19 ? 1 : -1;
      c.pris = true;
      [k.x, k.y] = c.l.at(cote > 0 ? 0 : -1)!;
      seq.push(['xt', c.s, 0]);
      place('xt', c.s, 0, k);
      jalons.push({ i, croix: c, cote });
    }
  });
  // L'aiguillage en T sépare la voie ou la rejoint : il se relie à tous les autres.
  const sides: Voie[] = [],
    rang = (a: Aiguillage, f: (t: Code) => boolean) => aig.filter((q) => f(q.t)).indexOf(a),
    voie = (a: Aiguillage) => a.b.map((r, j): Etape => [r.t, r.s, 0, [a.i, j], r.a]),
    touche = (a: Aiguillage, o: Aiguillage) =>
      !o.b.length && !o.joint && loin(a.fin, o.port) <= JEU && cap(a.fin.h) === (cap(o.port.h) + 8) % 16;
  aig
    .filter((a) => a.b.length)
    .forEach((a) => {
      const o = aig.find((q) => q !== a && relie(a.t, q.t) && touche(a, q));
      if (o) [a.joint, o.joint] = [o, a];
      if (depart(a.t) && (!o || arrivee(o.t)))
        sides.push({ de: rang(a, depart), vers: o && rang(o, arrivee), seq: voie(a) });
      else if (!o) sides.push({ vers: rang(a, arrivee), seq: voie(a) });
      // Voie posée depuis le talon : le train la parcourt dans l'autre sens.
      else
        sides.push({
          de: rang(o, depart),
          vers: rang(a, arrivee),
          seq: voie(a)
            .reverse()
            .map(([t, s, z, r, b]): Etape => [t, -s!, z, r, b && [b[0], -b[1]]]),
        });
    });
  const gap = Math.hypot(k.x, k.y),
    ferme = m.length > 3 && !k.z && !cap(k.h) && gap <= (seq.some((q) => q[0] === 'h') ? 11 : JEU);
  return { lu, seq, sides, fautes, aig, doubles, fin: k, gap, ferme, ...accorder(m, jalons, aig, ferme) };
}
const relie = (a: Code, b: Code) => (depart(a) && arrivee(b)) || (arrivee(a) && depart(b));
// Suit les tenons et les trous le long des voies. Une voie finit par un tenon (1) ou par un trou (-1).
// Un rail ordinaire se retourne et garde ce sens, un adaptateur l'inverse.
// La queue d'un T est toujours un trou, et une double courbe a ses deux trous du même côté.
function accorder(m: Rail[], jalons: Jalon[], aig: Aiguillage[], ferme: boolean) {
  const essai = (debut: number) => {
    const pareils: Desaccord[] = [],
      sens: number[] = [],
      vers = (o: number, but: number, ref: Ref, mal?: boolean) => {
        if (o !== but) pareils.push({ ref, faut: o > 0 ? 'C2' : 'B2', ...(mal && { mal }) });
      },
      suivre = (t: Code, o: number, ref: Ref) => {
        if (t !== 'B2' && t !== 'C2') return o;
        const sortie = t === 'B2' ? 1 : -1;
        vers(o, -sortie, ref, true);
        return sortie;
      };
    let o = debut;
    for (const { i, croix, cote } of jalons)
      if (croix) {
        const but = sens[croix.i] * cote!;
        vers(o, but, [i]);
        o = but;
      } else {
        sens[i] = o;
        o = suivre(m[i].t, o, [i]);
      }
    if (ferme) vers(o, debut, [m.length - 1]);
    const branche = (a: Aiguillage) => (a.t === 'T' ? -1 : depart(a.t) ? sens[a.i] : -sens[a.i]),
      sorties = aig.map((a) => {
        const q = a.b.reduce((o, r, j) => suivre(r.t, o, [a.i, j]), branche(a));
        if (a.joint && a.b.length) vers(q, -branche(a.joint), [a.i, a.b.length - 1]);
        return q;
      });
    return { pareils, sens, debut, sortie: o, sorties, branches: aig.map(branche) };
  };
  const [a, b] = [essai(1), essai(-1)];
  return b.pareils.length < a.pareils.length ? b : a;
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
      bouts: [{ x: 0, y: 0, h: 0, z: 0, voie: null, o: 1 }],
      pareils: [],
      rouges: [],
      gene: [],
      fautes: [],
      ferme: false,
      gap: 0,
      bon: false,
      aig: [],
      entrees: [],
      debut: 1,
      branches: [],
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
    malPoses = c.acc.filter((q) => !porte(q.t, q.sur, q.sur.lines[0][0][2])),
    genants = genes(c).flatMap(([k, sorte, i]) => (sorte === 'acc' ? [c.acc[k], c.acc[i]] : [c.acc[k]])),
    ref = (i: number) => c.pieces[i].ref!.join(),
    rouges = new Set([...rails.flat().map(ref), ...piles.map((q) => ref(q[1])), ...p.fautes.map(String)]),
    // Le second passage sur une double courbe recale la voie : la fin est celle du circuit posé.
    fin = p.doubles.some((q) => q.pris) ? { ...p.fin, x: c.end.x, y: c.end.y } : p.fin;
  p.pareils.forEach((q) => rouges.add(q.ref.join()));
  return {
    c,
    ferme: p.ferme,
    gap: p.gap,
    fin,
    fautes: p.fautes,
    pareils: p.pareils,
    rouges: [...rouges],
    // Rails dont le bâtiment gêne quelque chose ou n'est pas à la bonne hauteur.
    gene: [...new Set([...malPoses, ...genants].map((q) => q.sur.ref!.join()))],
    bon: p.ferme && !rouges.size && !malPoses.length && !genants.length,
    // `voie` : null pour la boucle, sinon le rang de l'aiguillage d'où part la voie.
    bouts: [
      ...(p.ferme ? [] : [{ ...fin, voie: null, o: p.sortie }]),
      ...p.aig
        .filter((a) => !a.joint && a.b.at(-1)?.t !== 'BU' && !AU_BOUT.includes(a.b.at(-1)?.a?.[0] ?? ''))
        .map((a) => ({ ...a.fin, voie: a.i, o: p.sorties[p.aig.indexOf(a)] })),
    ],
    aig: p.aig,
    entrees: p.ferme
      ? []
      : p.doubles
          .filter((q) => !q.pris)
          .flatMap((q) => [
            { x: q.l[0][0], y: q.l[0][1], h: q.h, o: p.sens[q.i] },
            { x: q.l.at(-1)![0], y: q.l.at(-1)![1], h: q.h + Math.PI, o: -p.sens[q.i] },
          ]),
    debut: p.debut,
    branches: p.branches,
  };
}
// Pourquoi ce rail ne peut pas aller au bout choisi. Chaîne vide s'il convient.
export function refus(t: Code, a: { fin: { z: number } }, voie: number | null): string {
  if (voie != null)
    return PLATS.includes(t) ? '' : trad`Sur cette voie, pose seulement des droits et des courbes.`;
  if (t === 'BU') return trad`Le butoir se pose au bout d’une voie de garage, après un aiguillage.`;
  if (a.fin.z && !EN_HAUTEUR.includes(t)) return trad`Redescends d’abord avec une rampe.`;
  if (!a.fin.z && t === 'VI') return trad`Le viaduc se pose en hauteur, après une rampe.`;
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
  m.flatMap((p) => [p, ...(p.b || [])])
    .flatMap((p) => (p.a ? [p.t, p.a[0]] : [p.t]))
    .forEach((t) => (o[t] = (o[t] || 0) + 1));
  return o;
};
// Pose un bâtiment contre un rail, ou le retire si `a` est vide.
export const batir = (m: Rail[], [i, j]: Ref, a?: Appui): Rail[] => {
  const f = (p: Rail) => {
    const q = { ...p, a };
    if (!a) delete q.a;
    return q;
  };
  return j == null ? m.with(i, f(m[i])) : dans(m, i, (b) => b.with(j, f(b[j])));
};
// Toutes les places du circuit pour ce bâtiment, dans l'ordre des rangs donnés : [nouvelle liste, rang du rail].
// `depuis` : rail où l'on commence à chercher. Sans lui, on part du dernier rail posé.
export function placer(
  m: Rail[],
  t: Code,
  { depuis, seul, s = 1 }: { depuis?: Ref | null; seul?: boolean; s?: number } = {},
): { m: Rail[]; ref: Ref } | null {
  const a = analyser(m);
  if (!a.c) return null;
  const l = a.c.pieces.filter((p) => !p.a && porte(t, p, p.lines[0][0][2])),
    but = depuis && a.c.pieces.find((p) => p.ref!.join() === depuis.join()),
    fin = but ? but.lines[0].at(-1)! : a.bouts[0] ? [a.bouts[0].x, a.bouts[0].y] : null,
    ecart = (p: RailPose) =>
      (p === but ? -1e4 : 0) -
      // Un dépôt va d'abord au bout d'une voie de garage.
      (!but && p.bout && AU_BOUT.includes(t) ? 1e4 : 0) +
      (fin ? Math.min(...p.lines[0].map((q) => Math.hypot(q[0] - fin[0], q[1] - fin[1]))) : 0);
  for (const p of seul ? l.filter((q) => q === but) : l.sort((p, q) => ecart(p) - ecart(q)))
    for (const cote of [s, -s]) {
      const n = batir(m, p.ref!, [t, cote]);
      if (analyser(n).gene.length <= a.gene.length) return { m: n, ref: p.ref! };
    }
  return null;
}

// Cherche les suites de rails les plus courtes entre deux positions, en partant des deux côtés à la fois.
const SUITES = ['D', 'A', 'A1', 'E', 'E1', 'A2', 'D4', 'A3', 'EC'];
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
          n = SUITES.indexOf(t),
          b = angle(t) * RAD;
        return {
          t,
          s,
          n,
          v: RAY[t] ? (s * angle(t)) / 22.5 : 0,
          d: Array.from({ length: 16 }, (_, h) => {
            const a = h * 22.5 * RAD,
              [u, w] = RAY[t] ? [L * Math.sin(b), s * L * (1 - Math.cos(b))] : [L, 0];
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
          const h = (e.h + sens * p.v + 16) % 16,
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
// Une double courbe encore traversée une seule fois est d'abord rejointe, puis la boucle se ferme.
export function terminer(m: Rail[], voie: number | null, stock: Quantites, delai = 1500): Rail[] | null {
  const a = analyser(m),
    bout = a.bouts.find((b) => b.voie === voie),
    limite = performance.now() + delai;
  if (!bout) return null;
  const pris = compter(m),
    libre = (t: Code) => Math.max(0, (stock[t] || 0) - (pris[t] || 0)),
    reste = Object.fromEntries(SUITES.map((t) => [t, libre(t)])),
    pose = (l: Rail[], n: Rail[]) => l.reduce((o, p) => ajouter(o, voie, p.t, p.s), n);
  let debut = m;
  if (bout.z) {
    if (!libre('N')) return null;
    debut = ajouter(m, null, 'N', 1);
  }
  const chercher = (vers: Cible, fin: number, convient: (b: Analyse) => boolean): Rail[] | null => {
    const fini = () => performance.now() > fin,
      adapte = bout.o > 0 ? 'C2' : 'B2',
      but = { x: vers.x, y: vers.y, h: vers.h };
    // Deux bouts pareils : l'adaptateur se pose tout de suite.
    if (bout.o !== vers.o && !libre(adapte)) return null;
    const n = bout.o !== vers.o ? ajouter(debut, voie, adapte, 1) : debut,
      de = n === m ? bout : analyser(n).bouts.find((b) => b.voie === voie);
    // La voie est déjà arrivée.
    if (!de) return convient(analyser(n)) ? n : null;
    for (const l of chemins(de, but, reste, a.c?.lu || 0, fini)) {
      const o = pose(l, n),
        b = analyser(o);
      if (b.rouges.length <= a.rouges.length && convient(b)) return o;
      if (fini()) return null;
    }
    return null;
  };
  const arrive = (b: Analyse) => !b.bouts.some((q) => q.voie === voie);
  if (voie == null) {
    const entrees = a.entrees.slice().sort((p, q) => loin(p, bout) - loin(q, bout));
    for (const [i, e] of entrees.entries()) {
      const la = limite - performance.now(),
        n = chercher(
          e,
          performance.now() + (la * 0.6) / (entrees.length - i),
          (b) => b.entrees.length < a.entrees.length,
        ),
        o = n && (analyser(n).ferme ? n : terminer(n, null, stock, limite - performance.now()));
      if (o) return o;
    }
    return chercher({ x: 0, y: 0, h: 0, o: a.debut }, limite, arrive);
  }
  const moi = a.aig.find((q) => q.i === voie)!,
    cibles = a.aig.flatMap((q, k) =>
      q !== moi && !q.joint && !q.b.length && relie(moi.t, q.t)
        ? [{ x: q.port.x, y: q.port.y, h: q.port.h + Math.PI, o: -a.branches[k] }]
        : [],
    );
  for (const [i, vers] of cibles.entries()) {
    const la = limite - performance.now(),
      n = chercher(vers, performance.now() + la / (cibles.length - i), arrive);
    if (n) return n;
  }
  return null;
}
// Glisse les adaptateurs qui manquent à la place d'un droit de même longueur, sans changer le tracé.
// Renvoie null si le bac ou les droits posés ne le permettent pas.
export function adapter(m: Rail[], stock: Quantites): Rail[] | null {
  const a = analyser(m),
    [q] = a.pareils;
  if (!q) return m;
  const [i, j] = q.ref,
    { faut } = q,
    voie = j == null ? m : m[i].b!,
    // Un adaptateur mal placé se remplace par l'autre.
    l = q.mal
      ? [[q.ref, [faut]] as [Ref, Code[]]]
      : voie
          .slice(0, q.ref.at(-1)! + 1)
          .map((p, k): [Ref, Code[]] => [
            j == null ? [k] : [i, k],
            p.a
              ? []
              : p.t === 'A2'
                ? [faut]
                : p.t === 'A1'
                  ? [faut, 'A2']
                  : p.t === 'D'
                    ? [faut, 'A2', 'A1']
                    : [],
          ])
          .filter(([, r]) => r.length)
          .reverse()
          .sort((x, y) => x[1].length - y[1].length);
  for (const [ref, suite] of l) {
    const vieux = lire(m, ref)!,
      n = suite.toReversed().reduce((o, t) => inserer(o, ref, t, 1), m),
      o = retirer(n, ref),
      b = analyser(o),
      pris = compter(o);
    if (suite.some((t) => t !== vieux.t && pris[t] > (stock[t] || 0))) continue;
    if (b.pareils.length >= a.pareils.length || b.rouges.length >= a.rouges.length + 1 || b.ferme !== a.ferme)
      continue;
    return adapter(o, stock);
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
    age: id === 'recu' ? trad`reçu` : inv ? trad`inventé` : trad`fait maison`,
    perso: true,
    inv,
    missions: MISSIONS_PERSO,
    ...{ bg, fg, rug, rug2, loco },
    lu: p.lu,
    seq: p.seq.map(([t, s, z, , b]): Etape => (b ? [t, s, z, null, b] : [t, s, z])),
    sides: p.sides,
  });
}
