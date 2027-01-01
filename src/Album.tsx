import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { INK } from '../shared/data.ts';
import type { Train } from '../shared/types.ts';
import type { Vue } from './App.tsx';
import { adressePhoto, dateLongue, jour, type Empreinte, type Souvenir } from './album.ts';
import Feuille from './Feuille.tsx';
import { Logo } from './Fiches.tsx';
import { ILLISIBLE, photoAlbum } from './photo.ts';
import { Portrait } from './Trains.tsx';
import { pluriel, trad } from '../shared/langue.ts';

const PLEIN = trad`Cet appareil n’a pas pu garder ce souvenir. Libère un peu de place, ou quitte la navigation privée, puis réessaie.`;
export const Appareil = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 8h4l2-3h4l2 3h4v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6" />
  </svg>
);
// La photo, ou le plan du circuit quand il n'y en a pas.
function Image({ s, alt = '' }: { s: Souvenir; alt?: string }) {
  if (s.photo) return <img src={adressePhoto(s.photo)} alt={alt} />;
  return (
    <svg viewBox={s.c.vb} style={{ background: s.c.bg }} role="img" aria-label={trad`Plan : ${s.c.nom}`}>
      <path d={s.c.d} fill="none" stroke="#8A5428" strokeWidth="50" strokeLinejoin="round" />
      <path d={s.c.d} fill="none" stroke="#F0C48C" strokeWidth="38" strokeLinejoin="round" />
    </svg>
  );
}

const CADRE = { x: 10, y: 10, width: 190, height: 277, rx: 20, fill: 'none' };
// Page A4 dont toutes les mesures sont en centièmes de la largeur : la même à l'écran et sur papier.
export function Diplome({ s, train }: { s: Souvenir; train: Train }) {
  const l = s.enfants.length;
  return (
    <div
      className="diplome"
      role="img"
      aria-label={trad`Diplôme de chef de gare${s.enfants && trad` de ${s.enfants}`}, pour ${s.c.nom}`}
    >
      <svg className="di-c" viewBox="0 0 210 297">
        <rect {...CADRE} stroke={INK} strokeWidth="13" />
        <rect {...CADRE} stroke="#F0C48C" strokeWidth="11.4" />
        <rect {...CADRE} stroke="#B0763B" strokeWidth="8" />
        <rect {...CADRE} stroke="#F0C48C" strokeWidth="5" />
        <rect {...CADRE} stroke="#8A5428" strokeWidth="11.4" strokeDasharray="0.7 44" />
      </svg>
      <div className="di-t" style={{ background: s.c.bg, color: s.c.fg }}>
        <b>{trad`Diplôme`}</b>
        <span>{trad`de chef de gare`}</span>
      </div>
      <div className="di-p">
        <Image s={s} />
      </div>
      <div className="di-x">
        <span>{trad`décerné à`}</span>
        {s.enfants ? (
          <b style={{ fontSize: `calc(var(--u) * ${l > 40 ? 4 : l > 24 ? 5.5 : l > 14 ? 7 : 9})` }}>
            {s.enfants}
          </b>
        ) : (
          <i />
        )}
        <span>
          {trad`pour avoir monté`} <strong>{s.c.nom}</strong>,
          <br />
          {trad`un circuit de ${s.c.rails} rails, le ${dateLongue(s.date)}.`}
        </span>
      </div>
      <div className="di-b">
        <div>
          <i />
          {trad`Signature du chef de gare`}
        </div>
        <Portrait t={train} />
      </div>
      <div className="di-l">
        <Logo />
        tortillard.app
      </div>
    </div>
  );
}

// Le souvenir ouvert : la photo en grand, puis son diplôme.
export function Fiche({ v }: { v: Exclude<Vue['album']['fiche'], false | null | undefined> }) {
  const { s, train, revoir, modifier, fermer } = v;
  return (
    <Feuille
      titre={s.c.nom}
      fermer={fermer}
      pied={<button className="gros" onClick={() => window.print()}>{trad`Imprimer le diplôme`}</button>}
    >
      {s.photo && (
        <div className="al-p">
          <Image s={s} alt={trad`${s.c.nom}, le ${dateLongue(s.date)}`} />
        </div>
      )}
      <p className="aide">{trad`${dateLongue(s.date)}, ${s.c.rails} rails${s.enfants && trad`, avec ${s.enfants}`}`}</p>
      <div className="duo">
        <button className="leger" onClick={modifier}>{trad`Modifier`}</button>
        {s.photo && (
          <a
            className="leger"
            href={adressePhoto(s.photo)}
            download={`${s.date} ${s.c.nom.replace(/[\\/:*?"<>|]/g, '')}.jpg`}
          >{trad`Télécharger la photo`}</a>
        )}
        {revoir && <button className="leger" onClick={revoir}>{trad`Revoir ce circuit`}</button>}
      </div>
      <h3 className="tt3">{trad`Son diplôme`}</h3>
      <div className="apercu">
        <Diplome s={s} train={train} />
      </div>
      {createPortal(
        <div className="imprime">
          <Diplome s={s} train={train} />
        </div>,
        document.body,
      )}
    </Feuille>
  );
}

