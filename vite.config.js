import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import site from './site/plugin.js';

// Écrit dist/sw.js avec la liste des fichiers à garder sur l'appareil.
// La version change dès qu'un de ces fichiers change, ce qui déclenche la mise à jour.
function horsConnexion() {
  return {
    name: 'hors-connexion',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const code = readFileSync('src/sw.js', 'utf8');
        const publics = readdirSync('public', { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile())
          .map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/'));
        const contenus = [
          ...Object.values(bundle).map((f) => [f.fileName, f.type === 'chunk' ? f.code : f.source]),
          ...publics.map((f) => [f.slice('public/'.length), readFileSync(f)]),
        ].sort(([a], [b]) => (a < b ? -1 : 1));
        const empreinte = createHash('sha256').update(code);
        contenus.forEach(([nom, contenu]) => empreinte.update(nom).update(contenu));
        // Seule l'application est gardée, pas les autres pages du site ni les fichiers pour les moteurs.
        const fichiers = contenus
          .filter(([nom]) => nom === 'index.html' || !/\.(html|txt|xml)$/.test(nom))
          .map(([nom]) => (nom === 'index.html' ? '/' : '/' + nom));
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source:
            `const VERSION = ${JSON.stringify(empreinte.digest('hex').slice(0, 12))};\n` +
            `const FICHIERS = ${JSON.stringify(fichiers)};\n` +
            code,
        });
      },
    },
  };
}

export default defineConfig({ plugins: [react(), site(), horsConnexion()] });
