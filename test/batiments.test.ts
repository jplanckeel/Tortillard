import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACC, NAMES } from '../shared/data.ts';
import { voie } from '../shared/voie.ts';
import { EMPRISE, HAUT, PERCHES, TRAVERSES, build, coins } from '../shared/geometry.ts';
import {
  BATIMENTS,
  ajouter,
  analyser,
  batir,
  compter,
  inserer,
  lire,
  nettoyer,
  placer,
  retirer,
  terminer,
  tourner,
  versCircuit,
} from '../shared/atelier.ts';
import { defauts } from '../shared/controle.ts';
import { obstacles } from '../src/decor.ts';
import { DESSINES, batiment } from '../src/batiments.ts';
import { RECU, adresse, circuitDemande } from '../src/lien.ts';
import type { Code, Point, Rail, Ref } from '../shared/types.ts';
import type { Objet, Scene } from '../src/scene.ts';
import { sur } from './aide.ts';

const m = (s: string) => nettoyer(voie(s).map(([t, d]) => ({ t, s: d })));
const BOUCLE = m('D D 4G D D 4G');
const PONT = m('N D D N 4G D D D D 4G');
const garage = () => ajouter(m('L D D 4G D D A 4G').with(0, { t: 'L', s: -1, b: [] }), 0, 'D', 1);

