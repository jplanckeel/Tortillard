import { useEffect, useRef, useState } from 'react';
import { versCircuit } from '../shared/atelier.js';
import { TONS } from '../shared/circuits.js';
import { SOUHAITS, atouts, courbes, nommer } from '../shared/generateur.js';
import Feuille, { Choix } from './Feuille.jsx';
import { Plan } from './Impression.jsx';
import { nouvelId } from './memoire.js';
import Recherche from './invention.worker.js?worker';

const PLACES = [
  ['', 'Peu importe'],
  ['100x100', '1 × 1 m'],
  ['150x100', '1,5 × 1 m'],
  ['200x150', '2 × 1,5 m'],
];
// Donne un nom, une couleur et une fiche complète à chaque circuit trouvé.
const habiller = (l, noms) => {
  const pris = [...noms],
    tons = Object.keys(TONS),
    d = Math.floor(Math.random() * tons.length);
  return l
    .map(({ m, sig }, i) => {
      const nom = nommer(m, pris);
      pris.push(nom);
      const p = { id: nouvelId(), nom, ton: tons[(d + i) % tons.length], m, inv: true };
      return { p, sig, c: versCircuit(p) };
    })
    .filter((q) => q.c);
};

// Invente des circuits avec les rails du bac. En toucher un le range avec les autres et l'ouvre.
export default function Invention({ v: { stock, noms, age, setAge, coffrets, garder, fermer } }) {
  const [place, setPlace] = useState(''),
    [avec, setAvec] = useState([]),
    [liste, setListe] = useState(null),
    [cherche, setCherche] = useState(false),
    [err, setErr] = useState(''),
    ouvrier = useRef(null),
    deja = useRef([]),
    possible = courbes(stock) >= 8,
    souhaits = Object.entries(SOUHAITS).filter(([, [, ok]]) => ok(stock));
  const lancer = () => {
    ouvrier.current?.terminate();
    const w = (ouvrier.current = new Recherche());
    setErr('');
    setCherche(true);
    w.onmessage = (e) => {
      const l = habiller(e.data, noms);
      deja.current.push(...e.data.map((q) => q.sig));
      setListe(l);
      setCherche(false);
      w.terminate();
    };
    w.onerror = () => {
      setCherche(false);
      setErr('La recherche n’a pas démarré sur cet appareil. Recharge la page, puis réessaie.');
    };
    w.postMessage({
      stock,
      age,
      place: place ? place.split('x').map(Number) : null,
      avec,
      sauf: deja.current,
    });
  };
  useEffect(() => () => ouvrier.current?.terminate(), []);
  const changer = (f) => (x) => {
    ouvrier.current?.terminate();
    deja.current = [];
    setCherche(false);
    setListe(null);
    f(x);
  };
  if (!possible)
    return (
      <Feuille
        titre="Inventer un circuit"
        fermer={fermer}
        pied={
          <button className="gros" onClick={coffrets}>
            Ajouter mes coffrets
          </button>
        }
      >
        <p className="aide">
          Il faut au moins 8 courbes pour fermer une boucle, et ton bac en contient {courbes(stock)}. Ajoute
          tes coffrets, et on invente des circuits avec tes rails.
        </p>
      </Feuille>
    );
  return (
    <Feuille
      large
      titre="Inventer un circuit"
      fermer={fermer}
      pied={
        <button className="gros" onClick={lancer} disabled={cherche}>
          {cherche ? 'Je cherche…' : liste ? 'D’autres idées' : 'Inventer avec mes rails'}
        </button>
      }
    >
      <Choix
        titre="Pour qui ?"
        options={[
          [0, '2-3 ans'],
          [1, '4-5 ans'],
          [2, '6 ans et +'],
        ]}
        v={age}
        set={changer(setAge)}
      />
      <Choix titre="Place au sol" options={PLACES} v={place} set={changer(setPlace)} />
      {souhaits.length > 0 && (
        <fieldset className="chx">
          <legend>Je veux absolument</legend>
          {souhaits.map(([k, [n]]) => (
            <button
              key={k}
              type="button"
              aria-pressed={avec.includes(k)}
              onClick={() => changer(setAvec)(avec.includes(k) ? avec.filter((x) => x !== k) : [...avec, k])}
            >
              {n}
            </button>
          ))}
        </fieldset>
      )}
      <div aria-live="polite">
        {err && <p className="err">{err}</p>}
        {!cherche && liste?.length === 0 && (
          <p className="err">
            {deja.current.length
              ? 'Je n’ai plus d’autre idée avec ces choix. Change l’âge ou la place.'
              : 'Aucun circuit ne tient avec ces choix. Essaie avec plus de place, ou retire un souhait.'}
          </p>
        )}
        {liste?.length > 0 && (
          <div className={'grille gp inv' + (cherche ? ' attend' : '')}>
            {liste.map(({ p, c }) => (
              <button
                key={p.id}
                className="tuile"
                disabled={cherche}
                onClick={() =>
                  garder(p) || setErr('Cet appareil n’a plus de place pour enregistrer ce circuit.')
                }
              >
                <Plan c={c} />
                <strong>{p.nom}</strong>
                <span>
                  {c.pieces.length} rails, {c.espace.l} × {c.espace.p} cm
                </span>
                {atouts(c).length > 0 && <span>Avec {atouts(c).join(', ')}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </Feuille>
  );
}
