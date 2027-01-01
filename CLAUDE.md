# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Tortillard propose des circuits de train en bois faisables avec les rails que l'on possède. Application React 19 + Vite en TypeScript, sans serveur. Le build écrit aussi des pages publiques statiques (`site/`). Le code, les commentaires et les messages de commit (`feat:`, `docs:`…) sont en français ; l'interface est écrite en français et traduite.

## Commandes

Node.js 22.18 ou plus récent.

```sh
npm run dev
npm test                                                    # node --test, sans navigateur
node --test test/circuits.test.ts                           # un seul fichier
node --test --test-name-pattern="Grand Huit" test/*.test.ts # un seul test
npm run types                                               # tsc, tests et service worker compris
npm run lint
npm run format                                              # prettier --write
SITE_URL=https://tortillard.app npm run build                # sans SITE_URL : ni sitemap, ni adresse canonique
docker compose up -d --build                                # http://127.0.0.1:8080
```

## TypeScript

- Tout le code est en `.ts` ou `.tsx`, sauf `eslint.config.js`. Node lance les tests sans compilation : pas d'`enum` ni de propriété déclarée dans les paramètres d'un constructeur, et les imports portent leur extension (`./lien.ts`).
- Ni Vite ni les tests ne vérifient les types : lancer `npm run types`.
- Les types partagés sont dans `shared/types.ts`, les autres à côté du code qui les produit (`Etat` et `Vue` dans `App.tsx`, `Memoire` dans `memoire.ts`).
- `src/sw.ts` a son propre `tsconfig.sw.json`, car il ne tourne pas dans une page.
- TypeScript reste en 6.0 tant que `typescript-eslint` n'accepte pas la version 7.

## Tests

- `test/compatibilite.test.ts` fige un bac enregistré et des liens déjà envoyés : s'il échoue, corriger le code, pas le texte.
- `test/scene.test.ts` dessine tous les circuits sur un faux canvas ; `test/ecrans.test.ts` rend les écrans et les pages publiques avec Vite ; `test/navigateur.test.ts` simule l'historique, le son et le service worker.
- Les aides communes sont dans `test/aide.ts`.

## Architecture

**`shared/` : données et géométrie, sans DOM.** `data.ts` déclare rails, circuits, missions, coffrets et trains. `geometry.ts` exécute `CIRCUITS.forEach(build)` à l'import et **modifie les objets de `CIRCUITS`** : `need`, `steps`, `pieces`, `path`, `gap`, `espace`, `flat`, `d`, `vb`… n'existent qu'une fois `geometry.ts` importé (d'où l'import sans nom dans `test/circuits.test.ts`). `shared/` et `src/memoire.ts` doivent rester importables par Node, les tests en dépendent.

**`src/App.tsx` : tout l'état.** Un seul composant classe. `values()` calcule à chaque rendu un gros objet `v` (textes, couleurs, dimensions, actions) que `View.tsx` affiche ; la logique va dans `values()`, pas dans les vues. Il n'y a pas de routeur : `state.screen` vaut `splash`, `home`, `detail`, `build`, `play`, `bac`, `trains` ou `album`. Tous les écrans restent montés et `lay()` les montre ou les cache. `go()` change d'écran puis appelle `aim()`. Chaque section porte `data-ecran` et un titre `data-titre` : `componentDidUpdate` y place le focus. `v.annonce` est lu par les lecteurs d'écran.

**`src/retour.ts` : bouton Retour.** Une entrée d'historique par niveau ouvert. Tout nouvel écran ou nouvelle fenêtre tenue dans l'état d'`App` s'ajoute à `ECRANS` ou `FENETRES`. Les fenêtres propres à un écran (`Feuille`) sont fermées par leur événement `cancel`.

**`src/Atelier.tsx` et `shared/atelier.ts` : circuits construits par la famille.** Ils sont dans `state.persos` ; utiliser `liste()` et non `CIRCUITS` pour parcourir tous les circuits. `shared/controle.ts` cherche les chevauchements.

**`src/styles.css` : mise en page et couleurs.** Les couleurs communes sont des variables sur `:root` ; le canvas et les attributs SVG gardent celles de `shared/data.ts`. Essayer tout nouvel écran à 320 px de large et en contraste élevé (`forced-colors`) : un choix y est montré par `aria-pressed` ou `aria-current`, pas par la couleur seule. `--haut`, `--bas`, `--gauche` et `--droite` donnent les marges de l'encoche.

