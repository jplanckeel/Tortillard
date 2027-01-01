import { useMemo, useRef, useState, type ReactNode } from 'react';
import { BLUE, MARQUES, PINK, POW, RED, TRAINS, YEL } from '../shared/data.ts';
import { FAMILLES, VEHICULES, tracte } from '../shared/vehicules.ts';
import { icon } from '../shared/geometry.ts';
import type { Train } from '../shared/types.ts';
import type { Vue } from './App.tsx';
import { nouvelId } from './memoire.ts';
import { FORMES, WAGONS, aDesFeux, portrait, type Dessinable } from './modeles.ts';
import { ILLISIBLE, reduire } from './photo.ts';
import Feuille, { Choix, Compteur, Rail } from './Feuille.tsx';
import { pluriel, trad } from '../shared/langue.ts';

const COULEURS: [couleur: string, nom: string][] = [
  [RED, trad`rouge`],
  [YEL, trad`jaune`],
  ['#2FA050', trad`vert`],
  ['#F47B20', trad`orange`],
  [BLUE, trad`bleu`],
  ['#8FD3FF', 'bleu ciel'],
  [PINK, trad`rose`],
  ['#746C84', trad`gris`],
  ['#FFFFFF', trad`blanc`],
];
// Le même modèle que sur les circuits, vu de trois quarts.
export function Portrait({ t }: { t: Dessinable }) {
  const p = useMemo(() => portrait(t), [t]),
    w = Math.max(p.w, t.w ? 230 : 0);
  return (
    <svg
      viewBox={[p.x - (w - p.w) / 2 - 2, p.y - 2, w + 4, p.h + 4].map((q) => q.toFixed(1)).join(' ')}
      role="img"
      aria-label={t.n || trad`Mon train`}
      preserveAspectRatio="xMidYMax meet"
    >
      {p.faces.map((f, i) => (
        <polygon
          key={i}
          points={f.s.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}
          fill={f.c}
          stroke={f.c}
          strokeWidth="0.4"
        />
      ))}
    </svg>
  );
}
function Couleurs({ titre, v, set }: { titre: string; v?: string; set: (c: string) => void }) {
  const [depart] = useState(v);
  return (
    <fieldset className="chx">
      <legend>{titre}</legend>
      {[
        ...(COULEURS.some(([c]) => c === depart) ? [] : [[depart, trad`couleur d’origine`] as const]),
        ...COULEURS,
      ].map(([c, n]) => (
        <button
          key={c}
          type="button"
          className="pastille"
          aria-label={n}
          aria-pressed={v === c}
          style={{ backgroundColor: c }}
          onClick={() => c && set(c)}
        />
      ))}
    </fieldset>
  );
}
const MODELES = [...VEHICULES, ...TRAINS.map((t) => ({ ...t, g: 'train' }))];
// Vitrine des modèles tout faits : on coche les siens, puis on les ajoute tous d'un coup.
function Vitrine({
  liste,
  station,
  ajouter,
  dessiner,
  fermer,
}: {
  liste: Train[];
  station: boolean;
  ajouter: (l: Train[], station: boolean) => void;
  dessiner: () => void;
  fermer: () => void;
}) {
  const [g, setG] = useState(''),
    [pris, setPris] = useState<string[]>([]),
    basculer = (id: string) => setPris((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
    n = pris.length,
    carte = (id: string, nom: string, deja: boolean, dessin: ReactNode) => (
      <li key={id}>
        <button
          type="button"
          aria-pressed={deja || pris.includes(id)}
          disabled={deja}
          onClick={() => basculer(id)}
        >
          {dessin}
          <strong>{nom}</strong>
          {deja && <small>{trad`Déjà à toi`}</small>}
        </button>
      </li>
    );
  return (
    <Feuille
      large
      titre={trad`Lesquels as-tu ?`}
      fermer={fermer}
      pied={
        <button
          className="gros"
          onClick={() => {
            if (n)
              ajouter(
                [...VEHICULES, ...TRAINS].filter((t) => pris.includes(t.id)),
                pris.includes('station'),
              );
            fermer();
          }}
        >
          {n ? trad`Ajouter ${n > 1 ? trad`les ${n} modèles` : trad`ce modèle`}` : trad`Fermer`}
        </button>
      }
    >
      <Choix
        titre={trad`Genre`}
        options={[['', trad`Tous`], ...Object.entries(FAMILLES), ['decor', trad`Décor`]]}
        v={g}
        set={setG}
      />
      <ul className="modeles">
        {MODELES.filter((t) => !g || t.g === g).map((t) =>
          carte(
            t.id,
            t.n,
            liste.some((x) => x.id === t.id),
            <Portrait t={t} />,
          ),
        )}
        {(!g || g === 'decor') &&
          carte('station', trad`Station essence`, station, <Rail k="SE" icone={icon('SE')} l={150} h={90} />)}
      </ul>
      <button className="ajout" onClick={dessiner}>
        <b aria-hidden="true">+</b> {trad`Le mien n’y est pas, je le dessine`}
      </button>
    </Feuille>
  );
}
function Formulaire({
  depart,
  valider,
  supprimer,
  fermer,
}: {
  depart: Train | null;
  valider: (t: Train) => string | undefined;
  supprimer: (id: string) => void;
  fermer: () => void;
}) {
  const [t, setT] = useState<Train>(
      depart || { id: nouvelId(), n: '', b: 'BRIO', f: 'vapeur', pow: 'push', c1: RED, c2: YEL, w: 1 },
    ),
    [err, setErr] = useState(''),
    [sur, setSur] = useState(false),
    f = useRef<HTMLInputElement>(null),
    maj = (o: Partial<Train>) => setT((x) => ({ ...x, ...o }));
  return (
    <Feuille
      titre={
        !depart ? trad`Nouveau train` : FORMES[t.f] ? trad`Modifier le train` : trad`Modifier le véhicule`
      }
      fermer={fermer}
      pied={
        <button
          className="gros"
          onClick={() => {
            const e = valider({ ...t, n: t.n.trim() || trad`Mon train` });
            e ? setErr(e) : fermer();
          }}
        >
          {depart ? trad`Enregistrer` : trad`Ajouter à ma collection`}
        </button>
      }
    >
      <div className="vitrine">
        {t.photo ? <img src={t.photo} alt={t.n || trad`Mon train`} /> : <Portrait t={t} />}
      </div>
      {err && (
        <p role="alert" className="err">
          {err}
        </p>
      )}
      <label className="champ">
        {trad`Son nom`}
        <input
          value={t.n}
          maxLength={40}
          onChange={(e) => maj({ n: e.target.value })}
          placeholder={trad`Le petit rapide`}
        />
      </label>
      {FORMES[t.f] && (
        <Choix titre={trad`Modèle`} options={Object.entries(FORMES)} v={t.f} set={(v) => maj({ f: v })} />
      )}
      <Couleurs titre={trad`Couleur principale`} v={t.c1} set={(v) => maj({ c1: v })} />
      <Couleurs titre={trad`Seconde couleur`} v={t.c2} set={(v) => maj({ c2: v })} />
      {tracte(t) && (
        <div className="ligne">
          <strong>{trad`Wagons`}</strong>
          <Compteur q={t.w || 0} set={(v) => maj({ w: v })} min={0} max={4} nom={trad`wagons`} />
        </div>
      )}
      {tracte(t) && t.w! > 0 && (
        <Choix
          titre={trad`Quels wagons ?`}
          options={[
            ...(FORMES[t.f] ? [['', trad`Les siens`] as [string, string]] : []),
            ...Object.entries(WAGONS).map(([k, [n]]): [string, string] => [k, n]),
          ]}
          v={t.wag || (FORMES[t.f] ? '' : 'bois')}
          set={(v) => maj({ wag: v || undefined })}
        />
      )}
      <Choix
        titre={trad`Il roule comment ?`}
        options={Object.entries(POW)}
        v={t.pow || ''}
        set={(v) => maj({ pow: v })}
      />
      <Choix
        titre={trad`Des phares ?`}
        options={[
          [true, trad`Oui`],
          [false, trad`Non`],
        ]}
        v={aDesFeux(t)}
        set={(v) => maj({ feux: v })}
      />
      <Choix
        titre={trad`Marque`}
        options={[...new Set([...MARQUES.slice(0, 3), t.b || 'Autre', 'Autre'])].map(
          (m): [string, string] => [m, trad(m)],
        )}
        v={t.b || 'Autre'}
        set={(v) => maj({ b: v })}
      />
      <input
        ref={f}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const g = e.target.files?.[0];
          e.target.value = '';
          if (!g) return;
          try {
            // La mémoire de localStorage est petite.
            maj({ photo: (await reduire(g, 480)).toDataURL('image/jpeg', 0.75) });
            setErr('');
          } catch {
            setErr(ILLISIBLE);
          }
        }}
      />
      <div className="duo">
        <button className="leger" onClick={() => f.current!.click()}>
          {t.photo ? trad`Changer la photo` : trad`Mettre une vraie photo`}
        </button>
        {t.photo && (
          <button
            className="leger"
            onClick={() => maj({ photo: undefined })}
          >{trad`Revenir au dessin`}</button>
        )}
        {depart && (
          <button
            className="leger rouge"
            onClick={() => {
              if (!sur) return setSur(true);
              supprimer(t.id);
              fermer();
            }}
          >
            {sur
              ? trad`Oui, supprimer`
              : FORMES[t.f]
                ? trad`Supprimer ce train`
                : trad`Supprimer ce véhicule`}
          </button>
        )}
      </div>
    </Feuille>
  );
}

