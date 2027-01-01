import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, transformWithOxc, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import site from './site/plugin.ts';

// Écrit dist/sw.js avec la liste des fichiers à garder sur l'appareil.
// La version change dès qu'un de ces fichiers change, ce qui déclenche la mise à jour.
function horsConnexion(): Plugin {
  return {
    name: 'hors-connexion',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const { code } = await transformWithOxc(readFileSync('src/sw.ts', 'utf8'), 'sw.ts', {
          sourcemap: false,
        });
        const publics = readdirSync('public', { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile())
          .map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/'));
        const contenus: [string, string | Uint8Array][] = [
          ...Object.values(bundle).map(
            (f) => [f.fileName, f.type === 'chunk' ? f.code : f.source] as [string, string | Uint8Array],
          ),
          ...publics.map((f) => [f.slice('public/'.length), readFileSync(f)] as [string, Uint8Array]),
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

// main.tsx attend la langue avant d'importer l'application : on la télécharge dès la lecture de la page.
function avance(): Plugin {
  return {
    name: 'avance',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_, { bundle }) =>
        Object.values(bundle || {})
          .filter((f) => f.type === 'chunk' && f.facadeModuleId?.endsWith('/src/App.tsx'))
          .map((f) => ({
            tag: 'link',
            attrs: { rel: 'modulepreload', crossorigin: true, href: '/' + f.fileName },
            injectTo: 'head' as const,
          })),
    },
  };
}

export default defineConfig({ plugins: [react(), avance(), site(), horsConnexion()] });
