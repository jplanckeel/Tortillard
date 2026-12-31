// Klaxons et petites musiques, fabriqués par le navigateur : aucun fichier à charger.
// Une musique = suite de [note MIDI, durée en temps]. Airs traditionnels ou tombés dans le domaine public.
const suite = (t) => t.split(' ').map((q) => q.split(':').map(Number));

export const MUSIQUES = {
  tramway: {
    n: 'Frère Jacques',
    t: 0.36,
    m: suite(
      '60:1 62:1 64:1 60:1 60:1 62:1 64:1 60:1 64:1 65:1 67:2 64:1 65:1 67:2 67:.5 69:.5 67:.5 65:.5 64:1 60:1 67:.5 69:.5 67:.5 65:.5 64:1 60:1 60:1 55:1 60:2 60:1 55:1 60:2',
    ),
  },
  navette: {
    n: 'Sur le pont d’Avignon',
    t: 0.34,
    m: suite(
      '60:1 60:1 60:2 62:1 62:1 62:2 64:1 65:1 67:1 60:1 59:1 60:1 62:1 55:1 60:1 60:1 60:2 62:1 62:1 62:2 64:1 65:1 67:1 60:1 62:1 59:1 60:2',
    ),
  },
  rapide: {
    n: 'Vive le vent',
    t: 0.27,
    m: suite(
      '64:1 64:1 64:2 64:1 64:1 64:2 64:1 67:1 60:1.5 62:.5 64:4 65:1 65:1 65:1.5 65:.5 65:1 64:1 64:1 64:.5 64:.5 67:1 67:1 65:1 62:1 60:4',
    ),
  },
  diesel: {
    n: 'J’ai du bon tabac',
    t: 0.32,
    m: suite(
      '60:1 62:1 64:1 60:1 62:2 62:1 64:1 65:2 65:2 64:2 64:2 60:1 62:1 64:1 60:1 62:2 62:1 64:1 65:2 67:2 60:4',
    ),
  },
  camion: {
    n: 'Au clair de la lune',
    t: 0.38,
    m: suite(
      '60:1 60:1 60:1 62:1 64:2 62:2 60:1 64:1 62:1 62:1 60:4 60:1 60:1 60:1 62:1 64:2 62:2 60:1 64:1 62:1 62:1 60:4',
    ),
  },
  vapeur: {
    n: 'Ah ! vous dirai-je, maman',
    t: 0.38,
    m: suite('60:1 60:1 67:1 67:1 69:1 69:1 67:2 65:1 65:1 64:1 64:1 62:1 62:1 60:2'),
  },
};
// Klaxon = suite de coups [départ, durée, fréquences, timbre, volume].
export const KLAXONS = {
  vapeur: {
    n: 'Tchou tchou !',
    c: [
      [0, 0.22, [523, 659, 784], 'triangle', 0.09],
      [0.32, 0.55, [523, 659, 784], 'triangle', 0.09],
    ],
  },
  tramway: {
    n: 'Ding ding !',
    c: [
      [0, 0.5, [1568, 3136, 4390], 'cloche', 0.1],
      [0.26, 0.9, [1568, 3136, 4390], 'cloche', 0.1],
    ],
  },
  navette: {
    n: 'Tut tut !',
    c: [
      [0, 0.16, [587, 740], 'triangle', 0.12],
      [0.24, 0.3, [587, 740], 'triangle', 0.12],
    ],
  },
  rapide: {
    n: 'Tou tou !',
    c: [
      [0, 0.38, [660, 662], 'sawtooth', 0.045],
      [0.4, 0.6, [554, 556], 'sawtooth', 0.045],
    ],
  },
  diesel: {
    n: 'Pouuut !',
    c: [[0, 0.95, [185, 233, 311, 370], 'sawtooth', 0.045]],
  },
  camion: {
    n: 'Pouet pouet !',
    c: [
      [0, 0.15, [392, 494], 'square', 0.04],
      [0.22, 0.32, [392, 494], 'square', 0.04],
    ],
  },
};
export const hertz = (m) => 440 * 2 ** ((m - 69) / 12);
export const duree = (q) => q.m.reduce((a, [, d]) => a + d, 0) * q.t;

let ctx, enCours;
function contexte() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function note(sortie, t, l, f, timbre, vol) {
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    cloche = timbre === 'cloche';
  o.type = cloche ? 'sine' : timbre;
  o.frequency.setValueAtTime(cloche ? f : f * 0.97, t);
  o.frequency.linearRampToValueAtTime(f, t + 0.06);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + (cloche ? 0.005 : 0.03));
  if (cloche) g.gain.exponentialRampToValueAtTime(0.0001, t + l);
  else {
    g.gain.setValueAtTime(vol, t + Math.max(0.04, l - 0.08));
    g.gain.linearRampToValueAtTime(0.0001, t + l);
  }
  o.connect(g).connect(sortie);
  o.start(t);
  o.stop(t + l + 0.02);
}
export function klaxonner(f) {
  try {
    const A = contexte(),
      t = A.currentTime + 0.01;
    (KLAXONS[f] || KLAXONS.vapeur).c.forEach(([a, l, fs, timbre, vol]) =>
      fs.forEach((q, i) =>
        note(A.destination, t + a, l, q, timbre, timbre === 'cloche' ? vol / (i + 1) : vol),
      ),
    );
  } catch {
    /* son indisponible */
  }
}
export function arreterMusique() {
  if (!enCours) return;
  clearTimeout(enCours.fin);
  try {
    enCours.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    const g = enCours.g;
    setTimeout(() => g.disconnect(), 250);
  } catch {
    /* déjà arrêtée */
  }
  enCours = null;
}
// Joue l'air une fois. Renvoie false si l'appareil ne peut pas jouer de son.
export function jouer(f, fini) {
  arreterMusique();
  try {
    const A = contexte(),
      q = MUSIQUES[f] || MUSIQUES.vapeur,
      g = A.createGain();
    g.connect(A.destination);
    let t = A.currentTime + 0.05;
    q.m.forEach(([n, d]) => {
      const l = d * q.t;
      note(g, t, l * 0.94, hertz(n + 12), 'triangle', 0.12);
      note(g, t, l * 0.6, hertz(n + 24), 'sine', 0.03);
      t += l;
    });
    enCours = {
      g,
      fin: setTimeout(
        () => {
          enCours = null;
          fini();
        },
        duree(q) * 1000 + 150,
      ),
    };
    return true;
  } catch {
    return false;
  }
}
