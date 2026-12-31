// Outils que Claude reçoit quand on le connecte à un bac.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { CIRCUITS } from '../shared/data.js';
import { JEU_MAX, decrireBac, estLupilu, verifier } from '../shared/proposition.js';
import { MAX_CIRCUITS } from './store.js';

const MODE_EMPLOI = `Tu proposes des circuits de train en bois à une famille, avec les seules pièces de son bac.

Écrire un circuit : une liste d'étapes, posées bout à bout depuis le départ, dans le sens du train.
- Droits : "A" (moyen), "A1" (court), "D" (grand), "P" (rail de chantier avec grue ou décor), "PN" (passage à niveau).
- Courbes de 45° : "E:g" ou "E:d" (grande, à gauche ou à droite), "E1:g" ou "E1:d" (petite).
- "GA" : la gare. Son quai porte un rail droit et le bâtiment occupe environ 215 × 230 mm à gauche de la voie.
- Pont : "N:monte", puis des droits, puis "N:descend".
- Voie secondaire : un seul "L:g" ou "L:d" (la voie se sépare), plus loin un seul "M" du même côté (les voies se rejoignent), et voie_secondaire pour les pièces posées entre les deux.
- Les croisements à plat (H) ne sont pas encore acceptés.

Règles : une boucle demande 8 courbes de plus d'un côté que de l'autre, et des côtés opposés de même longueur (${JEU_MAX} mm de jeu au plus).
Méthode : appelle lire_bac, compose, appelle verifier_circuit et corrige d'après les écarts annoncés. Quand il est valide, appelle proposer_circuit : il apparaît aussitôt dans l'application. Varie les formes et tiens compte de l'âge des enfants.
Parle à la famille avec le nom des pièces, jamais avec leurs codes.`;

const voie = z
  .array(z.string().max(12))
  .min(3)
  .max(60)
  .describe('Étapes, par exemple ["GA","E:g","E:g","A"]');
const secondaire = z
  .array(z.string().max(12))
  .max(20)
  .optional()
  .describe('Pièces entre L et M, sans les aiguillages');

const texte = (o) => ({ content: [{ type: 'text', text: JSON.stringify(o, null, 1) }] });
const lisible = (c) =>
  c.seq.map(([t, s, z = 0]) => {
    if (t === 'N') return z ? 'N:monte' : 'N:descend';
    return ['E', 'E1', 'L', 'M'].includes(t) ? `${t}:${s === -1 ? 'd' : 'g'}` : t;
  });

export function creerMcp(store, bac) {
  const srv = new McpServer(
    { name: 'tortillard', title: 'Tortillard', version: '0.2.0' },
    { instructions: MODE_EMPLOI },
  );

  srv.registerTool(
    'lire_bac',
    {
      title: 'Lire le bac de rails',
      description:
        "Donne les pièces du bac avec leurs quantités et leurs cotes, le mode d'emploi pour écrire un circuit, un exemple juste et les circuits déjà proposés. À appeler en premier.",
      inputSchema: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      store.marquerLu(bac.id);
      const lu = estLupilu(bac.sets) ? 1 : 0,
        ex = CIRCUITS.find((c) => c.id === (lu ? 'voie' : 'tour'));
      return texte({
        pieces: decrireBac(bac),
        mode_emploi: MODE_EMPLOI,
        exemple: {
          titre: ex.flat,
          voie: lisible(ex),
          ...(ex.side && { voie_secondaire: lisible({ seq: ex.side }) }),
        },
        deja_proposes: store.circuits(bac.id).map((c) => ({ titre: c.titre, voie: c.voie })),
      });
    },
  );

  srv.registerTool(
    'verifier_circuit',
    {
      title: 'Vérifier un circuit',
      description:
        "Calcule si un circuit se referme, sans collision et avec les pièces du bac. N'enregistre rien. En cas d'échec, donne les écarts en mm pour corriger.",
      inputSchema: { voie, voie_secondaire: secondaire },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (a) => texte(verifier(a, bac)),
  );

  srv.registerTool(
    'proposer_circuit',
    {
      title: 'Proposer un circuit',
      description:
        "Vérifie un circuit puis l'ajoute à l'application de la famille, avec trois missions de jeu. Refuse un circuit faux et dit pourquoi.",
      inputSchema: {
        titre: z.string().trim().min(3).max(32).describe('Nom court et joyeux, en français'),
        age: z
          .number()
          .int()
          .min(2)
          .max(12)
          .describe("Âge à partir duquel l'enfant peut le monter avec un adulte"),
        voie,
        voie_secondaire: secondaire,
        missions: z
          .array(
            z.object({ titre: z.string().trim().min(3).max(40), texte: z.string().trim().min(10).max(160) }),
          )
          .length(3)
          .describe('Trois idées de jeu en français : pour 2-3 ans, 4-5 ans, puis 6 ans et plus'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (a) => {
      const r = verifier(a, bac);
      if (!r.valide) return { ...texte(r), isError: true };
      if (store.nombre(bac.id) >= MAX_CIRCUITS)
        return {
          ...texte({
            probleme: `Le bac a déjà ${MAX_CIRCUITS} circuits proposés. La famille doit en supprimer dans l'application.`,
          }),
          isError: true,
        };
      store.ajouter(bac.id, { ...a, lupilu: estLupilu(bac.sets) });
      return texte({ ajoute: true, titre: a.titre, ...r });
    },
  );
  return srv;
}
