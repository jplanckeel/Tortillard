import { Component, type ChangeEvent, type PointerEvent } from 'react';
import { AGES, ACC, CIRCUITS, INK, MISSIONS, NAMES, PRODUITS, RAY, TRAINS, YEL } from '../shared/data.ts';
import { SPECIALES } from '../shared/extensions.ts';
import type { Circuit, Code, Perso, Quantites, Train } from '../shared/types.ts';
import type { Depart, VueAtelier } from './Atelier.tsx';
import type { PieceDuBac } from './Extensions.tsx';
import { arrivee, depart, icon } from '../shared/geometry.ts';
import { versCircuit } from '../shared/atelier.ts';
import { courbes } from '../shared/generateur.ts';
import { ecouterInstallation, installable, installer, type Appareil } from './installation.ts';
import { accueillir, charger, enregistrer, nouvelId, type Memoire } from './memoire.ts';
import { NOMS, SAISONS, saisonDu, type Saison } from './saisons.ts';
import { Scene, type EnPiste, type Ordre, type Ordres } from './scene.ts';
import { defile, aDesFeux, longueur, rame } from './modeles.ts';
import { KLAXONS, MUSIQUES, arreterMusique, jouer, klaxonner } from './sons.ts';
import { ecouterVoix, lire, peutLire, taire } from './voix.ts';
import { Historique } from './retour.ts';
import { MAX_TRAINS, quiTient, surPiste } from './trafic.ts';
import { RECU, adresse, circuitDemande, estPartage } from './lien.ts';
import {
  empreinte,
  lireAlbum,
  nouveau,
  oublierPhoto,
  ranger,
  retirer,
  trier,
  type Souvenir,
} from './album.ts';
import View from './View.tsx';
import { minuscule, nombre, pluriel, trad } from '../shared/langue.ts';

export type Ecran = 'splash' | 'home' | 'detail' | 'build' | 'play' | 'bac' | 'trains' | 'album';
export interface Etat extends Memoire {
  screen: Ecran;
  i: number; // rang du circuit affiché
  lien: string | null; // circuit ouvert par un lien
  recu: Perso | null; // circuit reçu, pas encore gardé
  casse: boolean; // lien illisible
  plein: boolean; // l'appareil refuse de garder le circuit reçu
  partage: { nom: string; url: string } | null;
  print: { depart: string | null } | null;
  atelier: Depart | null;
  galerie: boolean;
  album: Souvenir[]; // lu dans IndexedDB après le premier affichage
  etatAlbum: 'attente' | 'pret' | 'refus';
  souvenir: Souvenir | null; // souvenir ouvert dans le formulaire
  fiche: string | null; // souvenir affiché avec son diplôme
  accueil: Quantites | null; // coffrets cochés pendant la première visite
  invente: boolean;
  cabine: boolean; // à bord du train choisi dans la télécommande
  inst: boolean;
  aideInst: Appareil | null;
  W: number;
  H: number;
  step: number;
  view: '3d' | 'plan';
  tab: 'p' | 'm';
  panneau: 'mission' | 'train'; // petit écran de jeu : un seul des deux à la fois
  etape: number; // étape de la mission ; après la dernière, la mission est réussie
  voix: boolean; // l'appareil a une voix française
  lecture: boolean; // on a demandé la lecture : les étapes suivantes sont lues aussi
  parle: boolean;
  n: number;
  dice: number;
  speed: number;
  fol: number;
  ordres: Ordres; // télécommande, par train
  pilote: string | null;
  air: string | null;
  nez: boolean;
  saison: Saison; // le bouton la change pour la visite, sans l'enregistrer
}
// Ce que values() prépare pour les vues.
export type Vue = ReturnType<App['values']> & { annonce: string };

const AIDE: Record<Code, string> = {
  TU: trad`Pose le tunnel par-dessus ce rail`,
  GR: trad`Pose la grue au-dessus de la voie`,
  GB: trad`Pose la gare au bord de la voie`,
  SI: trad`Pose le signal au bord de la voie`,
  ET: trad`Pose l’étable au bord de la voie`,
  CA: trad`Pose la caserne au bord de la voie`,
  RO: trad`Le dépôt se place au bout ou au bord de la voie`,
  RB: trad`La rotonde se place au bout ou au bord de la voie`,
  TQ: trad`La plaque se place au bout ou au bord de la voie`,
  GG: trad`Pose le garage par-dessus ce rail`,
  PW: trad`Pose le pont-levis par-dessus ce rail`,
  PS: trad`Pose le pont suspendu sur le rail en hauteur`,
  PA: trad`Pose l’arc sur le rail en hauteur`,
  PC: trad`Pose les barrières sur la courbe en hauteur`,
  PX: trad`Pose les poteaux sur le rail en hauteur`,
  BU: trad`La voie s’arrête ici`,
  VI: trad`Le train passe sur les arches`,
  XT: trad`Deux voies vont se frôler et se croiser ici`,
  T: trad`Une voie part tout droit sur le côté`,
  B2: trad`Un petit rail avec un tenon à chaque bout`,
  C2: trad`Un petit rail avec un trou à chaque bout`,
  PL: trad`Le pont et ses deux rampes, déjà assemblés`,
};

// Téléphone couché, ou fenêtre basse : la scène passe à gauche et le panneau à droite. Même seuil dans styles.css.
const couche = (W: number, H: number) => W >= 560 && H < 560;

