// Toutes les vues de l'application. `v` vient de App.values().
import { Fragment } from 'react';

function Accueil({ v }) {
  return (
    <section
      aria-label="Circuits"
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
      <div
        className="hh"
        style={{
          position: 'absolute',
          left: '22px',
          right: '22px',
          top: '26px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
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
        <button
          onClick={v.shuffle}
          style={{
            pointerEvents: 'auto',
            height: '46px',
            padding: '0 16px 0 13px',
            borderRadius: '23px',
            backgroundColor: '#2A1036',
            color: '#fff',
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
          Au hasard
        </button>
      </div>
      <div className="ht" style={{ position: 'absolute', left: '22px', right: '22px', top: '92px' }}>
        <h1
          style={{
            margin: '0',
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
            fontWeight: '400',
            fontSize: '58px',
            lineHeight: '.92',
            letterSpacing: '-.5px',
            whiteSpace: 'pre-line',
            transformOrigin: '0 100%',
            animation: `${v.titleAnim} .6s cubic-bezier(.2,1.2,.3,1) backwards`,
          }}
        >
          {v.c.title}
        </h1>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '16px',
            padding: '8px 14px 8px 9px',
            borderRadius: '20px',
            backgroundColor: '#fff',
            color: '#2A1036',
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
        </div>
      </div>
      <div
        className="hb"
        style={{
          position: 'absolute',
          left: '22px',
          right: '22px',
          bottom: '104px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={v.prev}
            aria-label="Circuit précédent"
            style={{
              pointerEvents: 'auto',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              backgroundColor: '#fff',
              color: '#2A1036',
              display: 'grid',
              placeItems: 'center',
            }}
          >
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
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 18px 9px',
              borderRadius: '24px',
              backgroundColor: '#fff',
              color: '#2A1036',
            }}
          >
            <div style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.2' }}>{v.meta}</div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {v.dots.map((d, index) => (
                <Fragment key={index}>
                  <span
                    style={{
                      height: '8px',
                      width: `${d.w}px`,
                      borderRadius: '4px',
                      backgroundColor: '#2A1036',
                      opacity: d.o,
                      transition: 'width .45s cubic-bezier(.3,1.5,.5,1), opacity .3s',
                    }}
                  />
                </Fragment>
              ))}
            </div>
          </div>
          <button
            onClick={v.next}
            aria-label="Circuit suivant"
            style={{
              pointerEvents: 'auto',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              backgroundColor: '#fff',
              color: '#2A1036',
              display: 'grid',
              placeItems: 'center',
            }}
          >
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
        <button
          onClick={v.openDetail}
          style={{
            pointerEvents: 'auto',
            height: '62px',
            borderRadius: '31px',
            backgroundColor: v.btnBg,
            color: '#2A1036',
            fontSize: '19px',
            fontWeight: '800',
            boxShadow: '0 6px 0 #2A1036',
            transition: 'background-color .6s, transform .18s',
          }}
        >
          Voir ce circuit
        </button>
      </div>
      <div
        className="hs sc"
        style={{
          pointerEvents: 'auto',
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          padding: '20px 40px 26px',
          display: 'none',
          gap: '14px',
          overflowX: 'auto',
        }}
      >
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
                boxShadow: '0 0 0 4px #ffffff',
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

function Detail({ v }) {
  return (
    <section
      aria-label="Détail du circuit"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.detail.o,
        visibility: v.detail.v,
        transition: `opacity .3s, visibility 0s linear ${v.detail.d}`,
      }}
    >
      <div
        className="dh"
        style={{
          position: 'absolute',
          left: '20px',
          right: '20px',
          top: '26px',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <button
          onClick={v.goHome}
          aria-label="Retour aux circuits"
          style={{
            pointerEvents: 'auto',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#fff',
            color: '#2A1036',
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
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div
          style={{
            pointerEvents: 'auto',
            position: 'relative',
            display: 'flex',
            backgroundColor: '#fff',
            borderRadius: '24px',
            padding: '4px',
            color: '#2A1036',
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
              height: '40px',
              borderRadius: '20px',
              backgroundColor: '#2A1036',
              transform: `translateX(${v.viewX}px)`,
              transition: 'transform .45s cubic-bezier(.3,1.4,.5,1)',
            }}
          />
          <button
            onClick={v.view3d}
            aria-pressed={v.is3d}
            style={{ position: 'relative', width: '78px', height: '40px', color: v.v3 }}
          >
            Relief
          </button>
          <button
            onClick={v.viewPlan}
            aria-pressed={v.isPlan}
            style={{ position: 'relative', width: '78px', height: '40px', color: v.vp }}
          >
            Plan
          </button>
        </div>
      </div>
      <div
        className="ds"
        style={{
          pointerEvents: 'auto',
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          height: '404px',
          padding: '24px 22px 0',
          borderRadius: '38px 38px 0 0',
          backgroundColor: '#fff',
          color: '#2A1036',
          transform: v.detail.t,
          transition: 'transform .65s cubic-bezier(.2,1,.3,1)',
        }}
      >
        <div
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '10px' }}
        >
          <h2
            style={{
              margin: '0',
              fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
              fontWeight: '400',
              fontSize: '29px',
              lineHeight: '1.05',
            }}
          >
            {v.c.flat}
          </h2>
          <span style={{ flex: 'none', fontSize: '15px', color: '#6B5676' }}>{v.c.age}</span>
        </div>
        <div style={{ display: 'flex', gap: '22px', marginTop: '8px', borderBottom: '2px solid #EFE7F4' }}>
          <button
            onClick={v.tabP}
            aria-pressed={v.isP}
            style={{
              height: '44px',
              fontSize: '16px',
              fontWeight: '700',
              color: v.tpC,
              boxShadow: `0 ${v.tpB}px 0 #FF4A2B`,
            }}
          >
            Pièces
          </button>
          <button
            onClick={v.tabM}
            aria-pressed={v.isM}
            style={{
              height: '44px',
              fontSize: '16px',
              fontWeight: '700',
              color: v.tmC,
              boxShadow: `0 ${v.tmB}px 0 #FF4A2B`,
            }}
          >
            Missions à jouer
          </button>
        </div>
        {v.isP && (
          <>
            <div
              className="sc dl"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${v.cols}, minmax(0, 1fr))`,
                gap: '8px',
                height: '214px',
                padding: '12px 0',
                alignContent: 'start',
              }}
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
            <div
              className="dl"
              style={{
                height: '214px',
                padding: '14px 0 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', gap: '8px' }}>
                {v.ages.map((a, index) => (
                  <Fragment key={index}>
                    <button
                      onClick={a.pick}
                      aria-pressed={a.on}
                      style={{
                        flex: '1',
                        height: '44px',
                        borderRadius: '22px',
                        fontSize: '15px',
                        fontWeight: '700',
                        backgroundColor: a.bg,
                        color: a.fg,
                      }}
                    >
                      {a.n}
                    </button>
                  </Fragment>
                ))}
              </div>
              <div
                style={{
                  flex: '1',
                  padding: '14px 16px',
                  borderRadius: '22px',
                  backgroundColor: '#FFC2E2',
                  animation: `${v.missAnim} .45s cubic-bezier(.2,1.2,.3,1) backwards`,
                }}
              >
                <strong style={{ display: 'block', fontSize: '17px', fontWeight: '800' }}>{v.mTitle}</strong>
                <span
                  style={{
                    fontSize: '15px',
                    fontWeight: '500',
                    lineHeight: '1.35',
                    display: 'block',
                    marginTop: '3px',
                  }}
                >
                  {v.mText}
                </span>
              </div>
            </div>
          </>
        )}
        <button
          onClick={v.startBuild}
          style={{
            width: '100%',
            height: '60px',
            borderRadius: '30px',
            backgroundColor: '#FF4A2B',
            color: '#2A1036',
            fontSize: '19px',
            fontWeight: '800',
            boxShadow: '0 5px 0 #2A1036',
          }}
        >
          {v.buildLabel}
        </button>
      </div>
    </section>
  );
}

function Montage({ v }) {
  return (
    <section
      aria-label="Montage guidé"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.build.o,
        visibility: v.build.v,
        transition: `opacity .3s, visibility 0s linear ${v.build.d}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '20px',
          right: '20px',
          top: '26px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        <button
          onClick={v.openDetail}
          aria-label="Quitter le montage"
          style={{
            pointerEvents: 'auto',
            flex: 'none',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#fff',
            color: '#2A1036',
            display: 'grid',
            placeItems: 'center',
          }}
        >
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
            backgroundColor: '#fff',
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
              backgroundColor: '#FF4A2B',
              transition: 'width .6s cubic-bezier(.3,1.3,.5,1)',
            }}
          />
        </div>
        <span style={{ flex: 'none', fontWeight: '800', fontSize: '17px' }}>{v.stepOf}</span>
      </div>
      <div
        className="cd"
        style={{
          pointerEvents: 'auto',
          position: 'absolute',
          left: '14px',
          right: '14px',
          bottom: '16px',
          padding: '20px',
          borderRadius: '36px',
          backgroundColor: '#fff',
          color: '#2A1036',
          transform: v.build.t,
          transition: 'transform .65s cubic-bezier(.2,1,.3,1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              flex: 'none',
              width: '124px',
              height: '112px',
              borderRadius: '26px',
              backgroundColor: '#FFD02E',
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
                fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
                fontWeight: '400',
                fontSize: '46px',
                lineHeight: '1',
                animation: `${v.stepAnim} .5s cubic-bezier(.2,1.3,.3,1) backwards`,
              }}
            >
              {v.st.q}
            </div>
            <div style={{ fontSize: '19px', fontWeight: '800', lineHeight: '1.15', marginTop: '4px' }}>
              {v.st.n}
            </div>
            <div style={{ fontSize: '15px', fontWeight: '500', color: '#6B5676', marginTop: '3px' }}>
              {v.st.h}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={v.stepBack}
            aria-label="Étape précédente"
            style={{
              flex: 'none',
              width: '64px',
              height: '64px',
              borderRadius: '32px',
              backgroundColor: '#EFE7F4',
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
              backgroundColor: '#FF4A2B',
              fontSize: '21px',
              fontWeight: '800',
              boxShadow: '0 5px 0 #2A1036',
            }}
          >
            {v.nextLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

function Jeu({ v }) {
  return (
    <section
      aria-label="Faire rouler le train"
      style={{
        position: 'absolute',
        inset: '0',
        pointerEvents: 'none',
        opacity: v.play.o,
        visibility: v.play.v,
        transition: `opacity .3s, visibility 0s linear ${v.play.d}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '22px',
          right: '22px',
          top: '26px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <h2
          style={{
            margin: '6px 0 0',
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
            fontWeight: '400',
            fontSize: '52px',
            lineHeight: '.92',
            opacity: v.playTitle,
            transition: 'opacity .3s',
            animation: `${v.playAnim} .7s cubic-bezier(.2,1.2,.3,1) backwards`,
          }}
        >
          En
          <br />
          voiture !
        </h2>
        <button
          onClick={v.goHome}
          style={{
            pointerEvents: 'auto',
            height: '48px',
            padding: '0 18px',
            borderRadius: '24px',
            backgroundColor: '#fff',
            color: '#2A1036',
            fontWeight: '700',
          }}
        >
          Terminer
        </button>
      </div>
      <div
        className="cd"
        style={{
          pointerEvents: 'auto',
          position: 'absolute',
          left: '14px',
          right: '14px',
          bottom: '16px',
          padding: '18px 20px 20px',
          borderRadius: '36px',
          backgroundColor: '#fff',
          color: '#2A1036',
          transform: v.play.t,
          transition: 'transform .65s cubic-bezier(.2,1,.3,1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '12px',
            padding: '12px 14px',
            borderRadius: '22px',
            backgroundColor: '#FFC2E2',
            fontSize: '15px',
            lineHeight: '1.3',
          }}
        >
          <span>
            <strong style={{ fontWeight: '800' }}>{v.mTitle}. </strong>
            <span style={{ fontWeight: '500' }}>{v.mText}</span>
          </span>
        </div>
        <label
          for="tt-speed"
          style={{ display: 'block', marginTop: '12px', fontSize: '15px', fontWeight: '700' }}
        >
          Vitesse
        </label>
        <input id="tt-speed" type="range" min="0" max="100" value={v.speed} onChange={v.setSpeed} />
        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          <button
            onClick={v.follow}
            aria-pressed={v.following}
            style={{
              flex: '1',
              height: '60px',
              borderRadius: '30px',
              backgroundColor: v.foBg,
              color: v.foFg,
              fontSize: '16px',
              fontWeight: '700',
            }}
          >
            {v.foLabel}
          </button>
          <button
            onClick={v.whistle}
            style={{
              flex: '1.200',
              height: '60px',
              borderRadius: '30px',
              backgroundColor: '#FFD02E',
              fontSize: '19px',
              fontWeight: '800',
              boxShadow: '0 5px 0 #2A1036',
            }}
          >
            Tchou tchou !
          </button>
        </div>
      </div>
    </section>
  );
}

function Bac({ v }) {
  return (
    <section
      aria-label="Mon bac"
      className="sc bc"
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'absolute',
        inset: '0',
        backgroundColor: '#FFD02E',
        color: '#2A1036',
        opacity: v.bac.o,
        transform: v.bac.t,
        visibility: v.bac.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.bac.d}`,
      }}
    >
      <div className="b1" style={{ flex: 'none', padding: '34px 22px 22px' }}>
        <h2 style={{ margin: '0', fontSize: '18px', fontWeight: '800' }}>Mon bac</h2>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', marginTop: '4px' }}>
          <div
            role="img"
            aria-label={`${v.total} rails`}
            style={{
              display: 'flex',
              flex: 'none',
              height: '112px',
              overflow: 'hidden',
              fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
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
            rails,
            <br />
            {v.feasible}
          </div>
        </div>
        <button
          onClick={v.openScan}
          style={{
            marginTop: '14px',
            width: '100%',
            height: '62px',
            borderRadius: '31px',
            backgroundColor: '#2A1036',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '18px',
            fontWeight: '800',
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFC2E2"
            strokeWidth="2.500"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.500" />
          </svg>
          Photographier mon bac
        </button>
      </div>
      <div
        className="b2 sc"
        style={{
          flex: '1 0 auto',
          padding: '24px 22px 120px',
          borderRadius: '38px 38px 0 0',
          backgroundColor: '#fff',
        }}
      >
        <h3 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: '800' }}>Mes coffrets</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
            gap: '8px',
          }}
        >
          {v.sets.map((s, index) => (
            <Fragment key={index}>
              <button
                onClick={s.flip}
                aria-pressed={s.on}
                style={{
                  width: '100%',
                  minHeight: '64px',
                  padding: '10px 14px 10px 18px',
                  borderRadius: '24px',
                  backgroundColor: s.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  textAlign: 'left',
                }}
              >
                <span>
                  <strong
                    style={{ display: 'block', fontSize: '16px', fontWeight: '700', lineHeight: '1.2' }}
                  >
                    {s.n}
                  </strong>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>{s.sub}</span>
                </span>
                <span
                  style={{
                    flex: 'none',
                    width: '54px',
                    height: '32px',
                    padding: '4px',
                    borderRadius: '16px',
                    backgroundColor: s.tr,
                    transition: 'background-color .3s',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#fff',
                      transform: `translateX(${s.x}px)`,
                      transition: 'transform .4s cubic-bezier(.3,1.6,.5,1)',
                    }}
                  />
                </span>
              </button>
            </Fragment>
          ))}
        </div>
        <h3 style={{ margin: '26px 0 12px', fontSize: '18px', fontWeight: '800' }}>Mes rails</h3>
        <div
          className="bg"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
        >
          {v.stock.map((p, index) => (
            <Fragment key={index}>
              <div
                style={{
                  padding: '14px 10px 10px',
                  borderRadius: '24px',
                  backgroundColor: '#F5EFF8',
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
                      backgroundColor: '#fff',
                      fontSize: '24px',
                      fontWeight: '700',
                    }}
                  >
                    −
                  </button>
                  <strong
                    style={{ fontFamily: "'Bagel Fat One', sans-serif", fontWeight: '400', fontSize: '26px' }}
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
                      backgroundColor: '#fff',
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
      </div>
    </section>
  );
}

function Claude({ v }) {
  return (
    <section
      aria-label="Demander à Claude"
      className="sc cl"
      style={{
        position: 'absolute',
        inset: '0',
        padding: '34px 22px 120px',
        backgroundColor: '#2F3CFF',
        color: '#fff',
        opacity: v.claude.o,
        transform: v.claude.t,
        visibility: v.claude.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.claude.d}`,
      }}
    >
      <div className="c1">
        <h2
          style={{
            margin: '0',
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
            fontWeight: '400',
            fontSize: '46px',
            lineHeight: '.95',
          }}
        >
          Demande à Claude, joue ici
        </h2>
        <p style={{ margin: '12px 0 0', fontSize: '16px', fontWeight: '500' }}>
          Relie ton Claude à ton bac. Tu lui parles, et le circuit arrive ici, déjà vérifié. Essaie un
          exemple.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
          {v.asks.map((a, index) => (
            <Fragment key={index}>
              <button
                onClick={a.pick}
                aria-pressed={a.on}
                style={{
                  minHeight: '48px',
                  padding: '10px 18px',
                  borderRadius: '24px',
                  textAlign: 'left',
                  fontSize: '15px',
                  fontWeight: '700',
                  lineHeight: '1.25',
                  backgroundColor: a.bg,
                  color: a.fg,
                }}
              >
                {a.q}
              </button>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="c2">
        <div
          style={{
            marginTop: '20px',
            minHeight: '124px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {v.thinks.map((t, index) => (
            <Fragment key={index}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '16px',
                  animation: 'ttUp .4s backwards',
                }}
              >
                <span
                  style={{
                    flex: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: t.bg,
                    display: 'grid',
                    placeItems: 'center',
                    animation: t.an,
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2A1036"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={t.ic} />
                  </svg>
                </span>
                <span>{t.s}</span>
              </div>
            </Fragment>
          ))}
        </div>
        {v.answered && (
          <>
            <button
              onClick={v.openAnswer}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '32px',
                backgroundColor: v.ans.bg,
                color: v.ans.fg,
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                animation: 'ttPop .6s backwards',
              }}
            >
              <svg width="128" height="112" viewBox={v.ans.vb} aria-hidden="true" style={{ flex: 'none' }}>
                <path d={v.ans.d} fill="none" stroke="#A86D33" strokeWidth="50" strokeLinejoin="round" />
                <path d={v.ans.d} fill="none" stroke="#F0C48C" strokeWidth="40" strokeLinejoin="round" />
              </svg>
              <span>
                <strong
                  style={{
                    display: 'block',
                    fontFamily: "'Bagel Fat One', sans-serif",
                    fontWeight: '400',
                    fontSize: '23px',
                    lineHeight: '1.02',
                  }}
                >
                  {v.ans.flat}
                </strong>
                <span
                  style={{
                    display: 'block',
                    marginTop: '8px',
                    fontSize: '15px',
                    fontWeight: '700',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                  }}
                >
                  Ouvrir le circuit
                </span>
              </span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function Navigation({ v }) {
  return (
    <nav
      aria-label="Navigation"
      className="nv"
      style={{
        position: 'absolute',
        left: 'calc(50% - 173px)',
        width: '346px',
        bottom: '20px',
        height: '66px',
        padding: '6px',
        borderRadius: '33px',
        backgroundColor: '#fff',
        boxShadow: '0 10px 30px #2a103640',
        color: '#2A1036',
        display: 'flex',
        transform: v.navT,
        visibility: v.navV,
        transition: `transform .55s cubic-bezier(.3,1.2,.4,1), visibility 0s linear ${v.navD}`,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: '6px',
          top: '6px',
          width: '111px',
          height: '54px',
          borderRadius: '27px',
          backgroundColor: '#2A1036',
          transform: `translateX(${v.navX}px)`,
          transition: 'transform .5s cubic-bezier(.3,1.35,.5,1)',
        }}
      />
      {v.tabs.map((t, index) => (
        <Fragment key={index}>
          <button
            onClick={t.go}
            aria-current={t.cur}
            style={{
              position: 'relative',
              width: '111px',
              height: '54px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              fontSize: '15px',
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

function Photo({ v }) {
  return (
    <section
      aria-label="Photo du bac"
      style={{
        position: 'absolute',
        inset: '0',
        backgroundColor: '#2A1036',
        color: '#fff',
        opacity: v.scan.o,
        transform: v.scan.t,
        visibility: v.scan.v,
        transition: `opacity .3s, transform .6s cubic-bezier(.2,.9,.2,1), visibility 0s linear ${v.scan.d}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '20px',
          right: '20px',
          top: '26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <strong style={{ fontSize: '18px', fontWeight: '800' }}>Photo d'exemple</strong>
        <button
          onClick={v.closeScan}
          aria-label="Fermer la photo"
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#fff',
            color: '#2A1036',
            display: 'grid',
            placeItems: 'center',
          }}
        >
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
      </div>
      <div
        className="s1"
        style={{
          position: 'absolute',
          left: 'calc(50% - 179px)',
          top: '92px',
          width: '358px',
          height: '490px',
          borderRadius: '36px',
          backgroundColor: '#8FD3FF',
          overflow: 'hidden',
        }}
      >
        {v.found.map((f, index) => (
          <Fragment key={index}>
            <div
              style={{
                position: 'absolute',
                left: `${f.x}px`,
                top: `${f.y}px`,
                width: '124px',
                height: '116px',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <svg
                width="104"
                height="96"
                viewBox={f.vb}
                aria-hidden="true"
                style={{ transform: `rotate(${f.r}deg)` }}
              >
                <path d={f.d} fill="none" stroke="#A86D33" strokeWidth="44" />
                <path d={f.d} fill="none" stroke="#F0C48C" strokeWidth="38" />
                <path d={f.d} fill="none" stroke="#B0763B" strokeWidth="30" />
                <path d={f.d} fill="none" stroke="#F0C48C" strokeWidth="19" />
              </svg>
              {f.on && (
                <>
                  <span
                    style={{
                      position: 'absolute',
                      inset: '0',
                      border: '4px solid #2A1036',
                      borderRadius: '22px',
                      animation: 'ttPop .45s backwards',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      left: '10px',
                      top: '-10px',
                      padding: '3px 9px',
                      borderRadius: '12px',
                      backgroundColor: '#2A1036',
                      color: '#fff',
                      fontSize: '13px',
                      fontWeight: '700',
                      whiteSpace: 'nowrap',
                      animation: 'ttPop .45s .1s backwards',
                    }}
                  >
                    {f.n}
                  </span>
                </>
              )}
            </div>
          </Fragment>
        ))}
        {v.scanning && (
          <>
            <span
              style={{
                position: 'absolute',
                left: '0',
                right: '0',
                top: '0',
                height: '8px',
                backgroundColor: '#FF4A2B',
                animation: 'ttScan 1.500s cubic-bezier(.5,0,.5,1) 2 alternate both',
              }}
            />
          </>
        )}
      </div>
      <div className="s2" style={{ position: 'absolute', left: '22px', right: '22px', bottom: '26px' }}>
        <div
          style={{
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
            fontWeight: '400',
            fontSize: '42px',
            lineHeight: '1',
            animation: `${v.scanAnim} .5s backwards`,
          }}
        >
          {v.scanTitle}
        </div>
        <p style={{ margin: '10px 0 18px', fontSize: '16px', fontWeight: '500' }}>{v.scanText}</p>
        <button
          onClick={v.addFound}
          disabled={v.scanning}
          style={{
            width: '100%',
            height: '62px',
            borderRadius: '31px',
            backgroundColor: '#FFD02E',
            color: '#2A1036',
            fontSize: '19px',
            fontWeight: '800',
            opacity: v.scanBtn,
            transition: 'opacity .3s',
          }}
        >
          Ajouter ces 5 rails
        </button>
      </div>
    </section>
  );
}

function Ouverture({ v }) {
  return (
    <section
      aria-label="Accueil"
      style={{
        position: 'absolute',
        inset: '0',
        backgroundColor: '#FF4A2B',
        color: '#fff',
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
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H1100"
            fill="none"
            stroke="#B92A12"
            strokeWidth="42"
            transform="translate(0 7)"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H1100"
            fill="none"
            stroke="#EFC189"
            strokeWidth="42"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H1100"
            fill="none"
            stroke="#B0763B"
            strokeWidth="30"
          />
          <path
            d="M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H1100"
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
            fontFamily: "'Bagel Fat One', 'Arial Black', sans-serif",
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
        <div aria-hidden="true">
          {v.cars.map((k, index) => (
            <Fragment key={index}>
              <span
                style={{
                  position: 'absolute',
                  left: '0',
                  top: '0',
                  width: `${k.w}px`,
                  height: '32px',
                  borderRadius: '9px',
                  backgroundColor: k.c,
                  border: '4px solid #2A1036',
                  offsetPath: "path('M-600 214H282A78 78 0 0 1 282 370H108A78 78 0 0 0 108 526H1100')",
                  offsetDistance: `${k.at}%`,
                  animation: `ttRide 11s ${k.dl}s linear infinite`,
                }}
              />
            </Fragment>
          ))}
        </div>
      </div>
      <div className="sp" style={{ position: 'absolute', left: '24px', right: '24px', bottom: v.spB }}>
        <p
          style={{
            margin: '0 0 20px',
            fontSize: '21px',
            fontWeight: '700',
            lineHeight: '1.25',
            color: '#2A1036',
          }}
        >
          Vide le bac de rails sur le tapis. On te trouve un circuit qui se referme.
        </p>
        <button
          onClick={v.enter}
          style={{
            width: '100%',
            height: '66px',
            borderRadius: '33px',
            backgroundColor: '#FFD02E',
            color: '#2A1036',
            fontSize: '21px',
            fontWeight: '800',
            boxShadow: '0 6px 0 #2A1036',
          }}
        >
          C'est parti
        </button>
      </div>
    </section>
  );
}

export default function View({ v }) {
  return (
    <div
      className="tt"
      style={{
        position: 'relative',
        width: '100%',
        height: v.rootH,
        minHeight: '560px',
        overflow: 'hidden',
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
      <div
        onPointerDown={v.down}
        onPointerMove={v.move}
        onPointerUp={v.up}
        onPointerCancel={v.up}
        style={{ position: 'absolute', inset: '0', touchAction: 'none', cursor: 'grab' }}
      />

      <Accueil v={v} />

      <Detail v={v} />

      <Montage v={v} />

      <Jeu v={v} />

      <Bac v={v} />

      <Claude v={v} />

      <Navigation v={v} />

      <Photo v={v} />

      <Ouverture v={v} />
    </div>
  );
}