test('chaque bâtiment a un nom, une emprise et un dessin fini', () => {
  // Fausse scène : elle vérifie seulement que tout ce qui est dessiné est un nombre.
  const nombre = (l: unknown[]) =>
    (l.flat(9) as unknown[]).forEach((q) => assert.ok(Number.isFinite(q), String(q)));
  for (const s of [1, -1])
    for (const yaw of [0, 100, 215])
      for (const t of DESSINES) {
        const [sy, cy] = [Math.sin(yaw), Math.cos(yaw)];
        let faces = 0;
        const S = {
          k: { s: 1, sy, cy, sp: 0.6, cp: 0.8 },
          regard: [-sy, -cy],
          toits: 0.5,
          x: Object.fromEntries(
            ['beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'ellipse', 'stroke'].map((k) => [
              k,
              () => {},
            ]),
          ),
          P: ([x, y, z = 0]: Point) => [x * cy - y * sy, -(x * sy + y * cy) * 0.6 - z * 0.8, x * sy + y * cy],
          poly: (l: Point[]) => nombre(l),
          tracer: (l: Point[]) => nombre(l),
          aire: (l: Point[]) => {
            nombre(l);
            return -1;
          },
          ext: (l: Point[], a: number, b: number) => {
            nombre([l, a, b]);
            assert.ok(b > a, t);
            faces++;
          },
        };
        const c = build({
            title: t,
            seq: [[t === 'PC' ? 'E' : 'D', 1, PERCHES.includes(t) ? HAUT : 0, null, [t, s]]],
            ouvert: true,
            trees: [],
          }),
          out: Objet[] = [];
        batiment(S as unknown as Scene, c.acc[0], out);
        out.forEach((q) => {
          assert.ok(q.z1 > q.z0, t);
          nombre(q.pts);
          q.f();
        });
        assert.ok(faces > 2, t);
      }
  for (const t of BATIMENTS) {
    assert.ok(NAMES[t] && ACC.includes(t) && EMPRISE[t], t);
    assert.ok(DESSINES.includes(t) || ['TU', 'GR', 'GB', 'SI', 'ET', 'CA'].includes(t), t);
  }
});
test('chaque bâtiment trouve une place, sans rien gêner', () => {
  for (const t of BATIMENTS) {
    const base = PERCHES.includes(t) ? (t === 'PC' ? m('N 4G N D D 4G D D') : PONT) : BOUCLE,
      n = sur(placer(base, t), t);
    const a = analyser(n.m);
    assert.deepEqual(a.gene, [], t);
    if (t === 'PC') continue;
    assert.ok(a.bon, t);
    const c = sur(versCircuit({ id: 'x', nom: 'x', ton: 'bleu', m: n.m }));
    assert.equal(c.need[t], 1);
    assert.deepEqual(defauts(c), [], t);
    assert.ok(c.steps.some((s) => s.acc && s.t === t));
    assert.ok(obstacles(c).every((q) => q.every(Number.isFinite)));
  }
});
test('le dépôt se met au bout de la voie de garage, et ferme cette voie', () => {
  const g = garage(),
    n = sur(placer(g, 'RO'));
  assert.deepEqual(n.ref, [0, 0]);
  const a = analyser(n.m),
    [d] = sur(a.c).acc,
    fin = sur(d.sur.lines[0].at(-1));
  assert.ok(d.bout && a.bon);
  assert.deepEqual(a.bouts, []);
  // L'entrée du dépôt touche le bout du rail, le dépôt est entièrement au-delà.
  const l = coins(d),
    entree = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2];
  assert.ok(Math.hypot(entree[0] - fin[0], entree[1] - fin[1]) < 2);
  // Un rail ajouté après lui le remet au bord de la voie.
  assert.ok(!analyser(inserer(n.m, [0, 0], 'D', 1)).c?.acc[0].bout);
});
test('le bâtiment suit son rail et disparaît avec lui', () => {
  const n = batir(BOUCLE, [1], ['SI', -1]);
  assert.deepEqual(lire(inserer(n, [0], 'A', 1), [2])?.a, ['SI', -1]);
  assert.deepEqual(compter(n), { D: 4, E: 8, SI: 1 });
  assert.deepEqual(compter(retirer(n, [1])), { D: 3, E: 8 });
  assert.deepEqual(tourner(batir(BOUCLE, [2], ['DI', 1]), [2])[2], { t: 'E', s: -1, a: ['DI', 1] });
  assert.deepEqual(batir(n, [1]), BOUCLE);
});
test('un bâtiment mal placé est signalé et empêche d’enregistrer', () => {
  // Trop grand pour l'intérieur d'une boucle d'un seul droit.
  const a = analyser(batir(BOUCLE, [0], ['PK', 1]));
  assert.ok(!a.bon && a.gene.length && !a.rouges.length);
  // Deux bâtiments au même endroit.
  assert.equal(analyser(batir(batir(BOUCLE, [0], ['RO', -1]), [1], ['VO', -1])).gene.length, 2);
  // Un pont suspendu au sol, un tunnel dans une courbe, une gare en hauteur.
  for (const [l, r, t] of [
    [BOUCLE, [0], 'PS'],
    [BOUCLE, [3], 'TU'],
    [PONT, [1], 'GB'],
  ] as [Rail[], Ref, Code][])
    assert.deepEqual(analyser(batir(l, r, [t, 1])).gene, [r.join()], t);
  assert.equal(placer(BOUCLE, 'PS'), null);
  assert.equal(placer([], 'RO'), null);
});
test('le train traverse un tunnel posé sur un droit court', () => {
  const n = placer(m('A A A 4G A A A 4G'), 'TU', { depuis: [1], seul: true });
  assert.ok(n && analyser(n.m).bon && TRAVERSES.includes('TU'));
});
test('la mémoire refuse un bâtiment inconnu ou sur un rail qui n’en porte pas', () => {
  assert.deepEqual(
    nettoyer([
      { t: 'D', s: 1, a: ['ZZ', 1] },
      { t: 'N', s: 1, a: ['RO', 1] },
      { t: 'D', s: 1, a: 'RO' },
      { t: 'D', s: 1, a: ['RO', 7] },
    ]),
    [
      { t: 'D', s: 1 },
      { t: 'N', s: 1 },
      { t: 'D', s: 1 },
      { t: 'D', s: 1, a: ['RO', 1] },
    ],
  );
});
test('les bâtiments voyagent dans le lien, sur la boucle et sur une voie', () => {
  let l = sur(placer(garage(), 'RO')).m;
  for (const t of ['QC', 'PW']) l = sur(placer(l, t)).m;
  const p = { id: 'm1', nom: 'Le dépôt', ton: 'bleu', m: l },
    url = adresse('m1', p, 'https://exemple.fr');
  assert.match(url, /\*RO/);
  assert.deepEqual(circuitDemande([], new URL(url)).recu, { ...p, id: RECU });
  for (const faux of ['D*ZZ', 'N*RO', 'D*', 'D*RO*RO'])
    assert.ok(
      circuitDemande([], new URL(`https://exemple.fr/#rails=${faux}.D.E.E.E.E.D.D.E.E.E.E`)).casse,
      faux,
    );
});
test('« Fermer la boucle pour moi » garde les bâtiments déjà posés', () => {
  const n = sur(terminer(batir(m('D D 4G'), [0], ['SI', -1]), null, { D: 4, E: 8 }));
  assert.deepEqual(n[0].a, ['SI', -1]);
  assert.ok(analyser(n).bon);
});
test('une voie qui rejoint la boucle dans l’autre sens garde ses bâtiments du même côté', () => {
  const l = m('L D D M 4G D D A A 4G');
  for (const bout of [0, 3]) {
    const n = terminer(l, bout, { D: 9, A: 9, A1: 9, A2: 9, E: 20, E1: 20 });
    if (!n) continue;
    const i = sur(n[bout].b).findIndex((p) => p.t === 'D' || p.t === 'A');
    if (i < 0) continue;
    const a = analyser(batir(n, [bout, i], ['RV', 1])),
      [s] = sur(a.c).acc;
    // Côté gauche en suivant la voie depuis son aiguillage : à l'extérieur ou à l'intérieur, mais le même rail.
    assert.equal(s.sur.ref?.join(), [bout, i].join());
    assert.equal(s.s, bout ? -1 : 1);
  }
});