export default class App extends Component<object, Etat> {
  // Posés par componentDidMount.
  sc!: Scene;
  ro!: ResizeObserver;
  histo!: Historique;
  finInst!: () => void;
  finVoix!: () => void;
  el!: HTMLCanvasElement;
  cv: (el: HTMLCanvasElement | null) => void;
  ancre: () => void;
  raf = 0;
  until = 0;
  last = 0;
  // Dernière position du doigt, et départ du geste.
  px = 0;
  py = 0;
  sx = 0;
  // Liste gardée tant que les circuits de la famille ne changent pas.
  tous: Circuit[] = [];
  vusPersos?: Perso[];
  vuRecu?: Perso | null;
  constructor(p: object) {
    super(p);
    const memoire = charger();
    const debut: Etat = {
      screen: 'splash',
      i: 0,
      lien: null,
      recu: null,
      casse: false,
      plein: false,
      partage: null,
      ...memoire,
      ...circuitDemande(memoire.persos),
      print: null,
      atelier: null,
      galerie: false,
      album: [],
      etatAlbum: 'attente',
      souvenir: null,
      fiche: null,
      accueil: null,
      invente: false,
      cabine: false,
      inst: installable(),
      aideInst: null,
      W: 390,
      H: 844,
      step: 0,
      view: '3d',
      tab: 'p',
      panneau: 'train',
      etape: 0,
      voix: peutLire(),
      lecture: false,
      parle: false,
      n: 0,
      dice: 0,
      speed: 45,
      fol: 0,
      ordres: {},
      pilote: null,
      air: null,
      nez: false,
      saison: saisonDu(),
    };
    if (debut.lien)
      debut.i = Math.max(
        0,
        this.liste(debut).findIndex((c) => c.id === debut.lien),
      );
    this.state = debut;
    this.cv = (el) => {
      this.el = el!;
    };
    // Lien collé dans un onglet où l'application est déjà ouverte.
    this.ancre = () => {
      if (estPartage(location.hash)) location.reload();
    };
  }
  // Zone de l'écran qui contient la scène et tout le reste.
  get zone() {
    return this.el.parentNode as HTMLElement;
  }
  override componentDidMount() {
    this.sc = new Scene(this.el);
    this.sc.onnez = (nez) => this.setState({ nez });
    this.sc.pause = this.state.calme;
    this.sc.garage = this.enPiste();
    this.sc.load(this.liste()[this.state.i]);
    this.sc.onload = () => this.aim();
    lireAlbum().then(
      // Un souvenir gardé pendant la lecture n'est pas perdu.
      (l) =>
        this.setState(({ album }) => ({
          album: trier([...album, ...l.filter((s) => !album.some((x) => x.id === s.id))]),
          etatAlbum: 'pret',
        })),
      () => this.setState({ etatAlbum: 'refus' }),
    );
    this.finInst = ecouterInstallation(() => this.setState({ inst: installable() }));
    this.finVoix = ecouterVoix(() => this.setState({ voix: peutLire() }));
    addEventListener('hashchange', this.ancre);
    this.size();
    this.aim();
    Object.assign(this.sc.cam, this.sc.to);
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe(this.zone);
    this.sc.t0 += this.state.screen === 'splash' ? 9e9 : 0;
    this.until = performance.now() + 2600;
    this.last = 0;
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const {
        screen: s,
        atelier,
        galerie,
        print,
        accueil,
        invente,
        partage,
        casse,
        souvenir,
        fiche,
      } = this.state;
      // Sans action depuis un moment, 30 images par seconde suffisent et ménagent la batterie.
      if (s !== 'play' && now > this.until && now - this.last < 30) return;
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
      this.last = now;
      if (atelier || galerie || print || accueil || invente || partage || casse || souvenir || fiche) return;
      if (s === 'bac' || s === 'trains' || s === 'album' || s === 'splash') return;
      // Scène figée : inutile de redessiner la même image.
      if (this.sc.fige && s !== 'play' && now > this.until) return;
      this.sc.frame(now, dt);
    };
    this.raf = requestAnimationFrame(tick);
    this.histo = new Historique(
      () => this.state,
      (o) => this.go(o),
    );
    if (this.state.screen === 'build') this.setState({ step: 2 }, () => this.aim());
  }
  override componentWillUnmount() {
    cancelAnimationFrame(this.raf);
    this.ro && this.ro.disconnect();
    this.finInst();
    this.finVoix();
    taire();
    removeEventListener('hashchange', this.ancre);
    this.histo.fin();
  }
  override componentDidUpdate(_: object, a: Etat) {
    const b = this.state;
    if (this.sc.fige) this.wake();
    if (
      (
        ['pret', 'calme', 'age', 'sets', 'extra', 'occ', 'trains', 'piste', 'persos', 'brouillon'] as const
      ).some((k) => a[k] !== b[k])
    ) {
      enregistrer(b);
      if (a.trains !== b.trains || a.piste !== b.piste) this.sc.atteler(this.enPiste());
    }
    if (b.parle && (['screen', 'i', 'age', 'tab', 'panneau', 'etape'] as const).some((k) => a[k] !== b[k]))
      this.taire();
    this.histo.suivre();
    const ecran = (s: Etat) => (s.atelier ? 'atelier' : s.cabine ? 'cabine' : s.screen);
    // Clavier et lecteurs d'écran repartent du titre du nouvel écran.
    if (ecran(a) !== ecran(b))
      this.zone
        .querySelector<HTMLElement>(
          `[data-ecran="${ecran(b)}"] [data-titre], [data-ecran="${ecran(b)}"][data-titre]`,
        )
        ?.focus({ preventScroll: true });
  }
  enPiste(s: Etat = this.state): Train[] {
    return s.piste.flatMap((id) => s.trains.find((t) => t.id === id) || []);
  }
  wake() {
    this.until = performance.now() + 9000;
  }
  size() {
    const b = this.zone,
      W = b.clientWidth || 390,
      H = b.clientHeight || 844,
      sc = this.sc;
    if (W === sc.W && H === sc.H && this.state.W === W) return;
    sc.W = W;
    sc.H = H;
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1), Math.sqrt(5e6 / (W * H)));
    sc.dpr = dpr;
    this.el.width = W * sc.dpr;
    this.el.height = H * sc.dpr;
    this.setState({ W, H }, () => {
      this.aim();
      Object.assign(sc.cam, sc.to);
    });
  }
  aim() {
    const s = this.state,
      sc = this.sc;
    if (!sc) return;
    this.wake();
    const { W, H } = sc,
      md = couche(W, H) ? 3 : W >= 1000 ? 2 : W >= 740 ? 1 : 0,
      css = getComputedStyle(this.zone),
      // Encoche et barre d'accueil des téléphones.
      [mh, mb, mg, mr] = ['--haut', '--bas', '--gauche', '--droite'].map(
        (k) => parseFloat(css.getPropertyValue(k)) || 0,
      );
    sc.fol = 0;
    sc.step = null;
    sc.orbit = sc.tilt = 0;
    sc.sway = s.screen === 'home';
    sc.vie = !(s.screen === 'detail' && s.view === 'plan');
    // Zone libre [x0, x1, y0, y1] pour la scène : téléphone, tablette debout, tablette couchée ou ordinateur, téléphone couché.
    const zones: Partial<Record<Ecran, number[][]>> = {
        home: [
          [0, W, 236, H - 246],
          [0, W, 340, H - 345],
          [W < 1280 ? 430 : 440, W - 10, 146, H - 222],
          [Math.max(330, W * 0.44), W - 10, 72, H - 12],
        ],
        detail: [
          [0, W, 92, H - 466],
          [0, W, 110, H - 518],
          [0, W - 444, 100, H - 40],
          [0, W / 2 - 12, 72, H - 12],
        ],
        build: [
          [0, W, 96, H - 262],
          [0, W, 110, H - 300],
          [0, W - 500, 90, H - 40],
          [0, W / 2 - 12, 76, H - 12],
        ],
        play: [
          [0, W, 130, H - 440],
          [0, W, 180, H - 500],
          [0, W - 500, 130, H - 40],
          [0, W / 2 - 12, 76, H - 12],
        ],
      },
      Z = zones[s.screen],
      [a, b, c, d] = (Z ? Z[md] : [0, W, 236, H - 246]).map((q, k) => q + [mg, -mr, mh, -mb][k]);
    const x = (a + b) / 2,
      v = (c + d) / 2,
      w = (b - a) * (md === 2 && s.screen === 'home' ? 0.84 : md ? 0.86 : 0.955),
      h = Math.max(120, d - c);
    if (s.screen === 'detail' && s.view === 'plan') sc.fit(x, v, w * 0.94, h * 0.94, 90, 0);
    else sc.fit(x, v, w, h, s.screen === 'build' ? 56 : 41, null);
    const hs = this.zone.querySelector('.hs'),
      hk = hs && (hs.children[s.i] as HTMLElement | undefined);
    if (hs && hk && hs.scrollWidth > hs.clientWidth)
      hs.scrollTo({
        left: hk.offsetLeft - hs.clientWidth / 2 + 86,
        behavior: this.sc.fige ? 'auto' : 'smooth',
      });
    if (s.screen === 'build') {
      sc.step = s.step;
      sc.smoke = [];
      sc.ts = performance.now();
    }
    if (s.screen === 'play' && s.fol) {
      sc.fol = s.fol;
      sc.to.s = Math.max(0.75, sc.to.s * 1.9);
      sc.to.pitch = 30;
    }
    const vitre = s.cabine && this.zone.querySelector<HTMLElement>('.cab-v');
    sc.bord = vitre ? this.pilote().id : null;
    if (vitre)
      sc.vitre = { x: vitre.offsetLeft, y: vitre.offsetTop, w: vitre.offsetWidth, h: vitre.offsetHeight };
    sc.speed = s.screen === 'play' ? s.speed / 45 : 1;
  }
  go(o: Partial<Etat>) {
    this.setState(
      (s) => ({ ...s, n: s.n + 1, ...o }),
      () => this.aim(),
    );
  }
  // Les circuits de l'application, ceux construits dans l'atelier, puis celui reçu par un lien.
  liste({ persos, recu = null }: Pick<Etat, 'persos'> & Partial<Pick<Etat, 'recu'>> = this.state) {
    if (this.vusPersos !== persos || this.vuRecu !== recu) {
      this.vusPersos = persos;
      this.vuRecu = recu;
      this.tous = [...CIRCUITS, ...[...persos, recu].flatMap((p) => (p && versCircuit(p)) || [])];
    }
    return this.tous;
  }
  // Affiche le circuit `id` après un changement dans l'atelier, ou le premier s'il a été supprimé.
  montrer(id: string | null, persos: Perso[], o: Partial<Etat>) {
    const i = Math.max(
      0,
      this.liste({ persos }).findIndex((c) => c.id === id),
    );
    const suite = { persos, atelier: null, i, view: '3d', galerie: false, invente: false, ...o } as const;
    this.setState(suite as Pick<Etat, keyof typeof suite>, () => {
      this.sc.load(this.liste()[i]);
      this.aim();
    });
  }
  atelier(atelier: Depart): VueAtelier {
    const { persos, brouillon } = this.state;
    return {
      depart: atelier,
      stock: this.stock(),
      numero: persos.length,
      large: this.state.W >= 1000 || couche(this.state.W, this.state.H),
      brouillon: (m) => this.setState({ brouillon: m }),
      fermer: () => this.setState({ atelier: null }, () => this.aim()),
      // Renvoie false si l'appareil refuse d'enregistrer, et ne change alors rien.
      garder: (p) => {
        const l = persos.some((x) => x.id === p.id)
            ? persos.map((x) => (x.id === p.id ? p : x))
            : [...persos, p],
          reste = atelier.id ? brouillon : [];
        if (!enregistrer({ ...this.state, persos: l, brouillon: reste })) return false;
        this.montrer(p.id, l, { brouillon: reste, screen: 'detail', tab: 'p' });
        return true;
      },
      supprimer: (id) =>
        this.montrer(
          null,
          persos.filter((x) => x.id !== id),
          { screen: 'home' },
        ),
    };
  }
  // Envoie le circuit affiché : menu de partage du téléphone, sinon fenêtre avec le lien à copier.
  async partager(c: Circuit) {
    const { persos, recu } = this.state,
      p = c.perso ? [...persos, recu].find((q) => q?.id === c.id) : null,
      url = adresse(c.id, p),
      fenetre = () => this.setState({ partage: { nom: c.flat, url } });
    if (!navigator.share || !matchMedia('(pointer: coarse)').matches) return fenetre();
    try {
      await navigator.share({
        title: c.flat,
        text: trad`Regarde ce circuit de train en bois : ${c.flat}, ${c.pieces.length} rails. Tu as les pièces ?`,
        url,
      });
    } catch (e) {
      // AbortError : le menu a été refermé sans rien envoyer.
      if ((e as Error).name !== 'AbortError') fenetre();
    }
  }
  // Range le circuit reçu avec ceux de la famille.
  garder() {
    const { recu, persos } = this.state,
      p: Perso = { ...recu!, id: 'm' + nouvelId() },
      l = [...persos, p];
    if (!enregistrer({ ...this.state, persos: l })) return this.setState({ plein: true });
    this.oublierLien();
    this.montrer(p.id, l, { recu: null, lien: p.id, plein: false });
  }
  // Le circuit est gardé ou illisible : recharger la page ne doit plus rouvrir le lien.
  oublierLien() {
    history.replaceState(history.state, '', location.pathname);
  }
  accueil(accueil: Quantites) {
    const { extra, occ } = this.state,
      st = this.stock({ sets: accueil, extra, occ }),
      rails = Object.keys(st).reduce((a, k) => a + (ACC.includes(k) ? 0 : st[k]), 0),
      faisables = CIRCUITS.filter((c) => !this.lack(c, st).length);
    return {
      sets: accueil,
      changer: (sets: Quantites) => this.setState({ accueil: sets }),
      pieces: this.pieces(st),
      accueil: {
        rails,
        texte: faisables.length
          ? trad`${faisables.length} de nos ${CIRCUITS.length} circuits ${pluriel(faisables.length) ? trad`sont faisables` : trad`est faisable`}, et on peut en inventer d’autres.`
          : courbes(st) >= 8
            ? trad`On va inventer des circuits rien que pour toi.`
            : trad`Ajoute un coffret avec des courbes pour fermer une boucle.`,
      },
      fermer: () => {
        const i = CIRCUITS.indexOf(faisables[0]);
        this.setState((s) => ({
          accueil: null,
          ...(rails || s.pret ? accueillir(s, accueil, MAX_TRAINS) : { ...s, pret: true }),
          // Ouvert depuis un circuit reçu, on revient à ce circuit.
          invente: s.screen === 'home' && i < 0 && courbes(st) >= 8,
        }));
        if (i >= 0 && this.state.screen === 'home') this.jump(i);
      },
    };
  }
  invention() {
    const { persos, age } = this.state;
    return {
      stock: this.stock(),
      noms: this.liste().map((c) => c.flat),
      age,
      setAge: (a: number) => this.setState({ age: a }),
      coffrets: () => this.setState({ invente: false, accueil: { ...this.state.sets } }),
      // Renvoie false si l'appareil refuse d'enregistrer, et ne change alors rien.
      garder: (p: Perso) => {
        const l = [...persos, p];
        if (!enregistrer({ ...this.state, persos: l })) return false;
        this.montrer(p.id, l, { screen: 'detail', tab: 'p' });
        return true;
      },
      fermer: () => this.setState({ invente: false }),
    };
  }
  album() {
    const { album, etatAlbum, souvenir, fiche, trains } = this.state,
      tous = this.liste(),
      vu = album.find((x) => x.id === fiche),
      rang = tous.findIndex((c) => c.id === vu?.c.id),
      deposer = () => this.setState({ souvenir: nouveau(tous[this.state.i], album) });
    return {
      liste: album,
      etat: etatAlbum,
      ajouter: deposer,
      photographier: deposer,
      ouvrir: (id: string) => this.setState({ fiche: id }),
      fiche: vu && {
        s: vu,
        train: this.enPiste()[0] || trains[0] || TRAINS[1],
        revoir:
          rang >= 0 &&
          this.state.screen === 'album' &&
          (() => {
            this.setState({ fiche: null });
            this.jump(rang);
            this.go({ screen: 'detail', tab: 'p' });
          }),
        modifier: () => this.setState({ souvenir: vu }),
        fermer: () => this.setState({ fiche: null }),
      },
      form: souvenir && {
        depart: souvenir,
        neuf: !album.some((x) => x.id === souvenir.id),
        circuits: tous.map(empreinte),
        // Ces deux promesses échouent si l'appareil refuse, et rien ne change alors.
        garder: async (s: Souvenir) => {
          await ranger(s);
          // Demande au navigateur de ne pas effacer l'album quand la place manque.
          if (s.photo) navigator.storage?.persist?.().catch(() => false);
          if (souvenir.photo !== s.photo) oublierPhoto(souvenir.photo);
          this.setState((e) => ({
            album: trier([...e.album.filter((x) => x.id !== s.id), s]),
            souvenir: null,
            fiche: s.id,
          }));
        },
        supprimer: async () => {
          await retirer(souvenir.id);
          oublierPhoto(souvenir.photo);
          this.setState((e) => ({
            album: e.album.filter((x) => x.id !== souvenir.id),
            souvenir: null,
            fiche: null,
          }));
        },
        fermer: () => this.setState({ souvenir: null }),
      },
    };
  }
  pieces(st: Quantites): PieceDuBac[] {
    const plus = (k: Code, n: number) =>
      this.setState((s) => ({ extra: { ...s.extra, [k]: (s.extra[k] || 0) + n } }));
    return Object.keys(NAMES).map((k) => ({
      ...icon(k),
      k,
      speciale: !!SPECIALES[k],
      sert: CIRCUITS.some((c) => c.need[k]),
      n: NAMES[k][1],
      q: st[k] || 0,
      lm: trad`Retirer : ${NAMES[k][0]}`,
      lp: trad`Ajouter : ${NAMES[k][0]}`,
      minus: () => {
        if (st[k] > 0) plus(k, -1);
      },
      plus: () => plus(k, 1),
    }));
  }
  jump(k: number) {
    const i = (k + this.liste().length) % this.liste().length;
    if (i === this.state.i) return;
    this.sc.change(this.liste()[i]);
    this.wake();
    this.setState((s) => ({ i, n: s.n + 1 }));
    if (this.sc.fige) setTimeout(() => this.aim(), 0);
  }
  stock(s: Pick<Etat, 'sets' | 'occ' | 'extra'> = this.state) {
    const o: Quantites = {};
    PRODUITS.forEach((t) => {
      const q = +s.sets[t.id] || 0;
      if (q > 0) for (const k in t.p) o[k] = (o[k] || 0) + t.p[k] * q;
    });
    s.occ.forEach((p) => (o[p.k] = (o[p.k] || 0) + p.q));
    for (const k in s.extra) o[k] = Math.max(0, (o[k] || 0) + s.extra[k]);
    return o;
  }
  lack(c: Circuit, st: Quantites) {
    return Object.keys(c.need)
      .filter((k) => !ACC.includes(k))
      .map((k): [Code, number] => [k, c.need[k] - (st[k] || 0)])
      .filter((q) => q[1] > 0);
  }
  // Trains commandables : ceux de la collection, ou la locomotive d'office quand elle est vide.
  aPiloter(s: Etat = this.state): (Train & EnPiste)[] {
    const l = this.enPiste(s);
    return l.length ? l : [{ id: 'c', n: trad`Locomotive`, f: 'vapeur', pow: 'pile' }];
  }
  // Train choisi dans la télécommande.
  pilote(s: Etat = this.state) {
    const l = this.aPiloter(s);
    return l.find((q) => q.id === s.pilote) || l[0];
  }
  // Monte à bord d'un train. S'il ne tient pas avec les autres, il prend la place de celui que l'on quitte.
  aBord(id: string) {
    const s = this.state,
      quitte = this.pilote().id,
      piste = surPiste(this.liste()[s.i], s.trains, s.piste, id, quitte);
    if (s.air && s.air !== id && !piste.includes(s.air)) {
      arreterMusique();
      this.setState({ air: null });
    }
    this.go({ cabine: true, fol: 0, pilote: id, piste });
  }
  ordonner(id: string, o: Ordre) {
    this.sc.user = 1;
    this.wake();
    this.setState(
      (s) => ({ ordres: { ...s.ordres, [id]: { ...s.ordres[id], ...o } } }),
      () => this.sc.commander(this.state.ordres),
    );
  }
  rouler(panneau: Etat['panneau']) {
    this.sc.t0 = -1e5;
    // Demander à faire rouler les trains l'emporte sur la pause, qui reste pour le décor.
    if (this.sc.pause) this.sc.user = 1;
    this.go({ screen: 'play', speed: 45, fol: 0, panneau, etape: 0 });
  }
  // En quittant le jeu, tous les trains repartent en marche avant.
  ranger() {
    arreterMusique();
    this.sc.user = 0;
    const ordres = Object.fromEntries(
      Object.entries(this.state.ordres).map(([k, q]) => [k, { ...q, sens: 1 }]),
    );
    this.sc.commander(ordres);
    this.setState({ ordres, air: null });
  }
  taire() {
    taire();
    this.setState({ parle: false });
  }
  // Lit l'étape affichée, un peu plus lentement pour les petits.
  dire() {
    const { titre, texte, fini } = this.mission(),
      point = /[!?…]$/.test(titre) ? ' ' : '. ';
    arreterMusique();
    const parle = lire(
      fini ? trad`Mission réussie ! ${texte}` : this.state.etape ? texte : titre + point + texte,
      this.state.age ? 0.95 : 0.85,
      () => this.setState({ parle: false }),
    );
    this.setState({ parle, air: null });
  }
  mission() {
    const s = this.state,
      c = this.liste()[s.i],
      [titre, ...etapes] = (c.missions || MISSIONS[c.id])[s.age],
      fini = s.etape >= etapes.length;
    return {
      titre,
      etape: s.etape,
      total: etapes.length,
      fini,
      texte: fini ? trad`Bravo ! Tu veux jouer une autre histoire ?` : etapes[s.etape],
      parle: s.parle,
      ecouter:
        s.voix &&
        (() => {
          if (!s.parle) return this.setState({ lecture: true }, () => this.dire());
          this.setState({ lecture: false });
          this.taire();
        }),
      suivant: () => {
        if (s.etape === etapes.length - 1) this.sc.party();
        this.wake();
        this.setState({ etape: s.etape + 1 }, () => this.state.lecture && this.dire());
      },
      ages: AGES.map((n, i) => ({
        n,
        // La mission finie, chaque âge propose une histoire à lancer, y compris la même.
        on: !fini && i === s.age,
        choisir: () => this.setState({ age: i, etape: 0 }, () => fini && this.state.lecture && this.dire()),
      })),
    };
  }
  telecommande() {
    const s = this.state,
      l = this.aPiloter(),
      t = this.pilote(),
      o = s.ordres[t.id] || {},
      rang = l.indexOf(t) + 1;
    return {
      t,
      sens: o.sens ?? 1,
      feux: !!o.feux,
      aDesFeux: aDesFeux(t),
      nez: s.nez,
      suivi: s.fol === rang,
      suivre: () => this.setState({ fol: s.fol === rang ? 0 : rang }, () => this.aim()),
      aller: (sens: number) => {
        this.ordonner(t.id, { sens });
        if (sens && !s.speed) {
          this.sc.speed = 1;
          this.setState({ speed: 45 });
        }
      },
      allumer: () => this.ordonner(t.id, { feux: !o.feux }),
      cri: (KLAXONS[t.f] || KLAXONS.vapeur).n,
      klaxon: () => {
        this.sc.puff = 14;
        this.sc.siffle = t.id;
        this.wake();
        klaxonner(t.f);
      },
      air: (MUSIQUES[t.f] || MUSIQUES.vapeur).n,
      musique: s.air === t.id,
      jouer: () => {
        if (s.air === t.id) {
          arreterMusique();
          return this.setState({ air: null });
        }
        this.taire();
        if (jouer(t.f, () => this.setState({ air: null }))) this.setState({ air: t.id });
      },
      choisir: (id: string) => {
        const rang = s.piste.indexOf(id) + 1;
        if (rang) return this.setState({ pilote: id, fol: s.fol ? rang : 0 }, () => this.aim());
        this.setState({ piste: [...s.piste, id].slice(0, MAX_TRAINS), pilote: id, fol: 0 }, () => this.aim());
      },
      retirer:
        s.piste.length > 1 &&
        (() => {
          if (s.air === t.id) arreterMusique();
          this.setState(
            {
              piste: s.piste.filter((x) => x !== t.id),
              pilote: null,
              fol: 0,
              air: s.air === t.id ? null : s.air,
            },
            () => this.aim(),
          );
        }),
    };
  }
  values() {
    const s = this.state,
      tous = this.liste(),
      c = tous[s.i],
      st = this.stock(),
      scr = s.screen,
      lk = this.lack(c, st),
      an = s.n % 2 ? 'ttA' : 'ttB',
      nm = (k: Code, n: number) => minuscule(NAMES[k][+pluriel(n)]);
    const lay = (on: boolean, off: string) => ({
      o: on ? 1 : 0,
      t: on ? 'none' : off,
      v: on ? ('visible' as const) : ('hidden' as const),
      d: on ? '0s' : '.7s',
    });
    const tot = Object.keys(st).reduce((a, k) => a + (ACC.includes(k) ? 0 : st[k]), 0),
      vide = !tot,
      ok = CIRCUITS.filter((q) => !this.lack(q, st).length).length,
      S = c.steps[Math.min(s.step, c.steps.length - 1)],
      nav = ['home', 'trains', 'bac', 'album'].includes(scr),
      ti = scr === 'bac' ? 1 : scr === 'trains' ? 2 : scr === 'album' ? 3 : 0,
      CK = 'M5 13l4 4L19 7',
      nk = Object.keys(c.need).length,
      W = s.W,
      H = s.H,
      bas = couche(W, H),
      cote = W >= 1000 || bas,
      wd = W >= 740 || bas,
      bi = s.inst ? 64 : 0, // place du bouton « Installer »
      spK = cote
        ? Math.min((H - 40) / 560, (W * 0.56) / 390)
        : wd
          ? Math.min(W / 390, (H - 250 - bi) / 545)
          : Math.min(W / 390, (H - 200 - bi) / 545),
      spX = cote ? W * 0.03 : (W - 390 * spK) / 2,
      spY = cote ? (H - 600 * spK) / 2 : 0;
    const nT = quiTient(
      c,
      this.enPiste().map((t) => ({ long: longueur(rame(t)) })),
    ).length;
    const okText = vide
      ? trad`Quels coffrets as-tu ?`
      : lk.length > 2
        ? trad`Il manque ${lk.reduce((a, q) => a + q[1], 0)} pièces`
        : lk.length
          ? trad`Il manque ${lk.map(([k, n]) => n + ' ' + nm(k, n)).join(', ')}`
          : Object.keys(c.need).some((k) => ACC.includes(k) && c.need[k] > (st[k] || 0))
            ? trad`Tu as tous les rails`
            : trad`Tu as toutes les pièces`;
    return {
      cv: this.cv,
      c,
      titleAnim: an,
      sceneLabel: trad`Circuit de train en bois : ${c.flat}`,
      home: lay(scr === 'home', 'translateY(-14px) scale(.98)'),
      detail: lay(scr === 'detail', 'translateY(420px)'),
      build: lay(scr === 'build', 'translateY(320px)'),
      play: lay(scr === 'play' && !s.cabine, 'translateY(320px)'),
      bac: lay(scr === 'bac', 'translateY(60px)'),
      garage: lay(scr === 'trains', 'translateY(60px)'),
      souvenirs: lay(scr === 'album', 'translateY(60px)'),
      splash: lay(scr === 'splash', 'translateY(-102%)'),
      splashR: scr === 'splash' ? 0 : 120,
      choisir: vide && (() => this.setState({ accueil: { ...s.sets } })),
      okBg: vide ? YEL : lk.length ? '#FF4A2B' : '#4CCB83',
      okFg: INK,
      okIcon: vide ? 'M12 5v14M5 12h14' : lk.length ? 'M12 5v8M12 19h.01' : CK,
      okText,
      meta: trad`${c.pieces.length} rails, ${c.espace.l} × ${c.espace.p} cm, ${c.age}`,
      rang: trad`Circuit ${s.i + 1} sur ${tous.length}`,
      diceR: s.dice * 180,
      rootH: '100dvh',
      spK,
      spX,
      spY,
      spG: -spX / spK,
      spD: (W - spX) / spK,
      spB: cote ? Math.round(H - spY - 484 * spK) + 'px' : 'calc(34px + var(--bas))',
      strip: tous.map((q, k) => ({
        n: q.flat,
        bg: q.bg,
        fg: q.fg,
        vb: q.vb,
        d: q.d,
        w:
          q.id === RECU
            ? trad`Reçu`
            : q.inv
              ? trad`Inventé pour toi`
              : q.perso
                ? trad`Fait maison`
                : q.lu
                  ? 'LUPILU'
                  : 'BRIO',
        ok: vide
          ? trad`${q.pieces.length} rails`
          : this.lack(q, st).length
            ? trad`Il manque des pièces`
            : trad`Prêt à monter`,
        ring: k === s.i ? INK : 'transparent',
        y: k === s.i ? -8 : 0,
        cur: k === s.i,
        go: () => this.jump(k),
      })),
      prev: () => this.jump(s.i - 1),
      next: () => this.jump(s.i + 1),
      inventer: () => this.setState({ dice: s.dice + 1, invente: true }),
      invention: s.invente && this.invention(),
      accueil: s.accueil && this.accueil(s.accueil),
      openDetail: () => this.go({ screen: 'detail' }),
      goHome: () => {
        this.ranger();
        this.go({ screen: 'home', view: '3d', fol: 0 });
      },
      enter: () => {
        this.sc.t0 = performance.now() + 420;
        this.go({ screen: 'home', accueil: s.pret ? null : { ...s.sets } });
      },
      is3d: s.view === '3d',
      isPlan: s.view === 'plan',
      viewX: s.view === 'plan' ? 78 : 0,
      v3: s.view === '3d' ? '#fff' : INK,
      vp: s.view === 'plan' ? '#fff' : INK,
      view3d: () => this.setState({ view: '3d' }, () => this.aim()),
      viewPlan: () => this.setState({ view: 'plan' }, () => this.aim()),
      isP: s.tab === 'p',
      isM: s.tab === 'm',
      tpC: s.tab === 'p' ? INK : '#6B5676',
      tmC: s.tab === 'm' ? INK : '#6B5676',
      tpB: s.tab === 'p' ? 4 : 0,
      tmB: s.tab === 'm' ? 4 : 0,
      tabP: () => this.setState({ tab: 'p' }),
      tabM: () => this.setState({ tab: 'm', etape: 0 }),
      need: Object.keys(c.need).map((k, i) => {
        const q = c.need[k],
          h = st[k] || 0,
          option = ACC.includes(k);
        return {
          ...icon(k),
          n: NAMES[k][+pluriel(q)],
          t:
            h >= q || vide
              ? '× ' + q
              : k === 'PI'
                ? trad`${q}, ou des cubes`
                : option
                  ? trad`En option`
                  : trad`${h} sur ${q}`,
          bg: h >= q || vide ? '#F5EFF8' : option ? '#FFF0B8' : '#FFD5CC',
          fg: INK,
          dl: i * 0.05,
          house: false,
          rail: true,
        };
      }),
      mission: this.mission(),
      missAnim: ['ttA', 'ttB', 'ttUp'][s.age],
      panneau: s.panneau,
      voirMission: () => this.setState({ panneau: 'mission' }),
      voirTrain: () => this.setState({ panneau: 'train' }),
      cols: cote ? 3 : s.W >= 740 ? 6 : Math.min(3, nk),
      cardH: nk > 3 && (s.W < 740 || bas) ? 91 : nk > 3 || s.W >= 740 || s.lien === c.id ? 116 : 190,
      svgH: nk > 3 && (s.W < 740 || bas) ? 32 : nk > 3 || s.W >= 740 || s.lien === c.id ? 48 : 104,
      btnBg: c.bg === YEL ? '#FF4A2B' : YEL,
      playTitle: s.fol ? 0 : 1,
      startBuild: () => this.go({ screen: 'build', step: 0 }),
      // Le montage est facultatif : le train roule et la mission se joue sans passer par lui.
      jouer: () => this.rouler('train'),
      jouerMission: () => this.rouler('mission'),
      buildLabel: lk.length && !vide ? trad`Essayer le montage` : trad`On construit`,
      prog: Math.round(((s.step + 1) / c.steps.length) * 96),
      stepOf: trad`${s.step + 1} sur ${c.steps.length}`,
      stepAnim: s.step % 2 ? 'ttA' : 'ttB',
      st: {
        ...icon(S.t, S.s),
        q: '× ' + S.n,
        n: NAMES[S.t][+pluriel(S.n)],
        h:
          AIDE[S.t] ||
          (ACC.includes(S.t) && trad`À poser au bord de la voie`) ||
          (S.t === 'N'
            ? trad`Le train va grimper ou descendre`
            : RAY[S.t]
              ? S.s > 0
                ? trad`On tourne à gauche`
                : trad`On tourne à droite`
              : S.t === 'H'
                ? trad`Deux voies vont se croiser ici`
                : depart(S.t)
                  ? trad`La voie se sépare en deux`
                  : arrivee(S.t)
                    ? trad`Les deux voies se rejoignent`
                    : S.t === 'GA'
                      ? trad`Le bâtiment vers l’intérieur du circuit`
                      : trad`Tout droit`),
      },
      stepBack: () => (s.step ? this.go({ step: s.step - 1 }) : this.go({ screen: 'detail' })),
      nextLabel: s.step < c.steps.length - 1 ? trad`C'est posé` : trad`Le train démarre !`,
      stepNext: () => {
        if (s.step < c.steps.length - 1) return this.go({ step: s.step + 1 });
        this.sc.party();
        this.rouler('train');
      },
      playAnim: an,
      monter: () => this.aBord(this.pilote().id),
      cabine: s.cabine && {
        ton: this.pilote().c1 || c.loco,
        fermer: () => this.go({ cabine: false }),
        abord: (id: string) => this.aBord(id),
      },
      speed: s.speed,
      setSpeed: (e: ChangeEvent<HTMLInputElement>) => {
        const v = +e.target.value;
        this.sc.user = 1;
        this.sc.speed = v / 45;
        this.wake();
        this.setState({ speed: v });
      },
      total: tot,
      digits: String(tot)
        .padStart(2, '0')
        .split('')
        .map((d) => ({ y: -112 * +d, col: '0\n1\n2\n3\n4\n5\n6\n7\n8\n9' })),
      feasible: pluriel(ok)
        ? trad`${ok} circuits possibles sur ${CIRCUITS.length}`
        : trad`${ok} circuit possible sur ${CIRCUITS.length}`,
      sets: { sets: s.sets, changer: (sets: Quantites) => this.setState({ sets }) },
      stock: this.pieces(st),
      occ: { occ: s.occ, changer: (occ: Memoire['occ']) => this.setState({ occ }) },
      trains: {
        ...this.telecommande(),
        liste: s.trains,
        piste: s.piste,
        max: MAX_TRAINS,
        plein: s.piste.length >= MAX_TRAINS,
        rouler: (id: string) => {
          const piste = s.piste.includes(id)
            ? s.piste.filter((x) => x !== id)
            : [...s.piste, id].slice(0, MAX_TRAINS);
          this.setState({ piste, fol: 0 }, () => this.aim());
        },
        voir: () => this.rouler('train'),
        trop:
          s.piste.length > nT && s.piste.length > 1
            ? trad`Ce circuit est court : ${nT > 1 ? trad`${nT} trains y roulent` : trad`un seul train y roule`}.`
            : '',
        // Renvoie un message si l'appareil n'a plus de place, et ne change alors rien.
        valider: (t: Train): string | undefined => {
          const trains = s.trains.some((x) => x.id === t.id)
            ? s.trains.map((x) => (x.id === t.id ? t : x))
            : [...s.trains, t];
          if (!enregistrer({ ...s, trains }) && t.photo)
            return trad`La photo ne tient pas dans la mémoire de cet appareil. Retire-la ou supprimes-en une autre.`;
          this.setState({ trains });
        },
        // Ajoute d'un coup des modèles tout faits.
        ajouter: (l: Train[]) =>
          this.setState((e) => ({
            trains: [...e.trains, ...l.filter((t) => !e.trains.some((x) => x.id === t.id))],
          })),
        supprimer: (id: string) =>
          this.setState({
            trains: s.trains.filter((x) => x.id !== id),
            piste: s.piste.filter((x) => x !== id),
          }),
      },
      album: this.album(),
      print: s.print && {
        ...s.print,
        circuits: tous,
        age: s.age,
        possibles: tous.filter((q) => !this.lack(q, st).length).map((q) => q.id),
        fermer: () => this.setState({ print: null }),
      },
      galerie: s.galerie && {
        circuits: tous,
        actuel: s.i,
        construire: () => this.setState({ galerie: false, atelier: { m: s.brouillon } }),
        vide,
        manque: tous.map((q) => this.lack(q, st).reduce((a, k) => a + k[1], 0)),
        choisir: (i: number) => {
          this.setState({ galerie: false });
          this.jump(i);
        },
        fermer: () => this.setState({ galerie: false }),
      },
      atelier: s.atelier && this.atelier(s.atelier),
      construire: () => this.setState({ atelier: { m: s.brouillon } }),
      modifier:
        c.perso && c.id !== RECU && (() => this.setState({ atelier: s.persos.find((p) => p.id === c.id)! })),
      partager: () => this.partager(c),
      partage: s.partage && { ...s.partage, fermer: () => this.setState({ partage: null }) },
      casse: s.casse && {
        fermer: () => {
          this.oublierLien();
          this.setState({ casse: false });
        },
      },
      recu: s.lien === c.id && {
        manque: !vide && lk.length > 0,
        texte: s.plein ? trad`Cet appareil n’a plus de place pour garder ce circuit.` : okText,
        coffrets: vide && (() => this.setState({ accueil: { ...s.sets } })),
        garder: c.id === RECU && (() => this.garder()),
      },
      pause: {
        on: s.calme,
        changer: () => {
          this.sc.pause = !s.calme;
          this.sc.user = 0;
          this.wake();
          this.setState({ calme: !s.calme });
        },
      },
      saison: {
        id: s.saison,
        nom: NOMS[s.saison],
        changer: () => {
          const saison = SAISONS[(SAISONS.indexOf(s.saison) + 1) % 4];
          this.sc.saison = saison;
          this.setState({ saison });
        },
      },
      openGalerie: () => this.setState({ galerie: true }),
      installer: s.inst && (() => installer().then((aide) => this.setState({ aideInst: aide }))),
      aideInst: s.aideInst && { quoi: s.aideInst, fermer: () => this.setState({ aideInst: null }) },
      printAll: () => this.setState({ print: { depart: null } }),
      printOne: () => this.setState({ print: { depart: c.id } }),
      place: trad`Circuit de ${c.espace.l} × ${c.espace.p} cm. Prévois ${c.espace.jeu.map((q) => nombre(Math.ceil(q / 10) / 10)).join(' × ')} m pour jouer autour.`,
      navT: nav ? 'none' : wd ? 'translateY(-120px)' : 'translateY(110px)',
      navV: nav ? ('visible' as const) : ('hidden' as const),
      navD: nav ? '0s' : '.6s',
      navX: ti * 100,
      tabs: (
        [
          [trad`Circuits`, 'M7 6h8a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8', 'home'],
          [trad`Mon bac`, 'M3 9h18l-2 11H5zM8 9V5h8v4', 'bac'],
          [
            trad`Trains`,
            'M6 4h12a2 2 0 0 1 2 2v11H4V6a2 2 0 0 1 2-2zM4 11h16M8 14h.01M16 14h.01M7 17l-2 4M17 17l2 4',
            'trains',
          ],
          [trad`Album`, 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'album'],
        ] as [string, string, Ecran][]
      ).map(([n, ic, k], i) => ({
        n,
        ic,
        fg: i === ti ? '#fff' : INK,
        cur: i === ti ? ('page' as const) : ('false' as const),
        go: () => {
          if (k === scr) return;
          this.go({ screen: k });
        },
      })),
      defile: defile(s.trains),
      down: (e: PointerEvent) => {
        this.px = e.clientX;
        this.py = e.clientY;
        this.sx = e.clientX;
        this.sc.held = 1;
        this.wake();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* pointeur déjà relâché */
        }
      },
      move: (e: PointerEvent) => {
        if (!this.sc.held) return;
        const dx = e.clientX - this.px,
          dy = e.clientY - this.py;
        this.px = e.clientX;
        this.py = e.clientY;
        if (scr === 'home') {
          if (!this.sc.out) this.sc.drag += dx * 0.8;
        } else {
          this.sc.orbit -= dx * 0.5;
          if (!(scr === 'detail' && s.view === 'plan')) this.sc.tilt += dy * 0.3;
        }
        this.wake();
      },
      up: (e: PointerEvent) => {
        if (!this.sc.held) return;
        this.sc.held = 0;
        // Geste repris par le navigateur, par exemple pour zoomer à deux doigts.
        if (e.type === 'pointercancel') return;
        const d = e.clientX - this.sx;
        if (scr === 'home' && Math.abs(d) > 45) this.jump(s.i + (d < 0 ? 1 : -1));
      },
    };
  }
  override render() {
    const v = this.values(),
      { screen, atelier } = this.state;
    // Lu à voix haute quand on change de circuit ou d'étape.
    const annonce = atelier
      ? ''
      : screen === 'build'
        ? trad`Étape ${v.stepOf} : ${v.st.q.slice(2)} ${v.st.n}. ${v.st.h}`
        : screen === 'home'
          ? `${v.c.flat}, ${v.meta}. ${v.okText}`
          : '';
    return <View v={{ ...v, annonce }} />;
  }
}
