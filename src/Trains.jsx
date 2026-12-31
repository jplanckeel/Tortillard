import { useRef, useState } from 'react';
import { BLUE, INK, MARQUES, PINK, POW, RED, YEL } from '../shared/data.js';
import { nouvelId } from './memoire.js';
import Feuille, { Choix, Compteur } from './Feuille.jsx';

const COULEURS = [
  [RED, 'rouge'],
  [YEL, 'jaune'],
  ['#4CCB83', 'vert'],
  [BLUE, 'bleu'],
  ['#8FD3FF', 'bleu ciel'],
  [PINK, 'rose'],
  ['#746C84', 'gris'],
  ['#FFFFFF', 'blanc'],
];
const Roues = ({ x }) =>
  [x + 13, x + 47].map((c) => (
    <g key={c}>
      <circle cx={c} cy="58" r="8" fill={INK} />
      <circle cx={c} cy="58" r="3" fill="#F0C48C" />
    </g>
  ));
// Portrait de profil, dessiné d'après la forme, les couleurs et le nombre de wagons.
export function Portrait({ t }) {
  const n = Math.min(4, t.w),
    L = 74 + n * 68;
  return (
    <svg
      viewBox={`-6 0 ${Math.max(L, 210) + 6} 72`}
      role="img"
      aria-label={t.n}
      preserveAspectRatio="xMidYMax meet"
    >
      <g
        transform={`translate(${(Math.max(L, 210) - L) / 2})`}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        {Array.from({ length: n }, (_, i) => {
          const x = 72 + i * 68,
            c = i % 2 ? t.c1 : t.c2,
            d = i % 2 ? t.c2 : t.c1;
          return (
            <g key={i}>
              <path d={`M${x - 10} 50h12`} strokeWidth="4" />
              {t.f === 'tram' ? (
                <>
                  <rect x={x} y="16" width="60" height="40" rx="6" fill={t.c1} />
                  <rect x={x} y="12" width="60" height="9" rx="4" fill={t.c2} />
                  {[6, 24, 42].map((w) => (
                    <rect key={w} x={x + w} y="26" width="12" height="13" rx="2" fill="#BFE6FF" />
                  ))}
                </>
              ) : (
                <>
                  <rect x={x + 6} y="22" width="22" height="22" rx="3" fill={d} />
                  <rect x={x + 32} y="22" width="22" height="22" rx="3" fill="#8FD3FF" />
                  <rect x={x} y="40" width="60" height="16" rx="5" fill={c} />
                </>
              )}
              <Roues x={x} />
            </g>
          );
        })}
        {t.f === 'tram' ? (
          <>
            <path d="M18 14H56a6 6 0 0 1 6 6V56H4V34Q6 16 18 14Z" fill={t.c1} />
            <path d="M16 12H56a6 6 0 0 1 6 6v3H11Z" fill={t.c2} />
            <path d="M12 27H26V40H8Z" fill="#BFE6FF" />
            <rect x="32" y="27" width="22" height="13" rx="2" fill="#BFE6FF" />
          </>
        ) : (
          <>
            <rect x="12" y="12" width="9" height="18" fill={INK} />
            <rect x="9" y="8" width="15" height="7" rx="2" fill={t.c2} />
            <rect x="4" y="28" width="40" height="28" rx="9" fill={t.c1} />
            <rect x="36" y="16" width="26" height="40" rx="3" fill={t.c1} />
            <rect x="32" y="10" width="34" height="8" rx="4" fill={INK} />
            <rect x="42" y="24" width="14" height="12" rx="2" fill="#BFE6FF" />
            <circle cx="6" cy="40" r="4" fill={YEL} />
          </>
        )}
        <Roues x={0} />
      </g>
    </svg>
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
  return (
    <fieldset className="chx">
      <legend>{titre}</legend>
      {COULEURS.map(([c, n]) => (
        <button
          key={c}
          type="button"
          className="pastille"
          aria-label={n}
          aria-pressed={v === c}
          style={{ backgroundColor: c }}
          onClick={() => set(c)}
        />
      ))}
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
      <Choix
        titre="Forme"
        options={[
          ['vapeur', 'Locomotive'],
          ['tram', 'Tramway ou train rapide'],
        ]}
        v={t.f}
        set={(v) => maj({ f: v })}
      />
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
      className="sc tr"
      style={{
        opacity: v.garage.o,
        transform: v.garage.t,
        visibility: v.garage.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.garage.d}`,
      }}
    >
      <h2>Mes trains</h2>
      <p>
        {q ? `${q} ${q > 1 ? 'trains' : 'train'} au dépôt. ` : 'Le dépôt est vide. '}
        {q ? 'Choisis celui qui roulera sur les circuits.' : 'Ajoute ton premier train.'}
      </p>
      <div className="tr-g">
        {liste.map((t) => (
          <article key={t.id} className={piste === t.id ? 'on' : ''}>
            <div className="vitrine">{t.photo ? <img src={t.photo} alt={t.n} /> : <Portrait t={t} />}</div>
            <h3>{t.n}</h3>
            <span>
              {[t.b, POW[t.pow], t.w ? t.w + (t.w > 1 ? ' wagons' : ' wagon') : 'sans wagon'].join(', ')}
            </span>
            <div className="duo">
              <button className="roule" aria-pressed={piste === t.id} onClick={() => v.trains.rouler(t.id)}>
                {piste === t.id ? 'Sur les rails' : 'Faire rouler'}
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
