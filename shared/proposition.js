// Circuits proposés par Claude : lecture, vérification et mise en scène.
// Ce fichier sert au serveur (qui refuse un circuit faux) et à l'application (qui le dessine).
import { BLUE, INK, NAMES, PINK, RAY, RED, YEL, dim, stockOf } from './data.js';
import { build } from './geometry.js';

export const JEU_MAX = 20;
const ALTITUDE = 72;
const COURBES = ['E', 'E1'];
const AIGUILLAGES = ['L', 'M'];
const POSABLES = Object.keys(NAMES).filter((k) => k !== 'H');

const PALETTES = [
  { bg: YEL, fg: INK, rug: BLUE, rug2: '#1F2ACB', loco: RED },
  { bg: '#8FD3FF', fg: INK, rug: RED, rug2: '#E23A1D', loco: YEL },
  { bg: PINK, fg: INK, rug: '#23A566', rug2: '#1B8D55', loco: BLUE },
  { bg: '#C9B2FF', fg: INK, rug: '#6B3DF0', rug2: '#5930CE', loco: YEL },
  { bg: '#FF7A59', fg: INK, rug: INK, rug2: '#43205A', loco: YEL },
];

// « E:g » : grande courbe à gauche. « N:monte » : rampe montante. « A » : droit moyen.
function lire(etapes, ou, erreurs) {
  let z = 0;
  return etapes.map((texte, i) => {
    const [t, option] = String(texte).split(':');
    const nom = `${ou}, étape ${i + 1} (« ${texte} »)`;
    if (!POSABLES.includes(t)) {
      erreurs.push(`${nom} : pièce inconnue. Pièces possibles : ${POSABLES.join(', ')}.`);
      return ['A', 1, 0];
    }
    if (COURBES.includes(t) || AIGUILLAGES.includes(t)) {
      if (option !== 'g' && option !== 'd')
        erreurs.push(`${nom} : ajoute « :g » (gauche) ou « :d » (droite).`);
      if (z) erreurs.push(`${nom} : seuls des rails droits peuvent être en hauteur, entre deux rampes.`);
      return [t, option === 'd' ? -1 : 1, 0];
    }
    if (t === 'N') {
      if (option !== 'monte' && option !== 'descend')
        erreurs.push(`${nom} : écris « N:monte » ou « N:descend ».`);
      if ((option === 'monte') === z > 0)
        erreurs.push(`${nom} : une rampe monte depuis le sol, puis une autre redescend.`);
      z = option === 'monte' ? ALTITUDE : 0;
    } else if (option) erreurs.push(`${nom} : cette pièce ne prend pas d’option.`);
    return [t, 1, z];
  });
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const bouts = (p) => p.lines.flatMap((l) => [l[0], l[l.length - 1]]);
// Points tous les 15 mm environ, pour comparer les voies entre elles.
const points = (p) =>
  p.lines.flatMap((l) =>
    l.slice(1).flatMap((b, i) => {
      const a = l[i],
        n = Math.max(1, Math.ceil(dist(a, b) / 15));
      return Array.from({ length: n + 1 }, (_, j) => [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * j) / n));
    }),
  );
// Le bâtiment de la gare occupe un rectangle à gauche de son rail.
const surQuai = (p, q) => {
  const [a, b] = p.lines[0],
    L = dist(a, b),
    ux = (b[0] - a[0]) / L,
    uy = (b[1] - a[1]) / L,
    u = (q[0] - a[0]) * ux + (q[1] - a[1]) * uy,
    v = -(q[0] - a[0]) * uy + (q[1] - a[1]) * ux;
  return u > -10 && u < L + 10 && v > 25 && v < 245;
};

export function collisions(c) {
  const pts = c.pieces.map(points),
    out = [];
  c.pieces.forEach((p, i) => {
    c.pieces.forEach((q, j) => {
      if (j === i) return;
      if (p.t === 'GA' && pts[j].some((m) => surQuai(p, m)))
        out.push(`la gare touche la voie (${NAMES[q.t][0]})`);
      if (j < i || bouts(p).some((a) => bouts(q).some((b) => dist(a, b) < 25))) return;
      if (pts[i].some((a) => pts[j].some((b) => dist(a, b) < 38 && Math.abs(a[2] - b[2]) < 60)))
        out.push(`deux voies se touchent (${NAMES[p.t][0]} et ${NAMES[q.t][0]})`);
    });
  });
  return [...new Set(out)];
}

// Quatre arbres, loin des rails et les uns des autres.
function arbres(c) {
  const xs = c.all.map((q) => q[0]),
    ys = c.all.map((q) => q[1]),
    pts = c.pieces.flatMap(points),
    gares = c.pieces.filter((p) => p.t === 'GA'),
    libres = [];
  for (let x = Math.min(...xs) - 110; x <= Math.max(...xs) + 110; x += 40)
    for (let y = Math.min(...ys) - 110; y <= Math.max(...ys) + 110; y += 40) {
      const m = [x, y],
        d = Math.min(...pts.map((q) => dist(q, m)));
      if (d > 85 && d < 200 && !gares.some((p) => surQuai(p, m))) libres.push(m);
    }
  const pris = [];
  while (libres.length && pris.length < 4) {
    const note = (m) => Math.min(400, ...pris.map((q) => dist(q, m))) - dist(m, [c.cx, c.cy]) * 0.2;
    const m = libres.reduce((a, b) => (note(b) > note(a) ? b : a));
    if (pris.length && Math.min(...pris.map((q) => dist(q, m))) < 130) break;
    pris.push(m);
  }
  return pris;
}

