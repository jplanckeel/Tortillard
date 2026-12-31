import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { creerServeur } from '../server/index.js';
import { ouvrirStore } from '../server/store.js';

const BAC = { sets: { cha: 1, gar: 1 }, extra: {} };
const MISSIONS = [1, 2, 3].map((n) => ({ titre: `Mission ${n}`, texte: 'Fais rouler le train doucement.' }));
const g = (n) => Array(n).fill('E:g');
const JUSTE = ['GA', ...g(4), 'P', 'A1', ...g(4)];
let srv, url, store;

const appel = (chemin, method = 'GET', code, corps) =>
  fetch(url + chemin, {
    method,
    headers: { ...(code && { Authorization: `Bearer ${code}` }) },
    body: corps && JSON.stringify(corps),
  });
const creer = async (bac = BAC) => (await (await appel('/api/bac', 'POST', null, bac)).json()).code;
const claude = async (code) => {
  const c = new Client({ name: 'test', version: '1' });
  await c.connect(new StreamableHTTPClientTransport(new URL(`${url}/mcp/${code}`)));
  return c;
};
const lire = (r) => JSON.parse(r.content[0].text);

before(async () => {
  const dist = await mkdtemp(join(tmpdir(), 'tort-'));
  await writeFile(join(dist, 'index.html'), '<title>ok</title>');
  store = ouvrirStore(':memory:');
  srv = creerServeur({ store, dist, creationsParHeure: 8 });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${srv.address().port}`;
});
after(() => {
  srv.closeAllConnections();
  srv.close();
  store.fermer();
});

test('Claude lit le bac, vérifie, propose, et le circuit arrive dans le bon bac', async () => {
  const code = await creer(),
    autre = await creer(),
    c = await claude(code);
  assert.deepEqual((await c.listTools()).tools.map((t) => t.name).sort(), [
    'lire_bac',
    'proposer_circuit',
    'verifier_circuit',
  ]);
  const bac = lire(await c.callTool({ name: 'lire_bac', arguments: {} }));
  assert.equal(bac.pieces.find((p) => p.code === 'GA').quantite, 1);
  const { voie, voie_secondaire } = bac.exemple;
  assert.equal(
    lire(await c.callTool({ name: 'verifier_circuit', arguments: { voie, voie_secondaire } })).valide,
    true,
  );

  const faux = await c.callTool({
    name: 'proposer_circuit',
    arguments: { titre: 'Trop court', age: 3, voie: ['GA', ...g(4), 'P', ...g(4)], missions: MISSIONS },
  });
  assert.equal(faux.isError, true);
  const bon = await c.callTool({
    name: 'proposer_circuit',
    arguments: { titre: 'Le tour du soir', age: 3, voie: JUSTE, missions: MISSIONS },
  });
  assert.ok(!bon.isError, bon.content[0].text);
  await c.close();

  const r = await (await appel('/api/bac', 'GET', code)).json();
  assert.equal(r.circuits.length, 1);
  assert.equal(r.circuits[0].titre, 'Le tour du soir');
  assert.ok(r.lu);
  assert.equal((await (await appel('/api/bac', 'GET', autre)).json()).circuits.length, 0);
  const id = r.circuits[0].id;
  assert.equal((await appel(`/api/bac/circuits/${id}`, 'DELETE', autre)).status, 404);
  assert.equal((await appel(`/api/bac/circuits/${id}`, 'DELETE', code)).status, 200);
});

test('le bac se met à jour puis se supprime', async () => {
  const code = await creer();
  await appel('/api/bac', 'PUT', code, { sets: { cha: 0, inconnu: 1 }, extra: { D: 2, X: 4 } });
  const r = await (await appel('/api/bac', 'GET', code)).json();
  assert.deepEqual([r.sets, r.extra], [{ cha: 0 }, { D: 2 }]);
  assert.equal((await appel('/api/bac', 'DELETE', code)).status, 200);
  assert.equal((await appel('/api/bac', 'GET', code)).status, 404);
  await assert.rejects(claude(code));
});

test('refuse les demandes incorrectes', async () => {
  const code = await creer();
  assert.equal((await appel('/api/bac', 'GET', 'faux')).status, 404);
  assert.equal((await appel('/api/bac', 'PUT', code, { sets: { cha: 'x' }, extra: {} })).status, 400);
  assert.equal((await appel('/api/bac', 'PUT', code, { a: 'x'.repeat(70000) })).status, 413);
  assert.equal((await appel(`/mcp/${code}`)).status, 405);
  assert.equal((await appel('/.well-known/oauth-protected-resource')).status, 404);
  assert.equal((await appel('/%2e%2e/package.json')).status, 404);
  assert.equal((await appel('/nimporte')).status, 200);
});

test('limite les créations de bacs', async () => {
  let r;
  for (let i = 0; i < 9; i++) r = await appel('/api/bac', 'POST', null, BAC);
  assert.equal(r.status, 429);
});
