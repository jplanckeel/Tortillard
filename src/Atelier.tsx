// Atelier : on touche ou on glisse un rail, il se raccroche au bout de la voie.
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DOMAttributes,
  type MouseEvent,
  type RefObject,
} from 'react';
import { TONS, type Teinte } from '../shared/circuits.ts';
import { ACC, NAMES } from '../shared/data.ts';
import { PERCHES, TRAVERSES, coins, icon, milieu, repere, toD } from '../shared/geometry.ts';
import * as at from '../shared/atelier.ts';
import type {
  Accessoire,
  Code,
  Perso,
  Pose,
  Quantites,
  Rail as Piece,
  RailPose,
  Ref,
  XY,
} from '../shared/types.ts';
import Feuille, { Choix, Rail } from './Feuille.tsx';
import { nouvelId } from './memoire.ts';
import { minuscule, pluriel, trad } from '../shared/langue.ts';

// Circuit ouvert dans l'atelier : sans identifiant, c'est une nouvelle construction.
export type Depart = Partial<Perso> & Pick<Perso, 'm'>;
export interface VueAtelier {
  depart: Depart;
  stock: Quantites;
  numero: number;
  large: boolean;
  brouillon: (m: Piece[]) => void;
  garder: (p: Perso) => boolean;
  supprimer: (id: string) => void;
  fermer: () => void;
}