export default function Trains({ v }: { v: Vue }) {
  // 'neuf' : un train à créer.
  const [form, setForm] = useState<Train | 'neuf' | null>(null),
    [vitrine, setVitrine] = useState(false),
    { liste, piste } = v.trains,
    q = liste.length;
  return (
    <section
      aria-label={trad`Mes trains`}
      data-ecran="trains"
      className="sc tr"
      style={{
        opacity: v.garage.o,
        transform: v.garage.t,
        visibility: v.garage.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.garage.d}`,
      }}
    >
      <h2 data-titre tabIndex={-1}>{trad`Mes trains`}</h2>
      <p>
        {q ? trad`${q} ${pluriel(q) ? trad`modèles` : trad`modèle`} au dépôt.` : trad`Le dépôt est vide.`}{' '}
        {q
          ? trad`Choisis ceux qui roulent ensemble, ${v.trains.max} au maximum.`
          : trad`Ajoute ton premier train ou tes voitures.`}
      </p>
      {piste.length > 0 && (
        <button className="gros tr-v" onClick={v.trains.voir}>
          {piste.length > 1 ? trad`Voir rouler les ${piste.length} trains` : trad`Voir rouler le train`}
        </button>
      )}
      <div className="tr-g">
        {liste.map((t) => (
          <article key={t.id} className={piste.includes(t.id) ? 'on' : ''}>
            <div className="vitrine">{t.photo ? <img src={t.photo} alt={t.n} /> : <Portrait t={t} />}</div>
            <h3>{t.n}</h3>
            <span>
              {[
                t.b !== 'Autre' && t.b,
                t.pow && POW[t.pow],
                t.w ? (t.w > 1 ? trad`${t.w} wagons` : trad`${t.w} wagon`) : tracte(t) && trad`sans wagon`,
              ]
                .filter(Boolean)
                .join(', ')}
            </span>
            <div className="duo">
              <button
                className="roule"
                aria-pressed={piste.includes(t.id)}
                disabled={!piste.includes(t.id) && v.trains.plein}
                onClick={() => v.trains.rouler(t.id)}
              >
                {piste.includes(t.id) ? trad`Sur les rails` : trad`Faire rouler`}
              </button>
              <button
                className="leger"
                aria-label={trad`Modifier : ${t.n}`}
                onClick={() => setForm(t)}
              >{trad`Modifier`}</button>
            </div>
          </article>
        ))}
        <button className="tr-n" onClick={() => setVitrine(true)}>
          <b aria-hidden="true">+</b>
          {trad`Ajouter un train ou un véhicule`}
        </button>
      </div>
      {vitrine && (
        <Vitrine
          liste={liste}
          station={v.trains.station}
          ajouter={v.trains.ajouter}
          fermer={() => setVitrine(false)}
          dessiner={() => {
            setVitrine(false);
            setForm('neuf');
          }}
        />
      )}
      {form && (
        <Formulaire
          depart={form === 'neuf' ? null : form}
          fermer={() => setForm(null)}
          valider={v.trains.valider}
          supprimer={v.trains.supprimer}
        />
      )}
    </section>
  );
}