**`src/scene.ts` : le relief, hors de React.** `Scene` dessine sur un canvas 2D (pas de WebGL). `App` la pilote en écrivant directement ses propriétés (`sc.step`, `sc.speed`, `sc.fol`…) et en appelant `load`, `change`, `fit`, `frame`. `aim()` cadre la caméra dans la zone laissée libre par l'interface : si la mise en page d'un écran change, ajuster aussi ses zones `Z`, avec les seuils de 740 et 1000 px, et `couche()` pour le téléphone couché (au moins 560 px de large, moins de 560 de haut).

**Mouvement.** Le bouton pause (`state.calme`, `sc.pause`) et le réglage « réduire les animations » de l'appareil donnent `sc.fige` : tout nouveau mouvement de la scène le respecte, et `App` ne redessine plus une scène figée 9 s après la dernière action (`wake()`). Une animation CSS sans fin doit aussi suivre `v.pause.on`.

**`src/cabine.ts` et `src/Cabine.tsx` : vue du conducteur.** `state.cabine` ouvre la cabine, `sc.bord` donne le train, `sc.vitre` la place du pare-brise (lue par `aim()` sur `.cab-v`). `conduire()` redessine la scène en perspective avec les mêmes décors : tant que `sc.oeil` est posé, `P`, `poly`, `ext`, `tracer`, `aire` et `trait` passent par l'œil. Dans tout nouveau dessin, utiliser ces méthodes plutôt que `lineTo` et un calcul d'aire à la main, et lire `k.s` après `P()` : elles découpent ce qui passe derrière l'œil.

**`src/decor.ts`, `src/vie.ts`, `src/saisons.ts` : décors vivants.** `decorer(c)` place une fois mare, route, maisons, arbres et bonshommes dans les vides ; `vie.ts` les dessine et les anime ; la saison suit la date (`sc.saison`). Coupés sur le plan (`sc.vie`) et pendant le montage.

**`src/ordre.ts` : ordre de peinture.** Un plan de séparation décide, pour deux volumes qui se recouvrent, lequel passe devant. Tout nouveau volume de la scène passe par ce tri.

**`src/voix.ts` et `src/Mission.tsx` : missions lues à voix haute.** Synthèse vocale du navigateur, seulement avec une voix française `localService` : les voix en ligne enverraient le texte à un autre site, ce que les mentions légales excluent. Sans voix, le bouton « Écouter » n'apparaît pas. Sur petit écran, `state.panneau` montre la mission ou la télécommande.

**`src/memoire.ts` : enregistrement** dans `localStorage`, clé `tortillard.v1`. Un nouveau champ à garder se déclare dans `DEFAUT`, `charger`, `enregistrer` et la liste de clés de `componentDidUpdate`. `charger` doit accepter des données absentes ou abîmées. À la première visite, le bac et les trains sont vides : `pret` reste faux jusqu'à la réponse à « Quels coffrets as-tu ? ». Le bac (`stock()`) additionne coffrets et extensions avec leur quantité (`sets`, liste `PRODUITS`), pièces d'occasion (`occ`) et corrections manuelles (`extra`, qui peuvent être négatives).

**`src/album.ts` et `src/Album.tsx` : circuits montés**, avec photo, date, prénoms et diplôme. Les photos sont dans IndexedDB (base `tortillard.album`), pas dans `localStorage`, trop petit : `App` les lit après le premier affichage. Un souvenir garde son `Empreinte` du circuit et reste lisible si le circuit disparaît. Le diplôme est mesuré en `--u` (un centième de sa largeur), pour être le même à l'écran et imprimé.

**`shared/langue.ts` et `src/langues/` : traductions.** Le code reste en français : trad`Il manque ${n} rails` cherche la clé « Il manque {0} rails » dans le dictionnaire de la langue, et garde le français si elle manque. Tout texte affiché passe par `trad` ; les noms de `shared/` (pièces, circuits, missions, produits, trains) sont traduits à l'import. `src/main.tsx` charge donc la langue (`src/langue.ts`) avant d'importer `App.tsx`, et changer de langue recharge la page. Accords et nombres : `pluriel`, `minuscule`, `nombre`. Ne jamais comparer ni enregistrer un texte traduit. Modifier un texte français oblige à corriger sa clé dans chaque dictionnaire : `test/langues.test.ts` liste ce qui manque et ce qui ne sert plus. Nouvelle langue : un fichier dans `src/langues/`, une ligne dans `LANGUES`, une dans `DICTIONNAIRES`. Les pages publiques (`site/`) n'existent qu'en français.

