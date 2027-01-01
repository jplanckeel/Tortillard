import { LANGUES, langue } from '../shared/langue.ts';
import { retenir } from './langue.ts';

// Chaque langue est écrite dans sa propre langue, pour s'y retrouver quand l'écran est dans une autre.
export default function Langue() {
  return (
    <label className="langue">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3.500 6 3.500 9S15 18 12 21M12 3C9 6 8.500 9 8.500 12S9 18 12 21" />
      </svg>
      <select
        aria-label="Langue, language"
        value={langue()}
        onChange={(e) => {
          // Beaucoup de textes sont lus au démarrage : la page repart, le bac est déjà enregistré.
          retenir(e.target.value);
          location.reload();
        }}
      >
        {Object.entries(LANGUES).map(([code, nom]) => (
          <option key={code} value={code} lang={code}>
            {nom}
          </option>
        ))}
      </select>
    </label>
  );
}