const NOMS_TONS: Record<string, string> = {
  jaune: trad`Jaune`,
  rose: trad`Rose`,
  bleu: trad`Bleu`,
  ciel: trad`Ciel`,
  vert: trad`Vert`,
  mauve: trad`Mauve`,
  corail: trad`Corail`,
};
const TRACES = {
  retour: 'M15 5l-7 7 7 7',
  annuler: 'M9 7H15a5 5 0 0 1 0 10H8M9 7l4-4M9 7l4 4',
  vider: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
};
const Trait = ({ d }: { d: string }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const pl = (n: number, k: Code) => `${n} ${minuscule(NAMES[k][+pluriel(n)])}`;
const couleur = (p: RailPose, rouge?: boolean) =>
  rouge
    ? '#FF4A2B'
    : p.t === 'N'
      ? '#FFE08A'
      : p.hi
        ? '#FFF1DA'
        : p.t === 'P' || p.t === 'GA'
          ? '#C9C2D6'
          : p.t === 'B2' || p.t === 'C2'
            ? '#8FD3FF'
            : '#F0C48C';

// Cadre qui contient tout le circuit, jamais trop serré pour qu'un premier rail ne remplisse pas l'écran.
const cadre = (a: at.Analyse) => {
  const pts = [[0, 0], ...(a.c?.all || []), ...a.bouts.map((b) => [b.x, b.y])],
    x = pts.map((p) => p[0]),
    y = pts.map((p) => -p[1]),
    w = Math.max(720, Math.max(...x) - Math.min(...x) + 190),
    h = Math.max(520, Math.max(...y) - Math.min(...y) + 190);
  return [(Math.min(...x) + Math.max(...x) - w) / 2, (Math.min(...y) + Math.max(...y) - h) / 2, w, h];
};
// Position du doigt sur le plan, en mm, avec le nombre de pixels par mm.
interface Visee {
  x: number;
  y: number;
  k: number;
}
const viser = (svg: SVGSVGElement, e: { clientX: number; clientY: number }): Visee => {
  const m = svg.getScreenCTM()!;
  return { x: (e.clientX - m.e) / m.a, y: -(e.clientY - m.f) / m.d, k: m.a };
};
// Rail le plus proche du doigt : son rang, sa distance en pixels et le côté visé.
interface Proche {
  d: number;
  ref?: Ref | null;
  cote?: number;
}
const railProche = (c: Pose | null, { x, y, k }: Visee): Proche => {
  let best: Proche = { d: Infinity };
  c?.pieces.forEach((p) =>
    p.lines.forEach((l) =>
      l.slice(1).forEach((q, i) => {
        const [ux, uy] = [q[0] - l[i][0], q[1] - l[i][1]];
        for (let t = 0.1; t < 1; t += 0.2) {
          const [vx, vy] = [x - l[i][0] - ux * t, y - l[i][1] - uy * t],
            d = Math.hypot(vx, vy) * k - (p.hi ? 2 : 0);
          if (d < best.d) best = { d, ref: p.ref, cote: ux * vy - uy * vx < 0 ? -1 : 1 };
        }
      }),
    ),
  );
  return best;
};
const dansForme = (l: XY[], { x, y }: Visee) => {
  const s = l.map((a, i) => {
    const b = l[(i + 1) % l.length];
    return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
  });
  return s.every((q) => q >= 0) || s.every((q) => q <= 0);
};
// Bâtiment vu de dessus : sa place au sol, et son dessin toujours à l'endroit.
function Batiment({
  q,
  pris,
  gene,
  choisir,
}: {
  q: Accessoire;
  pris: boolean;
  gene: boolean;
  choisir: (r: Ref) => void;
}) {
  const l = coins(q),
    [x, y] = milieu(l),
    im = icon(q.t),
    cote = Math.max(
      60,
      Math.min(
        Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]),
        Math.hypot(l[2][0] - l[1][0], l[2][1] - l[1][1]),
      ),
    ),
    k = Math.min(1.3, cote / 125);
  return (
    <g
      className="at-r"
      tabIndex={0}
      role="button"
      aria-pressed={pris}
      aria-label={trad`${NAMES[q.t][0]}, près du rail ${q.sur.ref!.map((n) => n + 1).join(trad`, voie `)}`}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        choisir(q.sur.ref!);
      }}
    >
      <path
        className="at-o"
        d={toD([l]) + 'Z'}
        fill={gene ? '#FF9C86' : pris ? '#FFD02E' : '#BFE0FF'}
        fillOpacity={TRAVERSES.includes(q.t) || PERCHES.includes(q.t) ? 0.6 : 1}
        stroke={pris ? '#fff' : '#2A1036'}
        strokeWidth={pris ? 12 : 6}
        strokeLinejoin="round"
      />
      <g
        transform={`translate(${x - 100 * k} ${-y - 60 * k}) scale(${k})`}
        stroke="#2A1036"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        <path d={im.pa} fill="#fff" />
        <path d={im.pb} fill="#2E9BE6" />
      </g>
    </g>
  );
}
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Tapis({
  a,
  sel,
  bat,
  actif,
  tons,
  choisirRail,
  choisirBat,
  choisirBout,
  svg,
}: {
  a: at.Analyse;
  sel: Ref | null;
  bat: boolean;
  actif?: number | null;
  tons: Teinte;
  choisirRail: (r: Ref | null, cote?: number) => void;
  choisirBat: (r: Ref) => void;
  choisirBout: (voie: number | null) => void;
  svg: RefObject<SVGSVGElement | null>;
}) {
  const vue = useRef<number[]>(null),
    but = cadre(a),
    cle = but.map(Math.round).join(' ');
  useEffect(() => {
    const v = cle.split(' ').map(Number);
    let id = 0;
    const pas = () => {
      const u = vue.current || v,
        fini = calme() || u.every((q, i) => Math.abs(q - v[i]) < 1);
      vue.current = fini ? v : u.map((q, i) => q + (v[i] - q) * 0.16);
      svg.current?.setAttribute('viewBox', vue.current.join(' '));
      if (!fini) id = requestAnimationFrame(pas);
    };
    pas();
    return () => cancelAnimationFrame(id);
  }, [cle, svg]);
  // On vise le rail ou le bout le plus proche du doigt : sur un grand circuit, un rail est tout petit.
  const toucher = (e: MouseEvent) => {
    const o = viser(svg.current!, e),
      b = a.bouts
        .map((q): [number, at.Bout] => [Math.hypot(q.x - o.x, q.y - o.y) * o.k, q])
        .sort((p, q) => p[0] - q[0])[0],
      r = railProche(a.c, o),
      // Le dernier posé est au-dessus.
      q = a.c?.acc.findLast((q) => dansForme(coins(q), o)),
      deja = (ref?: Ref | null) => ref?.join() === sel?.join();
    if (b && b[0] < 24 && a.bouts.length > 1) return choisirBout(b[1].voie);
    // Un second appui sur un tunnel choisit le rail qui est dessous.
    if (q && !(bat && deja(q.sur.ref))) return choisirBat(q.sur.ref!);
    if (bat && q && r.ref?.join() !== sel?.join()) return choisirRail(null);
    choisirRail(r.d < 26 && r.ref && (bat || !deja(r.ref)) ? r.ref : null, r.cote);
  };
  const c = a.c,
    ordre = c
      ? c.pieces
          .slice()
          .sort(
            (p, q) =>
              +(p.ref!.join() === sel?.join()) - +(q.ref!.join() === sel?.join()) ||
              +p.hi - +q.hi ||
              +(p.t === 'N') - +(q.t === 'N'),
          )
      : [],
    r = 19;
  return (
    <svg
      ref={svg}
      className="at-t"
      onClick={toucher}
      role="group"
      aria-label={trad`Mon circuit vu de dessus`}
    >
      <defs>
        <pattern id="at-p" width="100" height="100" patternUnits="userSpaceOnUse">
          <circle cx="50" cy="50" r="5" fill="#fff" opacity=".28" />
        </pattern>
      </defs>
      <rect x="-20000" y="-20000" width="40000" height="40000" fill={tons[2]} />
      <rect x="-20000" y="-20000" width="40000" height="40000" fill="url(#at-p)" />
      {ordre.map((p) => {
        const ref = p.ref!,
          id = ref.join(),
          pris = !bat && sel?.join() === id,
          W = p.t === 'GA' && repere(p),
          o = toD(p.out);
        return (
          <g
            key={id + p.t}
            className="at-r"
            tabIndex={0}
            role="button"
            aria-pressed={pris}
            aria-label={trad`${NAMES[p.t][0]}, rail ${ref.map((q) => q + 1).join(trad`, voie `)}`}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              choisirRail(pris ? null : ref);
            }}
          >
            {W && (
              <path
                d={toD([[W(-104, 34), W(104, 34), W(104, 150), W(-104, 150)]]) + 'Z'}
                fill="#8FD3FF"
                stroke="#2A1036"
                strokeWidth="5"
              />
            )}
            <path
              d={o}
              transform={`translate(0 ${p.hi ? 16 : 7})`}
              fill="#2A1036"
              opacity={p.hi ? 0.45 : 0.55}
            />
            <path
              className="at-o"
              d={o}
              fill={couleur(p)}
              stroke={pris ? '#fff' : '#2A1036'}
              strokeWidth={pris ? 16 : 7}
              strokeLinejoin="round"
            />
            <path d={o} fill={pris ? '#FFD02E' : couleur(p, a.rouges.includes(id))} />
            <path d={toD(p.gr)} fill="none" stroke="#7A4A1E" opacity=".6" strokeWidth="4" />
            {p.out.map((q, i) => (
              <path key={i} d={toD([[q[0], q.at(-1)!]])} stroke="#2A1036" strokeWidth="4" />
            ))}
          </g>
        );
      })}
      {c?.acc.map((q) => {
        const id = q.sur.ref!.join();
        return (
          <Batiment
            key={'a' + id}
            q={q}
            pris={bat && sel?.join() === id}
            gene={a.gene.includes(id)}
            choisir={choisirBat}
          />
        );
      })}
      {c && a.bon && !calme() && <Petittrain c={c} tons={tons} />}
      {!a.ferme && c && (
        <g>
          <circle r={r} fill="#4CCB83" stroke="#2A1036" strokeWidth="6" />
          <path d="M-6 -9L9 0L-6 9Z" fill="#2A1036" />
        </g>
      )}
      {a.bouts.map((b) => (
        <g
          key={'b' + b.voie}
          transform={`translate(${b.x} ${-b.y})`}
          className={b.voie === actif ? 'at-b' : ''}
        >
          <circle
            r={b.voie === actif ? 27 : r}
            fill={b.voie === actif ? '#FFD02E' : '#fff'}
            stroke="#2A1036"
            strokeWidth="6"
          />
          <path d="M-11 0H11M0 -11V11" stroke="#2A1036" strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
function Petittrain({ c, tons }: { c: Pose; tons: Teinte }) {
  const d = toD([c.path]),
    dur = c.len / 420;
  return ['#FFD02E', '#8FD3FF', tons[4]].map((f, i) => (
    <g key={i + d}>
      <rect x="-36" y="-17" width="72" height="34" rx="10" fill={f} stroke="#2A1036" strokeWidth="6" />
      {i === 2 && <circle cx="16" r="7" fill="#2A1036" />}
      <animateMotion
        path={d}
        dur={dur + 's'}
        begin={`${-20 * dur - i * 0.2}s`}
        repeatCount="indefinite"
        rotate="auto"
      />
    </g>
  ));
}

function Enregistrer({
  nom,
  ton,
  garder,
  supprimer,
  fermer,
  deja,
}: {
  nom: string;
  ton: string;
  garder: (nom: string, ton: string) => void;
  supprimer: () => void;
  fermer: () => void;
  deja: boolean;
}) {
  const [n, setN] = useState(nom),
    [t, setT] = useState(ton),
    [sur, setSur] = useState(false);
  return (
    <Feuille
      titre={deja ? trad`Mon circuit` : trad`Ton circuit est prêt !`}
      fermer={fermer}
      pied={<button className="gros" onClick={() => garder(n.trim() || nom, t)}>{trad`Enregistrer`}</button>}
    >
      <label className="champ">
        {trad`Comment s’appelle-t-il ?`}
        <input value={n} maxLength={26} onChange={(e) => setN(e.target.value)} />
      </label>
      <Choix titre={trad`Sa couleur`} options={Object.entries(NOMS_TONS)} v={t} set={setT} />
      {deja && (
        <button className="leger rouge" onClick={() => (sur ? supprimer() : setSur(true))}>
          {sur ? trad`Oui, supprimer pour toujours` : trad`Supprimer ce circuit`}
        </button>
      )}
    </Feuille>
  );
}

export default function Atelier({
  v: { depart, stock, numero, large, brouillon, garder, supprimer, fermer },
}: {
  v: VueAtelier;
}) {
  const [m, setM] = useState(depart.m),
    [passe, setPasse] = useState<Piece[][]>([]),
    [actif, setActif] = useState<number | null>(null),
    [choix, setChoix] = useState<[Ref, boolean] | null>(null), // [rang du rail, vrai si c'est son bâtiment qui est choisi]
    [onglet, setOnglet] = useState('rails'),
    [cote, setCote] = useState(1),
    [tout, setTout] = useState(false),
    [mot, setMot] = useState<string | null>(null),
    [fin, setFin] = useState(false),
    [cherche, setCherche] = useState(false),
    [tire, setTire] = useState<{ t: Code; x: number; y: number } | null>(null),
    svg = useRef<SVGSVGElement>(null),
    geste = useRef<{ t: Code; x: number; y: number; tire?: boolean }>(null),
    minuteur = useRef<ReturnType<typeof setTimeout>>(undefined),
    a = useMemo(() => at.analyser(m), [m]),
    ton = depart.ton || Object.keys(NOMS_TONS)[numero % 7],
    tons = TONS[ton],
    pris = at.compter(m),
    bout = a.bouts.find((b) => b.voie === actif) || a.bouts[0],
    voie = bout ? bout.voie : null,
    sel = choix && choix[0],
    piece = sel && at.lire(m, sel),
    // Bâtiment choisi, s'il y en a un.
    appui = (choix && choix[1] && piece?.a) || null,
    bat = !!appui,
    pose = appui && a.c?.acc.find((q) => q.sur.ref!.join() === sel?.join()),
    // Le circuit se monte aussi sans ses bâtiments : ils ne manquent jamais.
    manque = Object.entries(pris).filter(([k, n]) => !ACC.includes(k) && n > (stock[k] || 0)),
    setSel = (r: Ref | null, b = false) => setChoix(r && [r, b]);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  const dire = (t: string) => {
    clearTimeout(minuteur.current);
    setMot(t);
    minuteur.current = setTimeout(() => setMot(null), 4200);
  };
  const changer = (n: Piece[]) => {
    setPasse([...passe.slice(-60), m]);
    setM(n);
    setMot(null);
    // Un circuit déjà enregistré ne remplace pas la construction en cours.
    if (!depart.id) brouillon(n);
  };
  const poser = (t: Code, cible = voie) => {
    if (sel && piece && !bat) {
      const non = at.refus(t, { fin: { z: 0 } }, sel.length > 1 ? sel[0] : null);
      if (non && !(t === 'VI' && sel.length < 2)) return dire(non);
      changer(at.inserer(m, sel, t, cote));
      setSel([...sel.slice(0, -1), sel.at(-1)! + 1]);
      if (sel.length < 2) setActif(null);
      return;
    }
    if (!bout) return dire(trad`La boucle est fermée. Touche un rail pour en glisser un autre juste après.`);
    const non = at.refus(t, a, cible);
    if (non) return dire(non);
    changer(at.ajouter(m, cible, t, cote));
    setActif(cible);
  };
  // Pose un bâtiment contre le rail choisi, sinon là où il tient. `sur` : rail et côté visés avec le doigt.
  const batir = (t: Code, sur?: Proche) => {
    if (!m.length) return dire(trad`Pose d’abord un rail. Le bâtiment viendra contre lui.`);
    const depuis = sur?.ref || (!bat && piece ? sel : null),
      // Un rail déjà pris garde son bâtiment : le nouveau va juste à côté.
      n = at.placer(m, t, { depuis, seul: !!depuis && !at.lire(m, depuis)!.a, s: sur?.cote });
    if (!n)
      return dire(
        PERCHES.includes(t)
          ? trad`${NAMES[t][0]} : il se pose sur ${t === 'PC' ? trad`une courbe` : trad`un droit`} en hauteur, entre deux rampes.`
          : depuis
            ? trad`${NAMES[t][0]} : pas assez de place ici. Essaie un autre rail droit, au sol.`
            : trad`${NAMES[t][0]} : pas assez de place. Ajoute un grand droit ou agrandis la boucle.`,
      );
    changer(n.m);
    setSel(n.ref, true);
  };
  // Un bâtiment est choisi et on touche un autre rail : il déménage.
  const deplacer = (ref: Ref, cote?: number) => {
    if (!sel || !appui) return;
    const vide = at.batir(m, sel);
    if (at.lire(m, ref)!.a && ref.join() !== sel.join()) return setSel(ref);
    const n = at.placer(vide, appui[0], { depuis: ref, seul: true, s: cote });
    if (!n) return dire(trad`${NAMES[appui[0]][0]} : pas de place ici. Touche un autre rail.`);
    changer(n.m);
    setSel(n.ref, true);
  };
  const annuler = () => {
    if (!passe.length) return;
    const n = passe.at(-1)!;
    setPasse(passe.slice(0, -1));
    setM(n);
    setSel(null);
    setMot(null);
    if (!depart.id) brouillon(n);
  };
  const finir = () => {
    setCherche(true);
    setSel(null);
    // Laisse le bouton changer de texte avant la recherche, qui occupe l'appareil un instant.
    setTimeout(() => {
      const n = at.terminer(m, voie, stock);
      setCherche(false);
      if (n) return changer(n);
      dire(
        voie == null
          ? trad`Je n’y arrive pas avec les rails qui restent. Retire un rail ou rapproche-toi du départ.`
          : trad`Je n’arrive pas à relier cette voie à un autre aiguillage avec les rails qui restent.`,
      );
    }, 60);
  };
  const adapter = () => {
    // Avec « Tous les rails », on essaie sans compter ceux du bac.
    const n = at.adapter(m, tout ? { A1: 99, A2: 99, B2: 99, C2: 99 } : stock),
      k = a.pareils[0].faut;
    if (n) return changer(n);
    dire(
      tout || (stock[k] || 0) > (pris[k] || 0)
        ? trad`Il n’y a pas de place pour l’${minuscule(NAMES[k][0])}. Ajoute un mini droit, puis réessaie.`
        : trad`Il te manque un ${minuscule(NAMES[k][0])}. Choisis « Tous les rails » pour essayer quand même.`,
    );
  };
  // Glisser un rail vers le tapis : il va au bout de voie le plus proche du doigt.
  const saisir = (t: Code): DOMAttributes<HTMLButtonElement> => ({
    onPointerDown: (e) => {
      geste.current = { t, x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e) => {
      const g = geste.current;
      if (!g || g.t !== t) return;
      if (!g.tire && (large ? Math.abs(e.clientX - g.x) : g.y - e.clientY) > 14) {
        g.tire = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if (g.tire) setTire({ t, x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e) => {
      const g = geste.current;
      if (!g?.tire) return;
      setTire(null);
      const b = svg.current!.getBoundingClientRect(),
        k = svg.current!.getScreenCTM()!;
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return;
      if (at.BATIMENTS.includes(t)) {
        const r = railProche(a.c, viser(svg.current!, e));
        return batir(t, r.ref ? r : undefined);
      }
      const l = a.bouts
        .map((q): [number, number | null] => [
          Math.hypot(q.x * k.a + k.e - e.clientX, -q.y * k.d + k.f - e.clientY),
          q.voie,
        ])
        .sort((p, q) => p[0] - q[0])[0];
      poser(t, l ? l[1] : voie);
    },
    onPointerCancel: () => {
      geste.current = null;
      setTire(null);
    },
    onClick: () => {
      const g = geste.current;
      geste.current = null;
      if (!g?.tire) at.BATIMENTS.includes(t) ? batir(t) : poser(t);
    },
  });
  const dispo = (t: Code) => stock[t] > 0 || pris[t],
    batis = onglet === 'batiments',
    // Tous les bâtiments sont proposés, ceux du bac d'abord. Le pont levant est un rail, mais on le cherche ici.
    liste = batis
      ? ['PL', ...at.BATIMENTS].sort((p, q) => +(stock[q] > 0) - +(stock[p] > 0))
      : at.POSABLES.filter((t) => tout || dispo(t)),
    dernier = a.fin,
    cm = Math.max(1, Math.round(a.gap / 10)),
    etat = mot
      ? [mot, '#FFD02E']
      : !m.length
        ? [trad`Touche un rail pour commencer`, '#fff']
        : a.rouges.length
          ? [
              a.fautes.length
                ? trad`Un rail rouge n’est pas à la bonne hauteur`
                : a.pareils.length
                  ? a.pareils[0].mal
                    ? trad`L’adaptateur rouge ne s’emboîte pas ici : change-le ou retire-le`
                    : trad`Deux ${a.pareils[0].faut === 'C2' ? trad`tenons` : trad`trous`} se touchent : il faut un ${minuscule(NAMES[a.pareils[0].faut][0])}`
                  : trad`Les rails rouges se touchent : change ou retire l’un d’eux`,
              '#FF9C86',
            ]
          : a.gene.length
            ? [trad`Le bâtiment rouge gêne : touche-le, puis touche un autre rail`, '#FF9C86']
            : a.ferme
              ? [
                  manque.length
                    ? trad`Boucle fermée ! Il te manque ${manque.map(([k, n]) => pl(n - (stock[k] || 0), k)).join(', ')}`
                    : trad`La boucle est fermée !`,
                  '#4CCB83',
                ]
              : dernier.z
                ? [trad`En hauteur : ajoute une rampe pour redescendre`, '#fff']
                : a.c?.seq.at(-1)![0] === 'xt'
                  ? [trad`Croisé ! Continue de l’autre côté de la double courbe`, '#fff']
                  : a.gap < 40
                    ? [trad`Presque ! Tourne encore pour arriver dans le bon sens`, '#fff']
                    : [trad`Le départ est à ${cm} cm`, '#fff'];
  return (
    <section
      className="at"
      aria-label={trad`Construire mon circuit`}
      data-ecran="atelier"
      data-titre
      tabIndex={-1}
      style={{ background: tons[2] }}
    >
      <div className="at-g">
        <Tapis
          {...{ a, sel, bat, tons, svg }}
          actif={sel && !bat ? undefined : voie}
          choisirBat={(r) => {
            setSel(r, true);
            setMot(null);
          }}
          choisirRail={(r, cote) => {
            if (bat && r && r.join() !== sel?.join()) return deplacer(r, cote);
            setSel(r);
            setMot(null);
          }}
          choisirBout={(b) => {
            setSel(null);
            setActif(b);
          }}
        />
        <div className="at-h">
          <button className="rond" onClick={fermer} aria-label={trad`Quitter l’atelier`}>
            <Trait d={TRACES.retour} />
          </button>
          <span>
            {a.c
              ? trad`${a.c.pieces.length} ${pluriel(a.c.pieces.length) ? trad`rails` : trad`rail`}, ${a.c.espace.l} × ${a.c.espace.p} cm`
              : trad`Mon circuit`}
          </span>
          <button className="rond" onClick={annuler} disabled={!passe.length} aria-label={trad`Annuler`}>
            <Trait d={TRACES.annuler} />
          </button>
          <button
            className="rond"
            disabled={!m.length}
            aria-label={trad`Tout retirer`}
            onClick={() => {
              changer([]);
              setSel(null);
              setActif(null);
              dire(trad`Tapis vide. La flèche en haut fait revenir tes rails.`);
            }}
          >
            <Trait d={TRACES.vider} />
          </button>
        </div>
        <p className="at-e" role="status" style={{ background: etat[1] }}>
          {etat[0]}
        </p>
      </div>
      <div className="at-p">
        <div className="at-a">
          <div className="at-s" role="group" aria-label={trad`Que veux-tu poser ?`}>
            {[
              ['rails', trad`Rails`],
              ['batiments', trad`Bâtiments`],
            ].map(([k, n]) => (
              <button key={k} aria-pressed={onglet === k} onClick={() => setOnglet(k)}>
                {n}
              </button>
            ))}
          </div>
          {!batis && (
            <button className="leger" aria-pressed={tout} onClick={() => setTout(!tout)}>
              {tout ? trad`Mon bac` : trad`Tous les rails`}
            </button>
          )}
        </div>
        {appui && sel ? (
          <div className="at-a">
            <strong>{NAMES[appui[0]][0]}</strong>
            {!TRAVERSES.includes(appui[0]) && !PERCHES.includes(appui[0]) && !pose?.bout && (
              <button
                className="leger"
                onClick={() => changer(at.batir(m, sel, [appui[0], -appui[1]]))}
                aria-label={trad`Changer de côté`}
              >{trad`Autre côté`}</button>
            )}
            <button
              className="leger rouge"
              onClick={() => {
                changer(at.batir(m, sel));
                setSel(null);
              }}
            >{trad`Retirer`}</button>
            <button className="leger" onClick={() => setSel(null)}>{trad`OK`}</button>
          </div>
        ) : piece ? (
          <div className="at-a">
            <strong>{NAMES[piece.t][0]}</strong>
            {at.orientable(piece.t) && (
              <button
                className="leger"
                onClick={() => changer(at.tourner(m, sel!))}
              >{trad`Retourner`}</button>
            )}
            <button
              className="leger rouge"
              onClick={() => {
                changer(at.retirer(m, sel!));
                setSel(null);
                setActif(null);
              }}
            >{trad`Retirer`}</button>
            <button className="leger" onClick={() => setSel(null)}>{trad`OK`}</button>
          </div>
        ) : batis ? (
          <div className="at-a at-i">
            <span>{trad`Touche un bâtiment : il se pose là où il tient.`}</span>
          </div>
        ) : (
          <div className="at-a">
            <div className="at-s" role="group" aria-label={trad`Sens des courbes et des aiguillages`}>
              {(
                [
                  [1, trad`À gauche`],
                  [-1, trad`À droite`],
                ] as [number, string][]
              ).map(([k, n]) => (
                <button key={k} aria-pressed={cote === k} onClick={() => setCote(k)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="at-l sc" key={onglet}>
          {liste.map((t) => {
            const n = (stock[t] || 0) - (pris[t] || 0),
              option = ACC.includes(t);
            return (
              <button key={t} className={'at-c' + (n > 0 || option ? '' : ' vide')} {...saisir(t)}>
                <Rail k={t} icone={icon(t, at.orientable(t) ? cote : 1)} l={74} h={46} />
                <span>{NAMES[t][0]}</span>
                <b>
                  {n > 0
                    ? `× ${n}`
                    : option
                      ? stock[t]
                        ? trad`Déjà posé`
                        : trad`En option`
                      : n
                        ? trad`${-n} en trop`
                        : trad`Plus de rail`}
                </b>
              </button>
            );
          })}
          {!liste.length && (
            <p>{trad`Ton bac est vide. Touche « Tous les rails » pour essayer quand même.`}</p>
          )}
        </div>
        <div className="at-f">
          {a.pareils.length > 0 ? (
            <button className="gros" onClick={adapter}>{trad`Mettre l’adaptateur pour moi`}</button>
          ) : (
            (!a.bon || voie != null) && (
              <button
                className={a.bon ? 'leger' : 'gros'}
                disabled={!m.length || !bout || cherche}
                onClick={finir}
              >
                {cherche
                  ? trad`Je cherche…`
                  : a.bon
                    ? trad`Relier la voie`
                    : voie == null
                      ? trad`Fermer la boucle pour moi`
                      : trad`Relier cette voie pour moi`}
              </button>
            )
          )}
          {a.bon && (
            <button className="gros" onClick={() => setFin(true)}>
              {voie == null ? trad`Enregistrer mon circuit` : trad`Enregistrer`}
            </button>
          )}
        </div>
      </div>
      {tire && (
        <div className="at-d" style={{ left: tire.x, top: tire.y }}>
          <Rail k={tire.t} icone={icon(tire.t, at.orientable(tire.t) ? cote : 1)} l={110} h={70} />
        </div>
      )}
      {fin && (
        <Enregistrer
          nom={depart.nom || trad`Mon circuit ${numero + 1}`}
          ton={ton}
          deja={!!depart.id}
          fermer={() => setFin(false)}
          supprimer={() => supprimer(depart.id!)}
          garder={(nom, t) => {
            const p = { id: depart.id || 'm' + nouvelId(), nom, ton: t, m };
            if (!garder(p)) {
              setFin(false);
              dire(trad`Cet appareil refuse d’enregistrer : sa mémoire est pleine ou bloquée.`);
            }
          }}
        />
      )}
    </section>
  );
}