export function Formulaire({ v }: { v: Exclude<Vue['album']['form'], false | null | undefined> }) {
  const { depart, neuf, circuits, garder, supprimer, fermer } = v,
    [s, setS] = useState(depart),
    [err, setErr] = useState(''),
    [occupe, setOccupe] = useState(false),
    [sur, setSur] = useState(false),
    prendre = useRef<HTMLInputElement>(null),
    choisir = useRef<HTMLInputElement>(null),
    maj = (o: Partial<Souvenir>) => setS((x) => ({ ...x, ...o })),
    // Un circuit supprimé depuis reste proposé pour ce souvenir.
    choix: Empreinte[] = circuits.some((c) => c.id === depart.c.id) ? circuits : [depart.c, ...circuits];
  const essayer = async (f: () => Promise<unknown>) => {
    setOccupe(true);
    try {
      await f();
    } catch {
      setErr(PLEIN);
      setOccupe(false);
    }
  };
  return (
    <Feuille
      titre={neuf ? trad`Un circuit monté` : trad`Modifier ce souvenir`}
      fermer={fermer}
      pied={
        <button
          className="gros"
          disabled={occupe}
          onClick={() => essayer(() => garder({ ...s, enfants: s.enfants.trim() }))}
        >
          {neuf ? trad`Garder dans l’album` : trad`Enregistrer`}
        </button>
      }
    >
      <div className="al-p">
        <Image s={s} alt={trad`Photo choisie`} />
      </div>
      {err && (
        <p role="alert" className="err">
          {err}
        </p>
      )}
      {[prendre, choisir].map((ref, i) => (
        <input
          key={i}
          ref={ref}
          type="file"
          accept="image/*"
          capture={i ? undefined : 'environment'}
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setOccupe(true);
            try {
              maj({ photo: await photoAlbum(f) });
              setErr('');
            } catch {
              setErr(ILLISIBLE);
            }
            setOccupe(false);
          }}
        />
      ))}
      <div className="duo al-b">
        <button className="leger tactile" onClick={() => prendre.current!.click()}>
          <Appareil /> {s.photo ? trad`Reprendre la photo` : trad`Prendre la photo`}
        </button>
        <button className="leger" onClick={() => choisir.current!.click()}>{trad`Choisir une photo`}</button>
        {s.photo && (
          <button className="leger" onClick={() => maj({ photo: undefined })}>{trad`Sans photo`}</button>
        )}
      </div>
      <p className="aide">{trad`La photo reste sur cet appareil. Sans photo, le plan du circuit prend sa place.`}</p>
      <label className="champ">
        {trad`Qui l’a monté ?`}
        <input
          value={s.enfants}
          maxLength={60}
          onChange={(e) => maj({ enfants: e.target.value })}
          placeholder={trad`Léa et Tom`}
        />
      </label>
      <label className="champ">
        {trad`Quel circuit ?`}
        <select value={s.c.id} onChange={(e) => maj({ c: choix.find((c) => c.id === e.target.value)! })}>
          {choix.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nom}
            </option>
          ))}
        </select>
      </label>
      <label className="champ">
        {trad`Quel jour ?`}
        <input
          type="date"
          value={s.date}
          max={jour()}
          onChange={(e) => maj({ date: e.target.value || jour() })}
        />
      </label>
      {!neuf && (
        <button
          className="leger rouge"
          disabled={occupe}
          onClick={() => (sur ? essayer(supprimer) : setSur(true))}
        >
          {sur ? trad`Oui, supprimer pour toujours` : trad`Supprimer ce souvenir`}
        </button>
      )}
    </Feuille>
  );
}

export default function Album({ v }: { v: Vue }) {
  const { liste, etat, ajouter, ouvrir } = v.album,
    q = liste.length;
  return (
    <section
      aria-label={trad`Mon album`}
      data-ecran="album"
      className="sc tr al"
      style={{
        opacity: v.souvenirs.o,
        transform: v.souvenirs.t,
        visibility: v.souvenirs.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.souvenirs.d}`,
      }}
    >
      <h2 data-titre tabIndex={-1}>{trad`Mon album`}</h2>
      <p>
        {q
          ? trad`${q} ${pluriel(q) ? trad`circuits montés` : trad`circuit monté`}. Touche une photo pour imprimer son diplôme.`
          : trad`Un circuit est monté sur le tapis ? Prends-le en photo et imprime le diplôme de chef de gare.`}
      </p>
      {etat === 'refus' && (
        <p
          role="alert"
          className="err"
        >{trad`Cet appareil ne laisse pas l’application ouvrir l’album. C’est souvent le cas en navigation privée.`}</p>
      )}
      <div className="tr-g">
        <button className="tr-n" onClick={ajouter}>
          <b aria-hidden="true">+</b>
          {trad`Ajouter un circuit monté`}
        </button>
        {liste.map((s) => (
          <button key={s.id} className="al-c" onClick={() => ouvrir(s.id)}>
            <Image s={s} />
            <strong>{s.c.nom}</strong>
            <span>
              {dateLongue(s.date)}
              {s.enfants && `, ${s.enfants}`}
            </span>
          </button>
        ))}
      </div>
      {q > 0 && (
        <p className="al-n">{trad`Les photos restent sur cet appareil. Effacer les données du navigateur les supprime : télécharge celles que tu veux garder.`}</p>
      )}
    </section>
  );
}