const couper = (titre) => {
  const mots = titre.trim().split(/\s+/);
  if (mots.length < 2) return titre.trim();
  let k = 1,
    ecart = Infinity;
  for (let i = 1; i < mots.length; i++) {
    const e = Math.abs(mots.slice(0, i).join(' ').length - mots.slice(i).join(' ').length);
    if (e < ecart) [k, ecart] = [i, e];
  }
  return mots.slice(0, k).join(' ') + '\n' + mots.slice(k).join(' ');
};

// Les cotes LUPILU servent si le bac ne contient que des coffrets LUPILU.
export const estLupilu = (sets = {}) =>
  ['cha', 'gar', 'lup'].some((k) => sets[k]) && !['h8', 'int', 'lil'].some((k) => sets[k]);

export function construire(
  { id = 'essai', titre = 'Essai', age = 3, lupilu, voie, voie_secondaire },
  erreurs = [],
  rang = 0,
) {
  const seq = lire(voie, 'Voie', erreurs),
    side = voie_secondaire?.length ? lire(voie_secondaire, 'Voie secondaire', erreurs) : undefined,
    nb = (t) => seq.filter((q) => q[0] === t).length;
  if (seq.length < 3) erreurs.push('La voie doit compter au moins trois pièces.');
  if (seq.length && seq[seq.length - 1][2] > 0)
    erreurs.push('Le train doit redescendre avant de revenir au départ.');
  if (side?.some((q) => ['L', 'M', 'N', 'GA'].includes(q[0])))
    erreurs.push('La voie secondaire accepte seulement des droits et des courbes.');
  if (side || nb('L') || nb('M')) {
    if (!side || nb('L') !== 1 || nb('M') !== 1)
      erreurs.push('Une voie secondaire demande un seul L, un seul M et le champ voie_secondaire rempli.');
    else if (seq.findIndex((q) => q[0] === 'L') > seq.findIndex((q) => q[0] === 'M'))
      erreurs.push('L (la voie se sépare) doit venir avant M (les voies se rejoignent).');
  }
  if (erreurs.length) return null;
  const c = build({
    id,
    title: couper(titre),
    age: `dès ${age} ans`,
    lu: lupilu ? 1 : 0,
    seq,
    side,
    claude: 1,
    ...PALETTES[rang % PALETTES.length],
  });
  c.trees = arbres(c);
  return c;
}

export function verifier(entree, bac) {
  const erreurs = [],
    c = construire({ ...entree, lupilu: estLupilu(bac.sets) }, erreurs);
  if (!c) return { valide: false, problemes: erreurs };
  const tour = ((Math.round(c.end.h / (Math.PI / 4)) % 8) + 8) % 8,
    x = Math.round(c.end.x),
    y = Math.round(c.end.y);
  if (tour)
    erreurs.push(
      `La boucle ne finit pas dans le bon sens : elle est tournée de ${(tour > 4 ? tour - 8 : tour) * 45}° (positif = trop à gauche). Il faut 8 courbes de plus d’un côté que de l’autre.`,
    );
  if (c.gap > JEU_MAX)
    erreurs.push(
      `La boucle ne se referme pas. La fin arrive ${Math.abs(x)} mm ${x > 0 ? 'devant' : 'derrière'} et ${Math.abs(y)} mm ${y > 0 ? 'à gauche' : 'à droite'} du départ, vu dans le sens de la première pièce.`,
    );
  if (c.gap2 > JEU_MAX)
    erreurs.push(`La voie secondaire manque l’aiguillage d’arrivée de ${Math.round(c.gap2)} mm.`);
  if (!erreurs.length) collisions(c).forEach((t) => erreurs.push(`Collision : ${t}.`));
  const st = stockOf(bac);
  for (const [k, n] of Object.entries(c.need))
    if ((st[k] || 0) < n)
      erreurs.push(
        `Il manque ${n - (st[k] || 0)} × ${k} (${NAMES[k][0]}) : le circuit en demande ${n}, le bac en a ${st[k] || 0}.`,
      );
  return {
    valide: !erreurs.length,
    problemes: erreurs,
    ecart_mm: Math.round(Math.max(c.gap, c.gap2 || 0)),
    rails: c.pieces.length,
    longueur_m: Number(c.metres.toFixed(2)),
    pieces: c.need,
  };
}

export function decrireBac(bac) {
  const st = stockOf(bac),
    lu = estLupilu(bac.sets) ? 1 : 0;
  return Object.keys(NAMES)
    .filter((k) => st[k])
    .map((k) => ({
      code: k,
      nom: NAMES[k][0],
      quantite: st[k],
      ...(RAY[k] ? { rayon_mm: dim(k, { lu }), angle_deg: 45 } : { longueur_mm: dim(k, { lu }) }),
    }));
}
