// Toutes les vues de l'application. `v` vient de App.values().
import { Fragment } from 'react';
import Album, { Appareil, Fiche, Formulaire } from './Album.tsx';
import Atelier from './Atelier.tsx';
import Extensions, { Catalogue } from './Extensions.tsx';
import Galerie from './Galerie.tsx';
import Impression from './Impression.tsx';
import Installation, { BoutonInstaller } from './Installation.tsx';
import Invention from './Invention.tsx';
import Langue from './Langue.tsx';
import Liens from './Liens.tsx';
import Occasion from './Occasion.tsx';
import Passage from './Passage.tsx';
import Partage, { LienCasse } from './Partage.tsx';
import Cabine from './Cabine.tsx';
import Mission, { Ages, Ecouter } from './Mission.tsx';
import Telecommande from './Telecommande.tsx';
import Trains from './Trains.tsx';
import type { Vue } from './App.tsx';
import type { Saison as NomSaison } from './saisons.ts';
import { minuscule, trad } from '../shared/langue.ts';

interface Props {
  v: Vue;
}

const DESSINS_SAISON: Record<NomSaison, string> = {
  printemps:
    'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M12 9.500c-3-3-2-6 0-6.500 2 .5 3 3.500 0 6.500M12 14.500c-3 3-2 6 0 6.500 2-.5 3-3.500 0-6.500M9.500 12c-3-3-6-2-6.500 0 .5 2 3.500 3 6.500 0M14.500 12c3-3 6-2 6.500 0-.5 2-3.500 3-6.500 0',
  ete: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19',
  automne: 'M4 20L14 10M6 18C2 9 9 3 21 3c0 12-6 19-15 15',
  hiver:
    'M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500M3 11l3.700-1.500L6 5.500M21 13l-3.700 1.500.7 4M3 13l3.700 1.500-.7 4M21 11l-3.700-1.500.7-4',
};
function Saison({ id, nom, changer }: { id: NomSaison; nom: string; changer: () => void }) {
  return (
    <button
      onClick={changer}
      aria-label={trad`Saison : ${nom}. Changer de saison`}
      title={nom}
      className="imp blanc saison"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={DESSINS_SAISON[id]} />
      </svg>
    </button>
  );
}

