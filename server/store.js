// Bacs et circuits proposés, dans une base SQLite.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export const MAX_CIRCUITS = 50;
const empreinte = (code) => createHash('sha256').update(code).digest('hex');

export function ouvrirStore(fichier) {
  const db = new DatabaseSync(fichier);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS bacs (
      id TEXT PRIMARY KEY, contenu TEXT NOT NULL, cree INTEGER NOT NULL, lu INTEGER
    );
    CREATE TABLE IF NOT EXISTS circuits (
      id TEXT PRIMARY KEY, bac TEXT NOT NULL REFERENCES bacs(id) ON DELETE CASCADE,
      contenu TEXT NOT NULL, cree INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS circuits_bac ON circuits(bac, cree);
  `);
  const q = {
    creer: db.prepare('INSERT INTO bacs (id, contenu, cree) VALUES (?, ?, ?)'),
    lire: db.prepare('SELECT * FROM bacs WHERE id = ?'),
    ecrire: db.prepare('UPDATE bacs SET contenu = ? WHERE id = ?'),
    marquer: db.prepare('UPDATE bacs SET lu = ? WHERE id = ?'),
    supprimer: db.prepare('DELETE FROM bacs WHERE id = ?'),
    circuits: db.prepare('SELECT * FROM circuits WHERE bac = ? ORDER BY cree, rowid'),
    nombre: db.prepare('SELECT count(*) AS n FROM circuits WHERE bac = ?'),
    ajouter: db.prepare('INSERT INTO circuits (id, bac, contenu, cree) VALUES (?, ?, ?, ?)'),
    retirer: db.prepare('DELETE FROM circuits WHERE id = ? AND bac = ?'),
  };
  return {
    // Le code secret n'est jamais gardé, seulement son empreinte.
    creer(bac) {
      const code = randomBytes(24).toString('base64url');
      q.creer.run(empreinte(code), JSON.stringify(bac), Date.now());
      return code;
    },
    trouver(code) {
      const b = code && q.lire.get(empreinte(code));
      return b ? { id: b.id, lu: b.lu, ...JSON.parse(b.contenu) } : null;
    },
    ecrire: (id, bac) => q.ecrire.run(JSON.stringify(bac), id),
    marquerLu: (id) => q.marquer.run(Date.now(), id),
    supprimer: (id) => q.supprimer.run(id),
    circuits: (id) => q.circuits.all(id).map((c) => ({ id: c.id, cree: c.cree, ...JSON.parse(c.contenu) })),
    nombre: (id) => q.nombre.get(id).n,
    ajouter(bac, circuit) {
      const id = randomUUID();
      q.ajouter.run(id, bac, JSON.stringify(circuit), Date.now());
      return id;
    },
    retirer: (bac, id) => q.retirer.run(id, bac).changes > 0,
    fermer: () => db.close(),
  };
}
