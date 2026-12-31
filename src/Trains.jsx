import { useMemo, useRef, useState } from 'react';
import { BLUE, MARQUES, PINK, POW, RED, YEL } from '../shared/data.js';
import { nouvelId } from './memoire.js';
import { FORMES, portrait } from './modeles.js';
import Feuille, { Choix, Compteur } from './Feuille.jsx';

const COULEURS = [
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
export function Portrait({ t }) {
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
// Choix des trains pendant qu'ils roulent.
export function Aiguilleur({ v }) {
  if (!v.liste.length) return null;
  return (
    <div className="aig">
      <div className="sc" role="group" aria-label={`Trains sur le circuit, ${v.max} au maximum`}>
        {v.liste.map((t) => {
          const on = v.piste.includes(t.id);
          return (
            <button
              key={t.id}
              aria-pressed={on}
              disabled={!on && v.plein}
              aria-label={t.n}
              onClick={() => v.rouler(t.id)}
            >
              <Portrait t={{ ...t, w: 0 }} />
            </button>
          );
        })}
      </div>
      {v.trop && <small>{v.trop}</small>}
    </div>
  );
}
// Réduit la photo avant de l'enregistrer : la mémoire du navigateur est petite.
async function reduire(fichier) {
  const img = await createImageBitmap(fichier),
    k = Math.min(1, 480 / Math.max(img.width, img.height)),
    c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}
function Couleurs({ titre, v, set }) {
  const [depart] = useState(v);
  return (
    <fieldset className="chx">
      <legend>{titre}</legend>
      {[...(COULEURS.some(([c]) => c === depart) ? [] : [[depart, 'couleur d’origine']]), ...COULEURS].map(
        ([c, n]) => (
          <button
            key={c}
            type="button"
            className="pastille"
            aria-label={n}
            aria-pressed={v === c}
            style={{ backgroundColor: c }}
            onClick={() => set(c)}
          />
        ),
      )}
    </fieldset>
  );
}
function Formulaire({ depart, valider, supprimer, fermer }) {
  const [t, setT] = useState(
      depart || { id: nouvelId(), n: '', b: 'BRIO', f: 'vapeur', pow: 'push', c1: RED, c2: YEL, w: 1 },
    ),
    [err, setErr] = useState(''),
    [sur, setSur] = useState(false),
    f = useRef(null),
    maj = (o) => setT((x) => ({ ...x, ...o }));
  return (
    <Feuille
      titre={depart ? 'Modifier le train' : 'Nouveau train'}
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
          maxLength="40"
          onChange={(e) => maj({ n: e.target.value })}
          placeholder="Le petit rapide"
        />
      </label>
      <Choix titre="Modèle" options={Object.entries(FORMES)} v={t.f} set={(v) => maj({ f: v })} />
      <Couleurs titre="Couleur principale" v={t.c1} set={(v) => maj({ c1: v })} />
      <Couleurs titre="Seconde couleur" v={t.c2} set={(v) => maj({ c2: v })} />
      <div className="ligne">
        <strong>Wagons</strong>
        <Compteur q={t.w} set={(v) => maj({ w: v })} min={0} max={4} nom="wagons" />
      </div>
      <Choix
        titre="Il roule comment ?"
        options={Object.entries(POW)}
        v={t.pow}
        set={(v) => maj({ pow: v })}
      />
      <Choix
        titre="Marque"
        options={[...new Set([...MARQUES.slice(0, 3), t.b, 'Autre'])].map((m) => [m, m])}
        v={t.b}
        set={(v) => maj({ b: v })}
      />
      <input
        ref={f}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const g = e.target.files[0];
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
        <button className="leger" onClick={() => f.current.click()}>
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
            {sur ? 'Oui, supprimer' : 'Supprimer ce train'}
          </button>
        )}
      </div>
    </Feuille>
  );
}

export default function Trains({ v }) {
  const [form, setForm] = useState(null),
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
      <h2 data-titre tabIndex="-1">
        Mes trains
      </h2>
      <p>
        {q ? `${q} ${q > 1 ? 'trains' : 'train'} au dépôt. ` : 'Le dépôt est vide. '}
        {q ? `Choisis ceux qui roulent ensemble, ${v.trains.max} au maximum.` : 'Ajoute ton premier train.'}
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
              {[t.b, POW[t.pow], t.w ? t.w + (t.w > 1 ? ' wagons' : ' wagon') : 'sans wagon'].join(', ')}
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
        <button className="tr-n" onClick={() => setForm({})}>
          <b aria-hidden="true">+</b>Ajouter un train
        </button>
      </div>
      {form && (
        <Formulaire
          depart={form.id ? form : null}
          fermer={() => setForm(null)}
          valider={v.trains.valider}
          supprimer={v.trains.supprimer}
        />
      )}
    </section>
  );
}