// Arrête les trains et le décor. Le choix est gardé sur l'appareil.
function Pause({ on, changer }: { on: boolean; changer: () => void }) {
  const nom = on ? trad`Relancer les animations` : trad`Mettre les animations en pause`;
  return (
    <button onClick={changer} aria-label={nom} title={nom} className="imp blanc pause">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
          d={on ? 'M8 5l11 7-11 7z' : 'M7 5h3v14H7zM14 5h3v14h-3z'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Accueil({ v }: Props) {
  // Bac vide : la pastille devient un bouton pour dire quels coffrets on a.
  const Pastille = v.choisir ? 'button' : 'div';
  return (
    <section
      aria-label={trad`Circuits`}
      data-ecran="home"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.home.o,
        transform: v.home.t,
        visibility: v.home.v,
        transition: `opacity .35s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.home.d}`,
      }}
    >
      <div className="hh">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            fontFamily: 'var(--titre)',
            fontWeight: '400',
            fontSize: '23px',
          }}
        >
          <svg width="40" height="40" viewBox="0 0 100 100" aria-hidden="true">
            <rect width="100" height="100" rx="28" fill="#FF4A2B" />
            <path
              d="M22 27H60A11.500 11.500 0 0 1 60 50H40A11.500 11.500 0 0 0 40 73H70"
              fill="none"
              stroke="#fff"
              strokeWidth="15"
            />
            <circle cx="79" cy="73" r="7" fill="#fff" />
            <path
              d="M22 27H60A11.500 11.500 0 0 1 60 50H40A11.500 11.500 0 0 0 40 73H70"
              fill="none"
              stroke="#FF4A2B"
              strokeWidth="2.500"
            />
          </svg>
          <span>Tortillard</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={v.printAll} aria-label={trad`Imprimer des circuits`} className="imp">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z" />
            </svg>
          </button>
          <button
            onClick={v.inventer}
            aria-label={trad`Inventer un circuit`}
            style={{
              pointerEvents: 'auto',
              height: '46px',
              padding: '0 13px',
              borderRadius: '23px',
              backgroundColor: 'var(--encre)',
              color: 'var(--blanc)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '15px',
              fontWeight: '700',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFD02E"
              strokeWidth="2.500"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{
                transform: `rotate(${v.diceR}deg)`,
                transition: 'transform .7s cubic-bezier(.3,1.5,.5,1)',
              }}
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <path d="M8.500 8.500h.01M15.500 15.500h.01M15.500 8.500h.01M8.500 15.500h.01" />
            </svg>
            <span className="lbl inventer">{trad`Inventer`}</span>
          </button>
        </div>
      </div>
      <div className="ht">
        <h1
          data-titre
          tabIndex={-1}
          style={{
            margin: '0',
            fontFamily: 'var(--titre)',
            fontWeight: '400',
            lineHeight: '.92',
            letterSpacing: '-.5px',
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
            transformOrigin: '0 100%',
            animation: `${v.titleAnim} .6s cubic-bezier(.2,1.2,.3,1) backwards`,
          }}
        >
          {v.c.title}
        </h1>
        <Pastille
          onClick={v.choisir || undefined}
          style={{
            pointerEvents: v.choisir ? 'auto' : 'none',
            minHeight: v.choisir ? '44px' : undefined,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '16px',
            padding: '8px 14px 8px 9px',
            borderRadius: '20px',
            backgroundColor: 'var(--blanc)',
            color: 'var(--encre)',
            fontSize: '15px',
            fontWeight: '700',
            animation: `${v.titleAnim} .7s cubic-bezier(.2,1.2,.3,1) backwards`,
          }}
        >
          <span
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              backgroundColor: v.okBg,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke={v.okFg}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={v.okIcon} />
            </svg>
          </span>
          {v.okText}
        </Pastille>
        <span className="reglages">
          <Saison {...v.saison} />
          <Pause {...v.pause} />
        </span>
      </div>
      <div className="hb">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={v.prev} aria-label={trad`Circuit précédent`} className="rb">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button className="tousc" onClick={v.openGalerie}>
            <span>{v.meta}</span>
            <b>{trad`${v.rang}, voir tous`}</b>
          </button>
          <button onClick={v.next} aria-label={trad`Circuit suivant`} className="rb">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="accueil-actions">
          <button
            onClick={v.openDetail}
            style={{
              pointerEvents: 'auto',
              flex: '1',
              height: '62px',
              borderRadius: '31px',
              backgroundColor: v.btnBg,
              color: 'var(--encre)',
              fontSize: '19px',
              fontWeight: '800',
              boxShadow: '0 6px 0 var(--encre)',
              transition: 'background-color .6s, transform .18s',
            }}
          >{trad`Voir ce circuit`}</button>
          <button className="construire" onClick={v.construire}>{trad`Construire`}</button>
        </div>
      </div>
      <div className="hs sc">
        {v.strip.map((k, index) => (
          <Fragment key={index}>
            <button
              onClick={k.go}
              aria-pressed={k.cur}
              style={{
                flex: 'none',
                width: '172px',
                height: '138px',
                padding: '12px 14px',
                borderRadius: '28px',
                backgroundColor: k.bg,
                color: k.fg,
                border: `4px solid ${k.ring}`,
                boxShadow: '0 0 0 4px var(--blanc)',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transform: `translateY(${k.y}px)`,
              }}
            >
              <svg width="100%" height="52" viewBox={k.vb} aria-hidden="true">
                <path d={k.d} fill="none" stroke="#8A5428" strokeWidth="56" strokeLinejoin="round" />
                <path d={k.d} fill="none" stroke="#F0C48C" strokeWidth="40" strokeLinejoin="round" />
              </svg>
              <span>
                <strong style={{ display: 'block', fontSize: '15px', fontWeight: '800', lineHeight: '1.15' }}>
                  {k.n}
                </strong>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>{k.ok}</span>
              </span>
            </button>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

function Detail({ v }: Props) {
  return (
    <section
      aria-label={trad`Détail du circuit`}
      data-ecran="detail"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.detail.o,
        visibility: v.detail.v,
        transition: `opacity .3s, visibility 0s linear ${v.detail.d}`,
      }}
    >
      <div className="dh">
        <button onClick={v.goHome} aria-label={trad`Retour aux circuits`} className="rb">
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
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div
          style={{
            pointerEvents: 'auto',
            position: 'relative',
            display: 'flex',
            backgroundColor: 'var(--blanc)',
            borderRadius: '26px',
            padding: '4px',
            color: 'var(--encre)',
            fontSize: '15px',
            fontWeight: '700',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: '4px',
              top: '4px',
              width: '78px',
              height: '44px',
              borderRadius: '22px',
              backgroundColor: 'var(--encre)',
              transform: `translateX(${v.viewX}px)`,
              transition: 'transform .45s cubic-bezier(.2,1,.3,1)',
            }}
          />
          <button
            onClick={v.view3d}
            aria-pressed={v.is3d}
            style={{ position: 'relative', width: '78px', height: '44px', color: v.v3 }}
          >{trad`Relief`}</button>
          <button
            onClick={v.viewPlan}
            aria-pressed={v.isPlan}
            style={{ position: 'relative', width: '78px', height: '44px', color: v.vp }}
          >{trad`Plan`}</button>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {v.modifier && (
            <button onClick={v.modifier} aria-label={trad`Modifier mon circuit`} className="imp blanc">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4" />
              </svg>
            </button>
          )}
          <button onClick={v.printOne} aria-label={trad`Imprimer ce circuit`} className="imp blanc">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z" />
            </svg>
          </button>
        </div>
        <Pause {...v.pause} />
      </div>
      <div className="ds" style={{ transform: v.detail.t }}>
        <div
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}
        >
          <h2
            data-titre
            tabIndex={-1}
            style={{
              margin: '0',
              fontFamily: 'var(--titre)',
              fontWeight: '400',
              fontSize: v.c.flat.length > 24 ? '20px' : v.c.flat.length > 18 ? '24px' : '29px',
              lineHeight: '1.05',
            }}
          >
            {v.c.flat}
          </h2>
          <span style={{ flex: 'none', fontSize: '15px', color: 'var(--gris)' }}>{v.c.age}</span>
        </div>
        <p className="esp">{v.place}</p>
        {v.recu && (
          <div className={'recu' + (v.recu.manque ? ' manque' : '')}>
            {v.recu.coffrets ? (
              <button className="qc" onClick={v.recu.coffrets}>
                {v.recu.texte}
              </button>
            ) : (
              <span role="status">{v.recu.texte}</span>
            )}
            {v.recu.garder && <button onClick={v.recu.garder}>{trad`Garder`}</button>}
          </div>
        )}
        <div
          style={{ display: 'flex', gap: '22px', marginTop: '8px', borderBottom: '2px solid var(--lilas-2)' }}
        >
          <button
            onClick={v.tabP}
            aria-pressed={v.isP}
            style={{
              height: '44px',
              fontSize: '16px',
              fontWeight: '700',
              color: v.tpC,
              boxShadow: `0 ${v.tpB}px 0 var(--rouge)`,
            }}
          >{trad`Pièces`}</button>
          <button
            onClick={v.tabM}
            aria-pressed={v.isM}
            style={{
              height: '44px',
              fontSize: '16px',
              fontWeight: '700',
              color: v.tmC,
              boxShadow: `0 ${v.tmB}px 0 var(--rouge)`,
            }}
          >{trad`Missions à jouer`}</button>
        </div>
        {v.isP && (
          <>
            <div
              className="sc dl"
              tabIndex={0}
              role="group"
              aria-label={trad`Pièces du circuit`}
              style={{ gridTemplateColumns: `repeat(${v.cols}, minmax(0, 1fr))` }}
            >
              {v.need.map((p, index) => (
                <Fragment key={index}>
                  <div
                    style={{
                      position: 'relative',
                      height: `${v.cardH}px`,
                      padding: '7px 6px',
                      borderRadius: '20px',
                      backgroundColor: p.bg,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'center',
                      fontSize: '13px',
                      lineHeight: '1.15',
                      animation: `ttPop .5s ${p.dl}s backwards`,
                    }}
                  >
                    {p.rail && (
                      <>
                        <svg width="86%" height={v.svgH} viewBox={p.vb} aria-hidden="true">
                          <path d={p.d} fill="none" stroke="#C48A4C" strokeWidth="44" />
                          <path d={p.d} fill="none" stroke={p.wo} strokeWidth="38" />
                          <path d={p.d} fill="none" stroke="#B0763B" strokeWidth="30" />
                          <path d={p.d} fill="none" stroke={p.wo} strokeWidth="19" />
                          <path d={p.pa} fill="#77718A" />
                          <path d={p.pb} fill="#2E9BE6" />
                        </svg>
                      </>
                    )}
                    <span>{p.n}</span>
                    <strong style={{ fontSize: '14px', fontWeight: '800', color: p.fg }}>{p.t}</strong>
                  </div>
                </Fragment>
              ))}
            </div>
          </>
        )}
        {v.isM && (
          <>
            <div className="dl mi">
              <Ages v={v.mission} />
              <div
                style={{
                  flex: '1',
                  padding: '14px 16px',
                  borderRadius: '22px',
                  backgroundColor: 'var(--rose)',
                  animation: `${v.missAnim} .45s cubic-bezier(.2,1.2,.3,1) backwards`,
                }}
              >
                <strong style={{ display: 'block', fontSize: '17px', fontWeight: '800' }}>
                  {v.mission.titre}
                </strong>
                <span
                  style={{
                    fontSize: '15px',
                    fontWeight: '500',
                    lineHeight: '1.35',
                    display: 'block',
                    marginTop: '3px',
                  }}
                >
                  {v.mission.texte}
                </span>
                <Ecouter v={v.mission} />
              </div>
            </div>
          </>
        )}
        <div className="da">
          {v.isP && (
            <button className="gros jaune" onClick={v.jouer}>
              {trad`Faire rouler`}
            </button>
          )}
          <button className="gros" onClick={v.isM ? v.jouerMission : v.startBuild}>
            {v.isM ? trad`Jouer la mission` : v.buildLabel}
          </button>
          <button className="par" onClick={v.partager} aria-label={trad`Partager ce circuit`}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 15V3M8 7l4-4 4 4M8 11H5v10h14V11h-3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

function Montage({ v }: Props) {
  return (
    <section
      aria-label={trad`Montage guidé`}
      data-ecran="build"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.build.o,
        visibility: v.build.v,
        transition: `opacity .3s, visibility 0s linear ${v.build.d}`,
      }}
    >
      <div className="em">
        <button onClick={v.openDetail} aria-label={trad`Quitter le montage`} className="rb">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.200"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <div
          style={{
            position: 'relative',
            flex: '1',
            height: '16px',
            borderRadius: '8px',
            backgroundColor: 'var(--blanc)',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: '3px',
              top: '3px',
              height: '10px',
              width: `${v.prog}%`,
              minWidth: '10px',
              borderRadius: '5px',
              backgroundColor: 'var(--rouge)',
              transition: 'width .6s cubic-bezier(.2,1,.3,1)',
            }}
          />
        </div>
        <span style={{ flex: 'none', fontWeight: '800', fontSize: '17px' }}>{v.stepOf}</span>
      </div>
      <div className="cd" style={{ transform: v.build.t }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              flex: 'none',
              width: '124px',
              height: '112px',
              borderRadius: '26px',
              backgroundColor: 'var(--jaune)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg
              width="104"
              height="88"
              viewBox={v.st.vb}
              aria-hidden="true"
              style={{ animation: `${v.stepAnim} .5s cubic-bezier(.2,1.3,.3,1) backwards` }}
            >
              <path d={v.st.d} fill="none" stroke="#A86D33" strokeWidth="44" />
              <path d={v.st.d} fill="none" stroke="#F6D09F" strokeWidth="38" />
              <path d={v.st.d} fill="none" stroke="#B0763B" strokeWidth="30" />
              <path d={v.st.d} fill="none" stroke="#F6D09F" strokeWidth="19" />
              <path d={v.st.pa} fill="#77718A" />
              <path d={v.st.pb} fill="#2E9BE6" />
            </svg>
          </div>
          <div style={{ minWidth: '0' }}>
            <div
              style={{
                fontFamily: 'var(--titre)',
                fontWeight: '400',
                fontSize: '46px',
                lineHeight: '1',
                animation: `${v.stepAnim} .5s cubic-bezier(.2,1.3,.3,1) backwards`,
              }}
            >
              {v.st.q}
            </div>
            <h2
              data-titre
              tabIndex={-1}
              style={{ fontSize: '19px', fontWeight: '800', lineHeight: '1.15', margin: '4px 0 0' }}
            >
              {v.st.n}
            </h2>
            <div style={{ fontSize: '15px', fontWeight: '500', color: 'var(--gris)', marginTop: '3px' }}>
              {v.st.h}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={v.stepBack}
            aria-label={trad`Étape précédente`}
            style={{
              flex: 'none',
              width: '64px',
              height: '64px',
              borderRadius: '32px',
              backgroundColor: 'var(--lilas-2)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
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
              <path d="M9 7H15a5 5 0 0 1 0 10H8M9 7l4-4M9 7l4 4" />
            </svg>
          </button>
          <button
            data-n="1"
            onClick={v.stepNext}
            style={{
              flex: '1',
              height: '64px',
              borderRadius: '32px',
              backgroundColor: 'var(--rouge)',
              fontSize: '21px',
              fontWeight: '800',
              boxShadow: '0 5px 0 var(--encre)',
            }}
          >
            {v.nextLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

function Jeu({ v }: Props) {
  return (
    <section
      aria-label={trad`Faire rouler le train`}
      data-ecran="play"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.play.o,
        visibility: v.play.v,
        transition: `opacity .3s, visibility 0s linear ${v.play.d}`,
      }}
    >
      <div className="ej">
        <h2
          data-titre
          tabIndex={-1}
          style={{
            margin: '6px 0 0',
            fontFamily: 'var(--titre)',
            fontWeight: '400',
            lineHeight: '.92',
            opacity: v.playTitle,
            transition: 'opacity .3s',
            animation: `${v.playAnim} .7s cubic-bezier(.2,1.2,.3,1) backwards`,
          }}
        >
          {trad`En`}
          <br />
          {trad`voiture !`}
        </h2>
        <div className="ej-b">
          <button
            className="bord"
            style={{ backgroundColor: v.btnBg }}
            aria-label={trad`Monter à bord du train`}
            onClick={v.monter}
          >{trad`À bord !`}</button>
          <button onClick={v.album.photographier}>
            <Appareil />
            {trad`Photo`}
          </button>
          <button onClick={v.goHome}>{trad`Terminer`}</button>
        </div>
      </div>
      <div className={'cd jeu sc ' + v.panneau} style={{ transform: v.play.t }}>
        <div className="jeu-o">
          <button onClick={v.voirMission} aria-pressed={v.panneau === 'mission'}>{trad`Mission`}</button>
          <button onClick={v.voirTrain} aria-pressed={v.panneau === 'train'}>{trad`Train`}</button>
          <button
            className="bord"
            onClick={v.monter}
            aria-label={trad`Monter à bord du train`}
          >{trad`À bord !`}</button>
        </div>
        <Mission v={v.mission} />
        <div className="jeu-t">
          <Telecommande v={v.trains} />
          <div className="vit">
            <label htmlFor="tt-speed">{trad`Vitesse`}</label>
            <input id="tt-speed" type="range" min="0" max="100" value={v.speed} onChange={v.setSpeed} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Bac({ v }: Props) {
  return (
    <section
      aria-label={trad`Mon bac`}
      data-ecran="bac"
      className="sc bc"
      style={{
        opacity: v.bac.o,
        transform: v.bac.t,
        visibility: v.bac.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.bac.d}`,
      }}
    >
      <div className="b1">
        <h2
          data-titre
          tabIndex={-1}
          style={{ margin: '0', fontSize: '18px', fontWeight: '800' }}
        >{trad`Mon bac`}</h2>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', marginTop: '4px' }}>
          <div
            role="img"
            aria-label={trad`${v.total} rails`}
            style={{
              display: 'flex',
              flex: 'none',
              height: '112px',
              overflow: 'hidden',
              fontFamily: 'var(--titre)',
              fontWeight: '400',
              fontSize: '120px',
              lineHeight: '112px',
            }}
          >
            {v.digits.map((g, index) => (
              <Fragment key={index}>
                <span
                  aria-hidden="true"
                  style={{
                    display: 'block',
                    flex: 'none',
                    width: '80px',
                    textAlign: 'center',
                    whiteSpace: 'pre-line',
                    transform: `translateY(${g.y}px)`,
                    transition: 'transform .9s cubic-bezier(.2,1.2,.3,1)',
                  }}
                >
                  {g.col}
                </span>
              </Fragment>
            ))}
          </div>
          <div style={{ paddingBottom: '14px', fontSize: '18px', fontWeight: '700', lineHeight: '1.2' }}>
            {trad`rails,`}
            <br />
            {v.feasible}
          </div>
        </div>
        <BoutonInstaller installer={v.installer} />
      </div>
      <div className="b2 sc">
        <Extensions {...v.sets} pieces={v.stock.filter((p) => p.speciale)} />
        <Occasion {...v.occ} />
        <h3 className="tt3">{trad`Mes rails, tout compris`}</h3>
        <div className="bg">
          {v.stock
            .filter((p) => !p.speciale || p.q)
            .map((p) => (
              <Fragment key={p.k}>
                <div
                  style={{
                    padding: '14px 10px 10px',
                    borderRadius: '24px',
                    backgroundColor: 'var(--lilas)',
                    textAlign: 'center',
                  }}
                >
                  <svg width="110" height="62" viewBox={p.vb} aria-hidden="true">
                    <path d={p.d} fill="none" stroke="#C48A4C" strokeWidth="44" />
                    <path d={p.d} fill="none" stroke={p.wo} strokeWidth="38" />
                    <path d={p.d} fill="none" stroke="#B0763B" strokeWidth="30" />
                    <path d={p.d} fill="none" stroke={p.wo} strokeWidth="19" />
                    <path d={p.pa} fill="#77718A" />
                    <path d={p.pb} fill="#2E9BE6" />
                  </svg>
                  <div style={{ fontSize: '14px', fontWeight: '700', margin: '4px 0 6px' }}>{p.n}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      onClick={p.minus}
                      aria-label={p.lm}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--blanc)',
                        fontSize: '24px',
                        fontWeight: '700',
                      }}
                    >
                      −
                    </button>
                    <strong
                      style={{
                        fontFamily: 'var(--titre)',
                        fontWeight: '400',
                        fontSize: '26px',
                      }}
                    >
                      {p.q}
                    </strong>
                    <button
                      onClick={p.plus}
                      aria-label={p.lp}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--blanc)',
                        fontSize: '24px',
                        fontWeight: '700',
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </Fragment>
            ))}
        </div>
        {v.stock.some((p) => p.speciale && !p.sert && p.q) && (
          <p
            className="aide"
            style={{ marginTop: '14px' }}
          >{trad`Pas encore utilisé dans nos circuits : ${v.stock
            .filter((p) => p.speciale && !p.sert && p.q)
            .map((p) => minuscule(p.n))
            .join(', ')}.`}</p>
        )}
        <Langue />
        <Liens />
      </div>
    </section>
  );
}

function Navigation({ v }: Props) {
  return (
    <nav
      aria-label={trad`Navigation`}
      className="nv"
      style={{
        transform: v.navT,
        visibility: v.navV,
        transition: `transform .55s cubic-bezier(.2,1,.3,1), visibility 0s linear ${v.navD}`,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: '6px',
          top: '6px',
          width: 'calc(25% - 3px)',
          height: '54px',
          borderRadius: '27px',
          backgroundColor: 'var(--encre)',
          transform: `translateX(${v.navX}%)`,
          transition: 'transform .5s cubic-bezier(.2,1,.3,1)',
        }}
      />
      {v.tabs.map((t, index) => (
        <Fragment key={index}>
          <button
            onClick={t.go}
            aria-current={t.cur}
            style={{
              position: 'relative',
              width: '25%',
              height: '54px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1px',
              fontSize: '13px',
              lineHeight: '1.2',
              fontWeight: '700',
              color: t.fg,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.600"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={t.ic} />
            </svg>
            {t.n}
          </button>
        </Fragment>
      ))}
    </nav>
  );
}

function Ouverture({ v }: Props) {
  return (
    <section
      aria-label={trad`Accueil`}
      data-ecran="splash"
      style={{
        position: 'absolute',
        inset: '0',
        backgroundColor: 'var(--rouge)',
        color: 'var(--blanc)',
        overflow: 'hidden',
        borderRadius: `0 0 ${v.splashR}px ${v.splashR}px`,
        transform: v.splash.t,
        visibility: v.splash.v,
        transition: `transform .85s cubic-bezier(.7,0,.2,1), border-radius .5s, visibility 0s linear ${v.splash.d}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '0',
          top: '0',
          width: '390px',
          height: '600px',
          transformOrigin: '0 0',
          transform: `translate(${v.spX}px, ${v.spY}px) scale(${v.spK})`,
        }}
      >
        <svg
          width="390"
          height="600"
          viewBox="0 0 390 600"
          aria-hidden="true"
          style={{ position: 'absolute', left: '0', top: '0', overflow: 'visible' }}
        >
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H2400"
            fill="none"
            stroke="#B92A12"
            strokeWidth="42"
            transform="translate(0 7)"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H2400"
            fill="none"
            stroke="#EFC189"
            strokeWidth="42"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H2400"
            fill="none"
            stroke="#B0763B"
            strokeWidth="30"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H2400"
            fill="none"
            stroke="#EFC189"
            strokeWidth="19"
          />
          <path
            d="M-374 193v42M-258 193v42M-142 193v42M-26 193v42M90 193v42M206 193v42M282 193v42M190 349v42M282 349v42M108 349v42M108 505v42M224 505v42M320 505v42M436 505v42M552 505v42M668 505v42M784 505v42M339 292h42M9 448h42"
            stroke="#A86D33"
            strokeWidth="3"
          />
        </svg>
        <h1
          aria-label="Tortillard"
          style={{
            position: 'absolute',
            left: '24px',
            top: '62px',
            margin: '0',
            width: '342px',
            fontFamily: 'var(--titre)',
            fontWeight: '400',
            fontSize: '128px',
            lineHeight: '156px',
            letterSpacing: '-2px',
          }}
        >
          <span style={{ display: 'block', animation: 'ttUp .7s .1s cubic-bezier(.2,1.3,.3,1) backwards' }}>
            Tor
          </span>
          <span
            style={{
              display: 'block',
              textAlign: 'right',
              paddingRight: '48px',
              animation: 'ttUp .7s .22s cubic-bezier(.2,1.3,.3,1) backwards',
            }}
          >
            til
          </span>
          <span
            style={{
              display: 'block',
              paddingLeft: '58px',
              animation: 'ttUp .7s .34s cubic-bezier(.2,1.3,.3,1) backwards',
            }}
          >
            lard
          </span>
        </h1>
        <Passage trains={v.defile} x0={v.spG} x1={v.spD} fixe={v.pause.on} />
      </div>
      <Pause {...v.pause} />
      <Langue />
      <div className="sp" style={{ bottom: v.spB }}>
        <p
          style={{
            margin: '0 0 20px',
            fontWeight: '700',
            lineHeight: '1.25',
            color: 'var(--encre)',
          }}
        >{trad`Vide le bac de rails sur le tapis. On te trouve un circuit qui se referme.`}</p>
        <button
          onClick={v.enter}
          style={{
            width: '100%',
            height: '66px',
            borderRadius: '33px',
            backgroundColor: 'var(--jaune)',
            color: 'var(--encre)',
            fontSize: '21px',
            fontWeight: '800',
            boxShadow: '0 6px 0 var(--encre)',
          }}
        >{trad`C’est parti`}</button>
        <BoutonInstaller installer={v.installer} />
      </div>
    </section>
  );
}

export default function View({ v }: Props) {
  return (
    <main
      className="tt"
      style={{
        position: 'relative',
        width: '100%',
        height: v.rootH,
        overflow: 'clip',
        backgroundColor: v.c.bg,
        color: v.c.fg,
        fontFamily: "Figtree, 'Segoe UI', sans-serif",
        fontSize: '16px',
        lineHeight: '1.4',
        fontWeight: '600',
        transition: 'background-color .7s cubic-bezier(.2,.8,.2,1), color .5s',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <canvas
        ref={v.cv}
        width="780"
        height="1688"
        role="img"
        aria-label={v.sceneLabel}
        style={{ position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' }}
      />
      <div inert={!!v.atelier} style={{ display: 'contents' }}>
        <div
          onPointerDown={v.down}
          onPointerMove={v.move}
          onPointerUp={v.up}
          onPointerCancel={v.up}
          style={{ position: 'absolute', inset: '0', touchAction: 'pinch-zoom', cursor: 'grab' }}
        />

        <Accueil v={v} />

        <Detail v={v} />

        <Montage v={v} />

        <Jeu v={v} />

        {v.cabine && <Cabine v={v} />}

        <Bac v={v} />

        <Trains v={v} />

        <Album v={v} />

        <Navigation v={v} />

        <Ouverture v={v} />
      </div>
      <p className="lu" role="status">
        {v.annonce}
      </p>
      {v.atelier && <Atelier v={v.atelier} />}
      {v.print && <Impression v={v} print={v.print} />}
      {v.galerie && <Galerie v={v.galerie} />}
      {v.invention && <Invention v={v.invention} />}
      {v.partage && <Partage {...v.partage} />}
      {v.album.fiche && <Fiche v={v.album.fiche} />}
      {v.album.form && <Formulaire key={v.album.form.depart.id} v={v.album.form} />}
      {v.casse && <LienCasse {...v.casse} />}
      {v.accueil && <Catalogue {...v.accueil} />}

      {v.aideInst && <Installation {...v.aideInst} />}
    </main>
  );
}
