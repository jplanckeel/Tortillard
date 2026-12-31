// La recherche prend une à trois secondes : à part, elle ne fige pas l'écran.
import { inventer } from '../shared/generateur.ts';

self.onmessage = (e) => self.postMessage(inventer(e.data));
