import { ACC, INK, MISSIONS, NAMES, RAD } from '../shared/data.ts';
import { boxOf, coins, icon, outline, toD } from '../shared/geometry.ts';
import type { ReactNode } from 'react';
import type { Circuit, Code, Ligne, Point, RailPose, Train } from '../shared/types.ts';
import { cases, couleur, pasAPas, type Pas } from './pas.ts';
import { Portrait } from './Trains.tsx';
import { trad } from '../shared/langue.ts';

// Fiches imprimées. Tout ce qui s'adresse à l'enfant est une image ; le texte est réservé aux parents.
const VOIE = 'M22 27H60A11.5 11.5 0 0 1 60 50H40A11.5 11.5 0 0 0 40 73H70',
  DEBOUT = ['GA', 'N', 'VI', 'PL'],
  FORME = 0.72;
const cap = (l: Ligne) => Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]) / RAD;
const quai = (p: RailPose) => {
  const l = p.lines[0],
    [a, b] = [l[0], l.at(-1)!],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d],
    q = (e: Point, k: number) => [e[0] + n[0] * k, e[1] + n[1] * k];
  return [q(a, 24), q(a, 124), q(b, 124), q(b, 24)];
};
const milieu = (l: Ligne) => [0, 1].map((i) => l.reduce((a, q) => a + q[i], 0) / l.length);
const cadre = ([x, y]: Point, w: number, h: number) => [
  [x - w, y - h],
  [x + w, y + h],
];
const clair = (t: Code) => couleur(t) + '59';

// Largeur montrée dans chaque case : la plus longue pièce du circuit la remplit, les ponts à part.
const echelle = (c: Circuit) =>
  Math.max(
    150,
    ...Object.keys(c.need)
      .filter((t) => !DEBOUT.includes(t) && !ACC.includes(t))
      .map((t) => +icon(t).vb.split(' ')[2] - 30),
  );
