// Installation de l'application web sur l'écran d'accueil, sans passer par un magasin d'applications.
// Absent des types du DOM : seuls les navigateurs de la famille de Chrome l'envoient.
interface Invitation extends Event {
  prompt(): Promise<unknown>;
}
export type Appareil = 'ios' | 'android';
let invite: Invitation | null = null; // fenêtre d'installation proposée par le navigateur (Chrome, Edge, Samsung Internet)
let prevenir = () => {};

const lancee = () =>
  matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

// 'ios', 'android' ou null. L'iPad se présente comme un Mac, mais lui seul a un écran tactile.
export function appareil({
  userAgent,
  maxTouchPoints = 0,
}: { userAgent: string; maxTouchPoints?: number } = navigator): Appareil | null {
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios';
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return /Android/.test(userAgent) ? 'android' : null;
}

// À appeler avant le premier affichage : le navigateur n'envoie son invitation qu'une fois.
export function preparer() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    invite = e as Invitation;
    prevenir();
  });
  addEventListener('appinstalled', () => {
    invite = null;
    prevenir();
  });
  if (lancee()) navigator.storage?.persist?.().catch(() => {});
  if (import.meta.env.PROD && 'serviceWorker' in navigator)
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
export function ecouterInstallation(f: () => void) {
  prevenir = f;
  return () => {
    prevenir = () => {};
  };
}
export const installable = () => !lancee() && !!(invite || appareil());

// Ouvre la fenêtre du navigateur, ou renvoie l'aide à afficher quand il n'en a pas.
export async function installer(): Promise<Appareil | null> {
  if (!invite) return appareil();
  const e = invite;
  invite = null; // une invitation ne sert qu'une fois
  await e.prompt();
  prevenir();
  return null;
}
