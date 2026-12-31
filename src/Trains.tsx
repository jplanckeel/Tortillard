import { useMemo, useRef, useState, type ReactNode } from 'react';
import { BLUE, MARQUES, PINK, POW, RED, TRAINS, YEL } from '../shared/data.ts';
import { FAMILLES, VEHICULES, tracte } from '../shared/vehicules.ts';
import { icon } from '../shared/geometry.ts';
import type { Train } from '../shared/types.ts';
import type { Vue } from './App.tsx';
import { nouvelId } from './memoire.ts';
import { FORMES, WAGONS, aDesFeux, portrait, type Dessinable } from './modeles.ts';
import Feuille, { Choix, Compteur, Rail } from './Feuille.tsx';

const COULEURS: [couleur: string, nom: string][] = [
  [RED, 'rouge'],
  [YEL, 'jaune'],
  ['#2FA050', 'vert'],
  ['#F47B20', 'orange'],
  [BLUE, 'bleu'],
  ['#8FD3FF', 'bleu ciel'],
  [PINK, 'rose'],
  ['#746C84', 'gris'],
  ['#FFFFFF', 'blanc'],
];
// Le même modèle que sur les circuits, vu de trois quarts.
export function Portrait({ t }: { t: Dessinable }) {
  const p = useMemo(() => portrait(t), [t]),
    w = Math.max(p.w, t.w ? 230 : 0);
  return (
    <svg
      viewBox={[p.x - (w - p.w) / 2 - 2, p.y - 2, w + 4, p.h + 4].map((q) => q.toFixed(1)).join(' ')}
      role="img"
      aria-label={t.n || 'Mon train'}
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
// Réduit la photo avant de l'enregistrer : la mémoire du navigateur est petite.
async function reduire(fichier: File) {
  const img = await createImageBitmap(fichier),
    k = Math.min(1, 480 / Math.max(img.width, img.height)),
    c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}
function Couleurs({ titre, v, set }: { titre: string; v?: string; set: (c: string) => void }) {
  const [depart] = useState(v);
  return (
    <fieldset className="chx">
      <legend>{titre}</legend>
      {[
        ...(COULEURS.some(([c]) => c === depart) ? [] : [[depart, 'couleur d’origine'] as const]),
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
          {deja && <small>Déjà à toi</small>}
        </button>
      </li>
    );
  return (
    <Feuille
      large
      titre="Lesquels as-tu ?"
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
          {n ? `Ajouter ${n > 1 ? `les ${n} modèles` : 'ce modèle'}` : 'Fermer'}
        </button>
      }
    >
      <Choix
        titre="Genre"
        options={[['', 'Tous'], ...Object.entries(FAMILLES), ['decor', 'Décor']]}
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
          carte('station', 'Station essence', station, <Rail k="SE" icone={icon('SE')} l={150} h={90} />)}
      </ul>
      <button className="ajout" onClick={dessiner}>
        <b aria-hidden="true">+</b> Le mien n’y est pas, je le dessine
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
      titre={!depart ? 'Nouveau train' : FORMES[t.f] ? 'Modifier le train' : 'Modifier le véhicule'}
      fermer={fermer}
      pied={
        <button
          className="gros"
          onClick={() => {
            const e = valider({ ...t, n: t.n.trim() || 'Mon train' });
            e ? setErr(e) : fermer();
          }}
        >
          {depart ? 'Enregistrer' : 'Ajouter à ma collection'}
        </button>
      }
    >
      <div className="vitrine">
        {t.photo ? <img src={t.photo} alt={t.n || 'Mon train'} /> : <Portrait t={t} />}
      </div>
      {err && (
        <p role="alert" className="err">
          {err}
        </p>
      )}
      <label className="champ">
        Son nom
        <input
          value={t.n}
          maxLength={40}
          onChange={(e) => maj({ n: e.target.value })}
          placeholder="Le petit rapide"
        />
      </label>
      {FORMES[t.f] && (
        <Choix titre="Modèle" options={Object.entries(FORMES)} v={t.f} set={(v) => maj({ f: v })} />
      )}
      <Couleurs titre="Couleur principale" v={t.c1} set={(v) => maj({ c1: v })} />
      <Couleurs titre="Seconde couleur" v={t.c2} set={(v) => maj({ c2: v })} />
      {tracte(t) && (
        <div className="ligne">
          <strong>Wagons</strong>
          <Compteur q={t.w || 0} set={(v) => maj({ w: v })} min={0} max={4} nom="wagons" />
        </div>
      )}
      {tracte(t) && t.w! > 0 && (
        <Choix
          titre="Quels wagons ?"
          options={[
            ...(FORMES[t.f] ? [['', 'Les siens'] as [string, string]] : []),
            ...Object.entries(WAGONS).map(([k, [n]]): [string, string] => [k, n]),
          ]}
          v={t.wag || (FORMES[t.f] ? '' : 'bois')}
          set={(v) => maj({ wag: v || undefined })}
        />
      )}
      <Choix
        titre="Il roule comment ?"
        options={Object.entries(POW)}
        v={t.pow || ''}
        set={(v) => maj({ pow: v })}
      />
      <Choix
        titre="Des phares ?"
        options={[
          [true, 'Oui'],
          [false, 'Non'],
        ]}
        v={aDesFeux(t)}
        set={(v) => maj({ feux: v })}
      />
      <Choix
        titre="Marque"
        options={[...new Set([...MARQUES.slice(0, 3), t.b || 'Autre', 'Autre'])].map(
          (m): [string, string] => [m, m],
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
            maj({ photo: await reduire(g) });
            setErr('');
          } catch {
            setErr('Cette photo ne peut pas être lue. Essaie avec une image JPEG ou PNG.');
          }
        }}
      />
      <div className="duo">
        <button className="leger" onClick={() => f.current!.click()}>
          {t.photo ? 'Changer la photo' : 'Mettre une vraie photo'}
        </button>
        {t.photo && (
          <button className="leger" onClick={() => maj({ photo: undefined })}>
            Revenir au dessin
          </button>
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
            {sur ? 'Oui, supprimer' : FORMES[t.f] ? 'Supprimer ce train' : 'Supprimer ce véhicule'}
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
      aria-label="Mes trains"
      data-ecran="trains"
      className="sc tr"
      style={{
        opacity: v.garage.o,
        transform: v.garage.t,
        visibility: v.garage.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.garage.d}`,
      }}
    >
      <h2 data-titre tabIndex={-1}>
        Mes trains
      </h2>
      <p>
        {q ? `${q} ${q > 1 ? 'modèles' : 'modèle'} au dépôt. ` : 'Le dépôt est vide. '}
        {q
          ? `Choisis ceux qui roulent ensemble, ${v.trains.max} au maximum.`
          : 'Ajoute ton premier train ou tes voitures.'}
      </p>
      {piste.length > 0 && (
        <button className="gros tr-v" onClick={v.trains.voir}>
          {piste.length > 1 ? `Voir rouler les ${piste.length} trains` : 'Voir rouler le train'}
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
                t.w ? t.w + (t.w > 1 ? ' wagons' : ' wagon') : tracte(t) && 'sans wagon',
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
                {piste.includes(t.id) ? 'Sur les rails' : 'Faire rouler'}
              </button>
              <button className="leger" aria-label={'Modifier : ' + t.n} onClick={() => setForm(t)}>
                Modifier
              </button>
            </div>
          </article>
        ))}
        <button className="tr-n" onClick={() => setVitrine(true)}>
          <b aria-hidden="true">+</b>Ajouter un train ou un véhicule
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
