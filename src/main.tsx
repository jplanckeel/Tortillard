import { createRoot } from 'react-dom/client';
import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/figtree/latin-700.css';
import '@fontsource/figtree/latin-800.css';
import './styles.css';
import { preparer } from './installation.ts';
import { preparerLangue } from './langue.ts';

preparer();

// Les données et les écrans lisent leurs textes à l'import : la langue d'abord, l'application ensuite.
preparerLangue()
  .then(() => import('./App.tsx'))
  .then(({ default: App }) => createRoot(document.getElementById('root')!).render(<App />));