// Une pièce en bois, à la même échelle que les autres. Avec `p`, elle est tournée comme sur le plan.
function Piece({ t, p, ech = 246 }: { t: Code; p?: RailPose; ech?: number }) {
  const plat = !DEBOUT.includes(t) && !ACC.includes(t),
    i = icon(t, p ? p.s : 1),
    tourne = plat && p;
  const [x, y, w, h] = (tourne ? boxOf(tourne.lines, 26) : i.vb).split(' ').map(Number);
  let pose = '';
  if (tourne) {
    const l = tourne.lines[0];
    pose = `translate(${l[0][0]} ${-l[0][1]}) rotate(${-cap(l)})`;
  }
  // Une rampe se voit de côté : le haut est du même côté que sur le plan.
  if (p && t === 'N') {
    const [a, b] = [p.lines[0][0], p.lines[0].at(-1)!];
    if (b[2] > a[2] !== b[0] >= a[0] - 1) pose = `translate(${2 * x + w} 0) scale(-1 1)`;
  }
  const L = Math.max(ech, w, h / FORME),
    H = L * FORME;
  return (
    <svg
      className="piece"
      viewBox={[x + w / 2 - L / 2, y + h / 2 - H / 2, L, H].map((q) => q.toFixed(1)).join(' ')}
      aria-hidden="true"
    >
      <g transform={pose || undefined}>
        <path d={i.d} fill="none" stroke={INK} strokeWidth="47" />
        <path d={i.d} fill="none" stroke={i.wo} strokeWidth="39" />
        <path d={i.d} fill="none" stroke={i.gr || '#B0763B'} strokeWidth="29" />
        <path d={i.d} fill="none" stroke={i.wo} strokeWidth="20" />
        {t === 'GA' ? (
          <>
            <path d="M0 -24V-160H215V-24Z" fill={couleur(t)} stroke={INK} strokeWidth="5" />
            <Maison x={107} y={92} gros={1.5} />
          </>
        ) : (
          <>
            <path d={i.pa} fill="#77718A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            <path d={i.pb} fill="#2E9BE6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          </>
        )}
      </g>
    </svg>
  );
}
const Maison = ({ x, y, gros = 1 }: { x: number; y: number; gros?: number }) => (
  <g
    transform={`translate(${x.toFixed(1)} ${(-y).toFixed(1)}) scale(${gros})`}
    stroke={INK}
    strokeWidth="5"
    strokeLinejoin="round"
  >
    <path d="M-34 38V-6H34V38Z" fill="#fff" />
    <path d="M-44 -4L0 -40L44 -4Z" fill="#FF4A2B" />
    <path d="M-10 38V12H10V38Z" fill="#FFD02E" />
  </g>
);
// Flèches blanches qui montent vers le haut de la rampe.
const Montee = ({ p }: { p: RailPose }) => {
  const l = p.lines[0],
    fin = l.at(-1)!,
    [a, b] = fin[2] > l[0][2] ? [l[0], fin] : [fin, l[0]],
    r = -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
  return [0.25, 0.5, 0.75].map((k) => (
    <path
      key={k}
      d="M-7 -12L7 0L-7 12"
      fill="none"
      stroke="#fff"
      strokeWidth="7"
      transform={`translate(${a[0] + (b[0] - a[0]) * k} ${-(a[1] + (b[1] - a[1]) * k)}) rotate(${r})`}
    />
  ));
};
// Le circuit vu de dessus. `pas` : montre seulement les rails déjà posés, les nouveaux en couleur.
function Dessin({
  c,
  pas,
  n = 0,
  fete,
  train,
}: {
  c: Circuit;
  pas?: Pas[];
  n?: number;
  fete?: boolean;
  train?: Train;
}) {
  const neufs = pas && pas[n],
    poses = pas && new Set(pas.slice(0, n).flatMap((e) => e.rails)),
    accs = c.acc.filter((_, k) => !pas || pas.slice(0, n + 1).some((e) => e.acc === k)),
    vus = c.pieces
      .map((p, i) => ({ p, i, neuf: !neufs || neufs.rails.includes(i) }))
      .filter((q) => q.neuf || poses?.has(q.i))
      .sort((a, b) => +a.p.hi - +b.p.hi || +a.neuf - +b.neuf),
    piles = c.piles.filter((_, k) => !pas || pas.slice(0, n + 1).some((e) => e.piles.includes(k))),
    fond = [
      ...c.pieces.flatMap((p) => p.lines.map(outline)),
      ...c.pieces.filter((p) => p.t === 'GA').map(quai),
      // Les dessins posés sont droits, et dépassent parfois de la place réelle de l'accessoire.
      ...c.acc.map((a) => cadre(milieu(coins(a)), 82, 54)),
      ...(fete ? (c.trees || []).map((q) => cadre(q, 30, 38)) : []),
    ],
    // Le train est posé sur le rail droit le plus bas du dessin.
    quaiTrain =
      fete &&
      c.pieces
        .filter((p) => !p.hi && Math.abs(p.lines[0][0][1] - p.lines[0].at(-1)![1]) < 25)
        .map((p) => milieu(p.lines[0]))
        .sort((a, b) => a[1] - b[1])[0];
  let vb = boxOf(fond, 14);
  if (quaiTrain) {
    // Le train peut dépasser du circuit : le cadre s'agrandit pour le montrer en entier.
    const m = quaiTrain;
    vb = boxOf(
      [
        ...fond,
        [
          [m[0] - 175, m[1] - 24],
          [m[0] + 175, m[1] + 100],
        ],
      ],
      14,
    );
  }
  return (
    <svg className="dessin" viewBox={vb} role="img" aria-label={c.flat} strokeLinejoin="round">
      {fete &&
        (c.trees || []).map(([x, y], k) => (
          <g key={k} stroke={INK} strokeWidth="4" transform={`translate(${x} ${-y})`}>
            <path d="M-6 34V8H6V34Z" fill="#B57A3D" />
            <circle cy="-8" r="25" fill="#4CCB83" />
          </g>
        ))}
      {/* L'ombre du circuit fini : l'enfant voit où il va. */}
      {pas && c.pieces.map((p, i) => <path key={i} d={toD(p.out)} fill="#EFEBF2" />)}
      {piles.map(([x, y, a], k) => (
        <rect
          key={k}
          x="-10"
          y="-36"
          width="20"
          height="72"
          rx="4"
          fill="#77718A"
          stroke={INK}
          strokeWidth="4"
          transform={`translate(${x} ${-y}) rotate(${-a / RAD})`}
        />
      ))}
      {vus.map(({ p, i, neuf }) => {
        const im = icon(p.t, p.s),
          o = p.lines[0][0];
        return (
          <g key={i}>
            {p.t === 'GA' && (
              <path
                d={toD([quai(p)]) + 'Z'}
                fill={neuf ? couleur('GA') : '#EEE6DA'}
                stroke={INK}
                strokeWidth={neuf ? 6 : 3}
              />
            )}
            {p.hi && <path d={toD(p.out)} fill={INK} opacity=".3" transform="translate(7 11)" />}
            <path
              d={toD(p.out) + 'Z'}
              fill="none"
              stroke={neuf ? INK : '#8F7C93'}
              strokeWidth={neuf ? (pas ? 13 : 8) : 5}
            />
            {p.out.map((l, k) => (
              <path key={k} d={toD([l]) + 'Z'} fill={neuf ? couleur(p.t) : '#F3E3CB'} />
            ))}
            <path
              d={toD(p.gr)}
              fill="none"
              stroke={neuf ? '#fff' : '#CDB491'}
              strokeWidth="3"
              opacity={neuf ? 0.75 : 1}
            />
            {p.t === 'N' && neuf && <Montee p={p} />}
            {['PN', 'PN1', 'BU'].includes(p.t) && (
              <path
                d={im.pa}
                fill={neuf ? '#A9A2B5' : '#CFC6D6'}
                stroke={INK}
                strokeWidth="4"
                transform={`translate(${o[0]} ${-o[1]}) rotate(${-cap(p.lines[0])})`}
              />
            )}
          </g>
        );
      })}
      {/* Un trait net entre deux rails, pour les compter. */}
      {vus.map(({ p, i, neuf }) => (
        <path
          key={i}
          d={toD([[p.out[0][0], p.out[0].at(-1)!]])}
          stroke={neuf ? INK : '#8F7C93'}
          strokeWidth={neuf ? 7 : 4}
        />
      ))}
      {vus
        .filter(({ p }) => p.t === 'GA')
        .map(({ p, i }) => {
          const m = milieu(quai(p));
          return <Maison key={i} x={m[0]} y={m[1]} />;
        })}
      {accs.map((a, k) => {
        const m = milieu(coins(a)),
          im = icon(a.t);
        return (
          <g
            key={k}
            stroke={INK}
            strokeWidth="6"
            transform={`translate(${m[0] - 80} ${-m[1] - 52}) scale(.8)`}
          >
            <path d={im.pa} fill="#A79FB6" />
            <path d={im.pb} fill="#2E9BE6" />
          </g>
        );
      })}
      {quaiTrain && train && (
        <svg x={quaiTrain[0] - 170} y={-quaiTrain[1] - 115} width="340" height="130" overflow="visible">
          <Portrait t={train} />
        </svg>
      )}
    </svg>
  );
}
const Case = ({ t, p, n = 0, ech }: { t: Code; p?: RailPose; n?: number; ech?: number }) => (
  <li style={{ background: clair(t), borderColor: couleur(t) }}>
    <Piece t={t} p={p} ech={ech} />
    {n > 1 && <b>{n}</b>}
  </li>
);
const Points = ({ n }: { n: number }) => (
  <span className="points">
    {Array.from({ length: n }, (_, i) => (
      <i key={i} />
    ))}
  </span>
);
const Besoin = ({ c, points }: { c: Circuit; points?: boolean }) => (
  <ul className="besoin">
    {Object.entries(c.need).map(([t, n]) => (
      <li key={t} style={{ background: clair(t), borderColor: couleur(t) }} aria-label={NAMES[t][0]}>
        <Piece t={t} ech={echelle(c)} />
        <b>{n}</b>
        {points && <Points n={n} />}
      </li>
    ))}
  </ul>
);
const Parents = ({ children }: { children: ReactNode }) => (
  <aside>
    <b>{trad`Pour les parents`}</b> {children}
  </aside>
);
export const Logo = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" rx="28" fill="#FF4A2B" />
    <path d={VOIE} fill="none" stroke="#fff" strokeWidth="15" />
    <circle cx="79" cy="73" r="7" fill="#fff" />
    <path d={VOIE} fill="none" stroke="#FF4A2B" strokeWidth="2.5" />
  </svg>
);
// Le logo et l'adresse, en bas de chaque page.
const Signature = () => (
  <footer>
    <Logo />
    <span>tortillard.app</span>
  </footer>
);
const place = (c: Circuit) =>
  trad`Circuit de ${c.espace.l} × ${c.espace.p} cm, ${c.espace.jeu.join(' × ')} cm avec les joueurs autour.`;
