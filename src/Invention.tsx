import { AGES } from '../shared/data.ts';
import { useEffect, useRef, useState } from 'react';
import { versCircuit } from '../shared/atelier.ts';
import { TONS } from '../shared/circuits.ts';
import { SOUHAITS, atouts, courbes, nommer, type Demande, type Trouvaille } from '../shared/generateur.ts';
import type { Circuit, Code, Perso, Quantites } from '../shared/types.ts';
import Feuille, { Choix } from './Feuille.tsx';
import { Plan } from './Impression.tsx';
import { nouvelId } from './memoire.ts';
import Recherche from './invention.worker.ts?worker';
import { nombre, trad } from '../shared/langue.ts';

interface Idee {
  p: Perso;
  c: Circuit;
}
const PLACES: [string, string][] = [
  ['', trad`Peu importe`],
  ['100x100', '1 × 1 m'],
  ['150x100', `${nombre(1.5)} × 1 m`],
  ['200x150', `2 × ${nombre(1.5)} m`],
];
// Donne un nom, une couleur et une fiche complète à chaque circuit trouvé.
const habiller = (l: Trouvaille[], noms: string[]): Idee[] => {
  const pris = [...noms],
    tons = Object.keys(TONS),
    d = Math.floor(Math.random() * tons.length);
  return l.flatMap(({ m }, i) => {
    const nom = nommer(m, pris);
    pris.push(nom);
    const p = { id: nouvelId(), nom, ton: tons[(d + i) % tons.length], m, inv: true },
      c = versCircuit(p);
    return c ? [{ p, c }] : [];
  });
};

// Invente des circuits avec les rails du bac. En toucher un le range avec les autres et l'ouvre.
export default function Invention({
  v: { stock, noms, age, setAge, coffrets, garder, fermer },
}: {
  v: {
    stock: Quantites;
    noms: string[];
    age: number;
    setAge: (age: number) => void;
    coffrets: () => void;
    garder: (p: Perso) => boolean;
    fermer: () => void;
  };
}) {
  const [place, setPlace] = useState(''),
    [avec, setAvec] = useState<Code[]>([]),
    [liste, setListe] = useState<Idee[] | null>(null),
    [cherche, setCherche] = useState(false),
    [err, setErr] = useState(''),
    ouvrier = useRef<Worker>(null),
    deja = useRef<string[]>([]),
    possible = courbes(stock) >= 8,
    souhaits = Object.entries(SOUHAITS).filter(([, [, ok]]) => ok(stock));
  const lancer = () => {
    ouvrier.current?.terminate();
    const w = (ouvrier.current = new Recherche());
    setErr('');
    setCherche(true);
    w.onmessage = (e: MessageEvent<Trouvaille[]>) => {
      const l = habiller(e.data, noms);
      deja.current.push(...e.data.map((q) => q.sig));
      setListe(l);
      setCherche(false);
      w.terminate();
    };
    w.onerror = () => {
      setCherche(false);
      setErr(trad`La recherche n’a pas démarré sur cet appareil. Recharge la page, puis réessaie.`);
    };
    w.postMessage({
      stock,
      age,
      place: place ? place.split('x').map(Number) : null,
      avec,
      sauf: deja.current,
    } satisfies Demande);
  };
  useEffect(() => () => ouvrier.current?.terminate(), []);
  const changer =
    <T,>(f: (x: T) => void) =>
    (x: T) => {
      ouvrier.current?.terminate();
      deja.current = [];
      setCherche(false);
      setListe(null);
      f(x);
    };
  if (!possible)
    return (
      <Feuille
        titre={trad`Inventer un circuit`}
        fermer={fermer}
        pied={<button className="gros" onClick={coffrets}>{trad`Ajouter mes coffrets`}</button>}
      >
        <p className="aide">{trad`Il faut au moins 8 courbes pour fermer une boucle, et ton bac en contient ${courbes(stock)}. Ajoute tes coffrets, et on invente des circuits avec tes rails.`}</p>
      </Feuille>
    );
  return (
    <Feuille
      large
      titre={trad`Inventer un circuit`}
      fermer={fermer}
      pied={
        <button className="gros" onClick={lancer} disabled={cherche}>
          {cherche ? trad`Je cherche…` : liste ? trad`D’autres idées` : trad`Inventer avec mes rails`}
        </button>
      }
    >
      <Choix
        titre={trad`Pour qui ?`}
        options={[
          [0, AGES[0]],
          [1, AGES[1]],
          [2, AGES[2]],
        ]}
        v={age}
        set={changer(setAge)}
      />
      <Choix titre={trad`Place au sol`} options={PLACES} v={place} set={changer(setPlace)} />
      {souhaits.length > 0 && (
        <fieldset className="chx">
          <legend>{trad`Je veux absolument`}</legend>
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
              ? trad`Je n’ai plus d’autre idée avec ces choix. Change l’âge ou la place.`
              : trad`Aucun circuit ne tient avec ces choix. Essaie avec plus de place, ou retire un souhait.`}
          </p>
        )}
        {liste && liste.length > 0 && (
          <div className={'grille gp inv' + (cherche ? ' attend' : '')}>
            {liste.map(({ p, c }) => (
              <button
                key={p.id}
                className="tuile"
                disabled={cherche}
                onClick={() =>
                  garder(p) || setErr(trad`Cet appareil n’a plus de place pour enregistrer ce circuit.`)
                }
              >
                <Plan c={c} />
                <strong>{p.nom}</strong>
                <span>{trad`${c.pieces.length} rails, ${c.espace.l} × ${c.espace.p} cm`}</span>
                {atouts(c).length > 0 && <span>{trad`Avec ${atouts(c).join(', ')}`}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </Feuille>
  );
}
