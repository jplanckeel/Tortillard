import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AGES, NAMES, RAY, TRAINS } from '../shared/data.ts';
import { arrivee, coins, depart, icon, toD } from '../shared/geometry.ts';
import type { Circuit, EtapeMontage, Ligne, Point, Pose, RailPose } from '../shared/types.ts';
import type { Vue } from './App.tsx';
import Feuille, { Choix, Rail } from './Feuille.tsx';
import { Affiche, Carte, Livret } from './Fiches.tsx';
import { pagesLivret } from './pas.ts';
import { minuscule, pluriel, trad } from '../shared/langue.ts';

type Format = 'livret' | 'affiche' | 'carte';
// Impression ouverte : `depart` est le circuit coché d'avance, s'il y en a un.
export interface VueImpression {
  circuits: Circuit[];
  depart: string | null;
  possibles: string[];
  fermer: () => void;
}
const AIDES: Record<Format, string> = {
  livret: trad`À suivre avec un enfant qui ne sait pas lire : les pièces à trouver, puis deux ou trois rails par image.`,
  affiche: trad`Le plan en couleurs et les pièces, en grand, sur une seule page.`,
  carte: trad`Quatre cartes à découper : le plan en couleurs, les pièces et une mission.`,
};
const milieu = (l: Ligne) => {
  if (l.length > 2) return l[Math.floor(l.length / 2)];
  return [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2];
};
export function Plan({ c, numeros }: { c: Pose; numeros?: boolean }) {
  const [, , w, h] = c.vb.split(' ').map(Number),
    r = Math.min(20, Math.max(w, h) * 0.021),
    ordre = c.pieces.map((p, i): [RailPose, number] => [p, i]).sort((a, b) => +a[0].hi - +b[0].hi),
    gare = (p: RailPose) => {
      const [a, b] = [p.lines[0][0], p.lines[0][p.lines[0].length - 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d],
        q = (e: Point, k: number) => [e[0] + n[0] * k, e[1] + n[1] * k];
      return toD([[q(a, 24), q(a, 120), q(b, 120), q(b, 24)]]) + 'Z';
    };
  return (
    <svg className="plan" viewBox={c.vb} role="img" aria-label={trad`Plan : ${c.flat}`}>
      {c.acc.map((a, i) => (
        <path key={'a' + i} d={toD([coins(a)]) + 'Z'} fill="#BFE0FF" stroke="#2A1036" strokeWidth="3" />
      ))}
      {ordre.map(([p, i]) => (
        <g key={i} strokeLinejoin="round">
          {p.t === 'GA' && <path d={gare(p)} fill="#BFE0FF" stroke="#2A1036" strokeWidth="3" />}
          <path d={toD(p.out)} fill="#F6DDB8" stroke="#2A1036" strokeWidth="5" />
          <path d={toD(p.out)} fill={p.hi ? '#FFC2E2' : p.t === 'N' ? '#FFE9A6' : '#F6DDB8'} />
          <path d={toD(p.gr)} fill="none" stroke="#B57A3D" strokeWidth="2.5" />
        </g>
      ))}
      {ordre.map(([p, i]) => {
        const o = p.out[0];
        return <path key={i} d={toD([[o[0], o[o.length - 1]]])} stroke="#2A1036" strokeWidth="3" />;
      })}
      {numeros &&
        ordre.map(([p, i]) => {
          const m = milieu(p.lines[p.t[0] === 'H' ? 1 : 0]);
          return (
            <g key={i} transform={`translate(${m[0].toFixed(1)} ${(-m[1]).toFixed(1)})`}>
              <circle r={r} fill={i ? '#fff' : '#FF4A2B'} stroke="#2A1036" strokeWidth="2.5" />
              <text
                textAnchor="middle"
                y={r * 0.42}
                fontSize={r * 1.2}
                fontWeight="800"
                fill={i ? '#2A1036' : '#fff'}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
// Précision utile à la pose : côté du virage ou de la branche, rampe, passage sur le pont.
const sens = (s: EtapeMontage, p: RailPose, c: Pose) => {
  if (s.acc) return trad`, au rail ${c.pieces.indexOf(c.acc.find((a) => c.steps[a.st] === s)!.sur) + 1}`;
  const cote = s.s > 0 ? trad`à gauche` : trad`à droite`,
    l = p.lines[0];
  if (RAY[s.t]) return ' ' + cote;
  if (depart(s.t) || arrivee(s.t)) return trad`, branche ${cote}`;
  if (s.t === 'N') return l[l.length - 1][2] > l[0][2] ? trad`, on monte` : trad`, on descend`;
  return p.hi ? trad`, sur le pont` : '';
};
export function Etapes({ c }: { c: Pose }) {
  let k = 1;
  return (
    <ol className="etapes">
      {c.steps.map((s, i) => {
        const a = k;
        if (!s.acc) k += s.n;
        return (
          <li key={i}>
            <b>{s.acc ? '+' : s.n > 1 ? trad`${a} à ${k - 1}` : a}</b> {s.n}{' '}
            {minuscule(NAMES[s.t][+pluriel(s.n)])}
            {sens(s, c.pieces[a - 1], c)}
          </li>
        );
      })}
    </ol>
  );
}
export const Pieces = ({ c }: { c: Pose }) => (
  <ul className="pieces">
    {Object.entries(c.need).map(([k, n]) => (
      <li key={k}>
        <Rail k={k} icone={icon(k)} l={44} h={26} />
        <span>
          <b>{n} ×</b> {minuscule(NAMES[k][+pluriel(n)])}
        </span>
      </li>
    ))}
  </ul>
);
const paquets = <T,>(l: T[], n: number) =>
  Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));

export default function Impression({ v, print }: { v: Vue; print: VueImpression }) {
  const { circuits, depart, possibles, fermer } = print,
    [ids, setIds] = useState(() => (depart ? [depart] : possibles)),
    [format, setFormat] = useState<Format>(depart ? 'livret' : 'carte'),
    [age, setAge] = useState(0),
    choisis = circuits.filter((c) => ids.includes(c.id)),
    train = v.trains.liste.find((t) => v.trains.piste.includes(t.id)) || v.trains.liste[0] || TRAINS[1],
    pages = {
      livret: choisis.reduce((a, c) => a + pagesLivret(c), 0),
      affiche: choisis.length,
      carte: Math.ceil(choisis.length / 4),
    }[format],
    tous = ids.length === circuits.length;
  return (
    <Feuille
      large
      titre={trad`Imprimer des circuits`}
      fermer={fermer}
      pied={
        <button className="gros" disabled={!pages} onClick={() => window.print()}>
          {pages
            ? trad`Imprimer ${pages} ${pluriel(pages) ? trad`pages` : trad`page`}`
            : trad`Choisis un circuit`}
        </button>
      }
    >
      <Choix
        titre={trad`Format`}
        options={[
          ['livret', trad`Livret pas à pas`],
          ['affiche', trad`Affiche, 1 page`],
          ['carte', trad`Petites cartes, 4 par page`],
        ]}
        v={format}
        set={setFormat}
      />
      <p className="aide">{AIDES[format]}</p>
      <Choix
        titre={trad`Mission pour`}
        options={AGES.map((a, i): [number, string] => [i, a])}
        v={age}
        set={setAge}
      />
      <div className="ligne">
        <strong>{trad`Circuits`}</strong>
        <span className="duo">
          <button className="leger" onClick={() => setIds(possibles)}>{trad`Avec mon bac`}</button>
          <button className="leger" onClick={() => setIds(tous ? [] : circuits.map((c) => c.id))}>
            {tous ? trad`Aucun` : trad`Tous`}
          </button>
        </span>
      </div>
      <div className="grille gp">
        {circuits.map((c) => (
          <button
            key={c.id}
            className="tuile"
            aria-pressed={ids.includes(c.id)}
            onClick={() => setIds(ids.includes(c.id) ? ids.filter((i) => i !== c.id) : [...ids, c.id])}
          >
            <Plan c={c} />
            <strong>{c.flat}</strong>
            <span>{trad`${c.espace.l} × ${c.espace.p} cm, ${possibles.includes(c.id) ? trad`pièces au complet` : trad`il manque des pièces`}`}</span>
          </button>
        ))}
      </div>
      {createPortal(
        <div className="imprime">
          {format === 'livret' && choisis.map((c) => <Livret key={c.id} c={c} age={age} train={train} />)}
          {format === 'affiche' && choisis.map((c) => <Affiche key={c.id} c={c} age={age} train={train} />)}
          {format === 'carte' &&
            paquets(choisis, 4).map((l, i) => (
              <div className="planche" key={i}>
                {l.map((c) => (
                  <Carte key={c.id} c={c} age={age} />
                ))}
              </div>
            ))}
        </div>,
        document.body,
      )}
    </Feuille>
  );
}