const mission = (c: Circuit, age: number) => (c.missions || MISSIONS[c.id])[age];
const Mission = ({ c, age }: { c: Circuit; age: number }) => {
  const [t, d] = mission(c, age);
  return <>{trad`À lire à voix haute : « ${t}${/[!?]$/.test(t) ? '' : '.'} ${d}\u00a0»`}</>;
};
const Titre = ({ c, train }: { c: Circuit; train?: Train }) => (
  <header style={{ background: c.bg, color: c.fg }}>
    <h1>{c.flat}</h1>
    {train && (
      <div className="wagon">
        <Portrait t={train} />
      </div>
    )}
  </header>
);

interface Fiche {
  c: Circuit;
  age: number;
  train: Train;
}
export const Affiche = ({ c, age, train }: Fiche) => (
  <article className="page">
    <Titre c={c} train={train} />
    <Dessin c={c} />
    <Besoin c={c} points />
    <Parents>
      {trad`Chaque couleur est une forme de rail. Cherchez la même forme en bois, puis posez-la là où le plan a cette couleur. ${place(c)}`}{' '}
      <Mission c={c} age={age} />
    </Parents>
    <Signature />
  </article>
);
export function Livret({ c, age, train }: Fiche) {
  const pas = pasAPas(c),
    ech = echelle(c),
    vues = [...pas, null],
    pieces = Object.entries(c.need).flatMap(([t, n]) => Array.from({ length: n }, () => t)),
    [, , w, h] = c.vb.split(' ').map(Number),
    pages = Array.from({ length: Math.ceil(vues.length / 2) }, (_, i) => vues.slice(i * 2, i * 2 + 2));
  return (
    <>
      <article className="page">
        <Titre c={c} />
        <Dessin c={c} fete train={train} />
        <Parents>{trad`${c.age}, ${c.pieces.length} rails. ${place(c)} Page 2, sortez ensemble les pièces dessinées. Ensuite, à chaque image, l’enfant pose les rails en couleur ; ceux déjà posés sont pâles.`}</Parents>
        <Signature />
      </article>
      <article className="page">
        <ul className="tri" style={{ gridTemplateColumns: `repeat(${cases(pieces.length)}, 1fr)` }}>
          {pieces.map((t, i) => (
            <Case key={i} t={t} ech={ech} />
          ))}
        </ul>
        <Parents>{trad`Une case, une pièce. L’enfant cherche la même et colle une gommette ou fait une croix quand il l’a trouvée.`}</Parents>
        <Signature />
      </article>
      {pages.map((l, k) => (
        <article className={'page duo-pas' + (l.length < 2 ? ' seul' : '')} key={k}>
          {l.map((e, j) =>
            e ? (
              <section key={j} className={'pas-i' + (w > h * 1.25 ? ' large' : '')}>
                <div className="prends">
                  <strong>{k * 2 + j + 1}</strong>
                  <ul>
                    {e.rails.map((i) => (
                      <Case key={i} t={c.pieces[i].t} p={c.pieces[i]} ech={ech} />
                    ))}
                    {e.piles.length > 0 && <Case t="PI" n={e.piles.length} />}
                    {e.acc != null && <Case t={c.acc[e.acc].t} />}
                  </ul>
                </div>
                <Dessin c={c} pas={pas} n={k * 2 + j} />
              </section>
            ) : (
              <section key={j} className="pas-i fini" style={{ background: c.bg + '40' }}>
                <Dessin c={c} fete train={train} />
                <Parents>
                  <Mission c={c} age={age} />
                </Parents>
              </section>
            ),
          )}
          <Signature />
        </article>
      ))}
    </>
  );
}
export const Carte = ({ c, age }: Omit<Fiche, 'train'>) => (
  <article className="carte">
    <Titre c={c} />
    <Dessin c={c} />
    <Besoin c={c} />
    <aside>
      <Mission c={c} age={age} />
    </aside>
    <Signature />
  </article>
);