**`src/lien.ts` : partage par lien.** Un circuit de la famille est écrit dans l'adresse après `#` (`nom`, `ton`, `rails`). Le format est figé par les liens déjà envoyés : on peut l'étendre, pas changer le sens des codes de pièces. Le circuit reçu vit dans `state.recu`, identifiant `recu`, jusqu'à « Garder » ; `liste()` le place en dernier.

## Circuits et pièces

- Longueurs en mm, `espace` en cm. Une étape de `seq` est `[pièce, sens (1 gauche, -1 droite), altitude de fin]`. Une courbe tourne de 45°.
- `side` est une voie secondaire de l'aiguillage `L` à l'aiguillage `M` ; `sides` en liste plusieurs (`de` et `vers` sont les rangs des aiguillages). Avec un seul des deux, c'est un cul-de-sac.
- `lu: 1` prend les cotes LUPILU (`LU`) à la place des cotes BRIO (`LEN`, `RAY`). Les circuits `lu` doivent être faisables avec les coffrets Chantier et Gare, et un test fixe leur nombre à quatre.
- `H` est le croisement, `h` le second passage dessus : il n'est pas compté comme pièce.
- Rails particuliers posables (`TRAVERSEES` dans `geometry.ts`) : `XT` puis `xt` (double courbe, deux passages), `T` (départ et arrivée à la fois), `YB`/`YC` (branches LILLABO), `dg`/`dr` (demi-courbe). `XT` et `T` demandent souvent un adaptateur `B2` ou `C2` pour que tenons et trous se suivent. L'atelier suit les tenons et les trous (`accorder` dans `shared/atelier.ts`), signale deux bouts pareils (`pareils`) et sait glisser l'adaptateur (`adapter`). Le second passage `xt` n'est jamais enregistré dans `m` : l'atelier le retrouve seul, comme `h`.
- `D*RO` pose un bâtiment contre un rail, `D*RO>` à droite de la voie.
- Le code reconnaît les pièces à leur lettre : `t[0]` `L` ou `M` pour un aiguillage (plus `O1` et `P1`), `t[1] === '1'` pour la petite courbe. Choisir le code d'une nouvelle pièce en conséquence.
- Ajouter un circuit : une ligne dans `SUITE` et trois missions (une par tranche d'âge) dans `MISSIONS_SUITE` (`shared/circuits.ts`), chacune avec un titre et trois étapes courtes, puis `npm test`. Sa page publique est créée au build. La boucle doit se refermer à 20 mm près ; `build` répartit l'écart sur les joints.

## À savoir

- « Inventer » (`src/Invention.tsx`) cherche de nouveaux circuits avec `shared/generateur.ts`, dans un worker, et les range dans `persos` avec `inv: true`.
- Une nouvelle sorte de pièce (`NAMES`) doit être rangée dans une famille de `site/familles.ts` : `test/site.test.ts` échoue sinon. Pas de page par produit : Google sanctionne les pages en série presque vides.
- L'application ne lit pas `catalogue/`, mais le guide public (`site/`) s'en sert ; les cotes utilisées sont dans `shared/data.ts`. `python3 catalogue/verifier-circuits.py` contrôle le catalogue. ESLint et Prettier ignorent ce dossier.
- Les mentions légales (`/mentions-legales/`, `site/mentions.ts`) disent que rien n'est envoyé au serveur et qu'il n'y a ni cookie ni mesure d'audience : les mettre à jour si cela change. L'hébergeur et le contact sont des arguments du `Dockerfile`, que le déploiement automatique construit sans `compose.yaml`. L'identité de l'éditeur ne va jamais dans le dépôt, qui est public.
- `nginx.conf` envoie une politique de sécurité (CSP) stricte : aucun script écrit dans une page, rien qui vienne d'un autre site. Elle ne s'applique ni avec `npm run dev` ni avec `npm run preview` : essayer toute nouvelle ressource avec l'image Docker.
- `geometry.ts` calcule tous les circuits au lancement, et un lien reçu peut compter 300 rails : dans `geometry.ts` et `controle.ts`, éviter `Math.hypot` et les calculs répétés dans les boucles.
- Certaines cotes et le contenu du coffret WOOD N PLAY sont estimés sur photo : garder cette mention (`estime`, commentaires, README).
- Le serveur MCP (connexion avec Claude) est en pause sur la branche `feat/serveur-mcp`.
