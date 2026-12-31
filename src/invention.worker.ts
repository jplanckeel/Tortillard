// La recherche prend une à trois secondes : à part, elle ne fige pas l'écran.
import { inventer, type Demande } from '../shared/generateur.ts';

self.onmessage = (e: MessageEvent<Demande>) => self.postMessage(inventer(e.data));
