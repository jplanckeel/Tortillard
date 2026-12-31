# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Tortillard propose des circuits de train en bois faisables avec les rails que l'on possède. Application React 19 + Vite, sans serveur. Le code, les commentaires, l'interface et les messages de commit (`feat:`, `docs:`…) sont en français.

## Commandes

Node.js 22.12 ou plus récent.

```sh
npm run dev
npm test                                                    # node --test, sans navigateur
node --test test/circuits.test.js                           # un seul fichier
node --test --test-name-pattern="Grand Huit" test/*.test.js # un seul test
npm run lint
npm run format                                              # prettier --write
npm run build
docker compose up -d --build                                # http://127.0.0.1:8080
```

## Architecture

**`shared/` : données et géométrie, sans DOM.** `data.js` déclare rails, circuits, missions, coffrets et trains. `geometry.js` exécute `CIRCUITS.forEach(build)` à l'import et **modifie les objets de `CIRCUITS`** : `need`, `steps`, `pieces`, `path`, `gap`, `espace`, `flat`, `d`, `vb`… n'existent qu'une fois `geometry.js` importé (d'où l'import sans nom dans `test/circuits.test.js`). `shared/` et `src/memoire.js` doivent rester importables par Node, les tests en dépendent.

**`src/App.jsx` : tout l'état.** Un seul composant classe. `values()` calcule à chaque rendu un gros objet `v` (textes, couleurs, dimensions, actions) que `View.jsx` affiche ; la logique va dans `values()`, pas dans les vues. Il n'y a pas de routeur : `state.screen` vaut `splash`, `home`, `detail`, `build`, `play`, `bac`, `trains` ou `scan`. Tous les écrans restent montés et `lay()` les montre ou les cache. `go()` change d'écran puis appelle `aim()`.

**`src/scene.js` : le relief, hors de React.** `Scene` dessine sur un canvas 2D (pas de WebGL). `App` la pilote en écrivant directement ses propriétés (`sc.step`, `sc.speed`, `sc.fol`, `sc.train`…) et en appelant `load`, `change`, `fit`, `frame`. `aim()` cadre la caméra dans la zone laissée libre par l'interface : si la mise en page d'un écran change, ajuster aussi ses zones `Z`, avec les seuils de 740 et 1000 px.

**`src/memoire.js` : enregistrement** dans `localStorage`, clé `tortillard.v1`. Un nouveau champ à garder se déclare dans `DEFAUT`, `charger`, `enregistrer` et la liste de clés de `componentDidUpdate`. `charger` doit accepter des données absentes ou abîmées. Le bac (`stock()`) additionne coffrets cochés (`sets`), pièces d'occasion (`occ`) et corrections manuelles (`extra`, qui peuvent être négatives).

## Circuits et pièces

- Longueurs en mm, `espace` en cm. Une étape de `seq` est `[pièce, sens (1 gauche, -1 droite), altitude de fin]`. Une courbe tourne de 45°.
- `side` est la voie secondaire : elle part de l'aiguillage `L` et rejoint l'aiguillage `M`.
- `lu: 1` prend les cotes LUPILU (`LU`) à la place des cotes BRIO (`LEN`, `RAY`). Les circuits `lu` doivent être faisables avec les coffrets Chantier et Gare, et un test fixe leur nombre à quatre.
- `H` est le croisement, `h` le second passage dessus : il n'est pas compté comme pièce.
- Le code reconnaît les pièces à leur lettre : `t[0]` `L` ou `M` pour un aiguillage, `t[1] === '1'` pour la petite courbe. Choisir le code d'une nouvelle pièce en conséquence.
- Ajouter un circuit : une entrée dans `CIRCUITS`, trois missions (une par tranche d'âge) dans `MISSIONS`, puis `npm test`. La boucle doit se refermer à 20 mm près ; `build` répartit l'écart sur les joints.

## À savoir

- La photo du bac est une démonstration (`FOUND`) et ne change pas le bac. « Au hasard » pioche dans les circuits existants.
- L'application ne lit pas `catalogue/`, qui sert de référence sourcée ; les cotes utilisées sont dans `shared/data.js`. `python3 catalogue/verifier-circuits.py` contrôle le catalogue. ESLint et Prettier ignorent ce dossier.
- Certaines cotes et le contenu du coffret WOOD N PLAY sont estimés sur photo : garder cette mention (`estime`, commentaires, README).
- Le serveur MCP (connexion avec Claude) est en pause sur la branche `feat/serveur-mcp`.
