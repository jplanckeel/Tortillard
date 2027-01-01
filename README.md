# Tortillard

Tortillard propose des circuits de train en bois faisables avec les rails que tu as déjà (BRIO, LILLABO, LUPILU, WOOD N PLAY). L'application marche sur téléphone, tablette et ordinateur.

## Démarrer

Il faut Node.js 22.18 ou plus récent.

```sh
npm install
npm run dev
```

| Commande        | Effet                                                                               |
| --------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`   | lance l'application en local                                                        |
| `npm test`      | lance tous les tests : circuits, scène, écrans, pages, bacs et liens déjà existants |
| `npm run types` | vérifie les types TypeScript                                                        |
| `npm run lint`  | contrôle le code                                                                    |
| `npm run build` | prépare la version de production dans `dist/`                                       |

## Docker

```sh
docker compose up -d --build
```

L'application répond sur `http://127.0.0.1:8080`. Elle n'écoute que sur le serveur lui-même, à placer derrière un reverse proxy qui gère le HTTPS.

## Installer sur un téléphone ou une tablette

L'application s'installe depuis son lien, sans magasin d'applications, puis s'ouvre en plein écran, même sans connexion. Le bouton « Installer sur cet appareil » est sur l'écran d'accueil et dans « Mon bac ».

- Android : le bouton ouvre la fenêtre d'installation du navigateur, ou explique où la trouver.
- iPhone et iPad : Apple n'autorise pas l'installation par un bouton, il affiche donc les étapes à suivre dans Safari. L'application installée ne reprend pas le bac enregistré dans Safari.

Il faut servir le site en HTTPS (ou sur `localhost`), sinon le mode hors connexion et l'installation ne marchent pas. Quand une nouvelle version est en ligne, elle s'affiche à l'ouverture suivante avec du réseau.

## Partager un circuit

Le bouton « Partager » d'un circuit envoie un lien, sans compte ni serveur. Un circuit de l'application s'ouvre avec `/?circuit=identifiant`. Un circuit construit ou inventé tient entier dans l'adresse, après le `#` (nom, couleur et rails), que le navigateur n'envoie jamais au serveur. La personne qui l'ouvre voit les rails qui lui manquent et peut garder le circuit sur son appareil. Le format est décrit dans `src/lien.ts` : le changer casserait les liens déjà envoyés.

## Langues

L'application existe en français et en anglais. Elle suit la langue de l'appareil, et un menu sur l'écran d'ouverture et en bas de « Mon bac » permet d'en changer. Les pages publiques restent en français.

Ajouter une langue : copier `src/langues/en.ts`, traduire la colonne de droite, puis ajouter une ligne dans `LANGUES` (`shared/langue.ts`) et une dans `DICTIONNAIRES` (`src/langue.ts`). `npm test` liste les textes oubliés.

## Référencement

Le build écrit aussi des pages HTML lisibles sans JavaScript : une par circuit dans `/circuits/`, une par famille de pièces dans `/pieces/`, une par marque dans `/marques/`, puis `/trains/`, `/coffrets/` et `/guides/rails-compatibles/`. Elles sont calculées à partir de `shared/` et de `catalogue/`, donc un circuit ou un produit ajouté y apparaît sans rien faire. Une nouvelle sorte de pièce se range dans une famille de `site/familles.ts`, et les trains des marques sont dans `catalogue/trains.json`. `npm run dev` ne les sert pas : lancer `npm run build` puis `npm run preview`.

L'adresse publique est `https://tortillard.app`, réglée dans le `Dockerfile` par `SITE_URL`. Un build lancé sans `SITE_URL`, comme `npm run build`, n'écrit ni `sitemap.xml`, ni adresse canonique, ni image de partage.

## Mentions légales

Le build écrit `/mentions-legales/`, liée en bas de chaque page publique et de « Mon bac ». Ses informations sont des arguments du `Dockerfile`. Pour héberger le site ailleurs, les changer là, ou dans un fichier `.env` à côté de `compose.yaml` si on lance `docker compose`. S'il en manque une, la page affiche « À compléter » et le build le signale, par exemple avec `npm run build` seul.

| Argument            | Contenu                                                             |
| ------------------- | ------------------------------------------------------------------- |
| `HEBERGEUR_NOM`     | société qui héberge le site                                         |
| `HEBERGEUR_ADRESSE` | son adresse                                                         |
| `HEBERGEUR_TEL`     | son téléphone                                                       |
| `CONTACT`           | adresse e-mail publique du site                                     |
| `JOURNAUX_JOURS`    | jours de garde des journaux du reverse proxy, 0 s'il n'en tient pas |

L'adresse de Hostinger vient de ses conditions d'utilisation. Hostinger n'a pas de téléphone pour ses clients : le numéro est celui de sa société d'enregistrement de domaines, sur sa page « Registrar information » (relevé le 31 décembre 2026).

Le conteneur ne tient pas de journal des visites, mais le reverse proxy placé devant peut en tenir un.

La page dit que l'éditeur est un particulier non professionnel qui garde l'anonymat (article 1-1 de la loi n° 2004-575). Ce texte n'est juste que si l'hébergeur connaît son identité et si le site ne rapporte rien : une publicité ou un lien rémunéré oblige à le réécrire. Il est aussi à revoir si l'application envoie un jour des données au serveur.

## Organisation du code

| Fichier                | Contenu                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `shared/types.ts`      | types communs : rails, circuits, coffrets, trains               |
| `shared/data.ts`       | rails, circuits, missions, coffrets et modèles de trains        |
| `shared/circuits.ts`   | 50 circuits et leurs missions, écrits avec `shared/voie.ts`     |
| `shared/extensions.ts` | extensions BRIO, LILLABO et LUPILU, pièces particulières        |
| `shared/geometry.ts`   | pose des rails, fermeture des boucles, place à prévoir          |
| `shared/atelier.ts`    | circuit construit rail par rail, raccords et recherche de fin   |
| `shared/generateur.ts` | circuits inventés avec les rails du bac                         |
| `shared/controle.ts`   | rails qui se chevauchent, piles et croisements mal placés       |
| `src/Atelier.tsx`      | écran pour construire son propre circuit                        |
| `src/batiments.ts`     | dessins en relief des bâtiments et accessoires                  |
| `src/Invention.tsx`    | écran pour inventer un circuit, recherche dans un worker        |
| `src/scene.ts`         | scène en relief et train, dessinés sur un canvas                |
| `src/decor.ts`         | place des décors dans les vides du circuit                      |
| `src/vie.ts`           | canards, véhicules, maisons, bonshommes, neige et feuilles      |
| `src/saisons.ts`       | saison du jour, couleurs, coups de vent                         |
| `src/App.tsx`          | état de l'application et actions                                |
| `src/View.tsx`         | écrans principaux                                               |
| `src/Passage.tsx`      | train tiré au sort qui traverse le logo, vu de dessus           |
| `src/Occasion.tsx`     | ajout de pièces achetées d'occasion                             |
| `src/modeles.ts`       | modèles de trains, dessinés d'après les vrais jouets            |
| `shared/vehicules.ts`  | liste des voitures, camions et engins de la vitrine             |
| `src/vehicules.ts`     | leurs dessins et ceux des wagons, estimés sur photo             |
| `src/volumes.ts`       | briques communes à tous ces dessins                             |
| `src/ordre.ts`         | ordre de peinture : ce qui passe devant ou derrière             |
| `src/trafic.ts`        | circulation de plusieurs trains sans collision                  |
| `src/Telecommande.tsx` | télécommande des trains, sur l'écran de jeu                     |
| `src/cabine.ts`        | vue du conducteur, en perspective (écran dans `src/Cabine.tsx`) |
| `src/sons.ts`          | klaxons et petites musiques, joués par le navigateur            |
| `src/Trains.tsx`       | collection de trains                                            |
| `src/Galerie.tsx`      | tous les circuits, filtrés selon le bac                         |
| `src/Impression.tsx`   | choix des circuits et du format à imprimer                      |
| `src/Fiches.tsx`       | livret, affiche et cartes, lisibles sans savoir lire            |
| `src/pas.ts`           | étapes de 2 ou 3 rails, une couleur par forme de rail           |
| `src/memoire.ts`       | enregistrement du bac et des trains dans le navigateur          |
| `src/lien.ts`          | liens de partage : écriture et lecture                          |
| `src/Partage.tsx`      | fenêtres du lien à copier et du lien illisible                  |
| `src/album.ts`         | photos et dates des circuits montés, dans IndexedDB             |
| `src/Album.tsx`        | l'album et le diplôme à imprimer                                |
| `src/retour.ts`        | bouton Retour du téléphone et du navigateur                     |
| `src/installation.ts`  | installation sur l'appareil                                     |
| `src/sw.ts`            | fonctionnement hors connexion                                   |
| `site/`                | pages publiques, images de partage, plan du site                |
| `catalogue/`           | catalogue des rails et coffrets, avec les sources               |

Pour ajouter un circuit, il suffit d'une ligne dans `SUITE` et de trois missions dans `MISSIONS_SUITE` (`shared/circuits.ts`). `npm test` dit s'il se referme, si des rails se chevauchent et si les ponts et les croisements tombent juste.

Les accessoires (`ACC` : tunnel, grue, gare à poser, signal, étable, caserne, piles) ne changent pas le tracé : un circuit reste possible sans eux.

## État actuel

Ce qui marche : les 60 circuits et leur galerie, avec la place à prévoir, « Mon bac », les pièces d'occasion, la collection de trains, le montage pas à pas, jusqu'à trois trains qui roulent ensemble, la télécommande de chaque train (avant, arrière, arrêt, phares, klaxon, musique), la vue du conducteur à bord du train, les missions en trois étapes, lues à voix haute, et l'impression.

« Mes trains » propose une vitrine de 26 véhicules (voitures, secours, course, camions, chantier) et cinq trains : on coche les siens et on les ajoute d'un coup. Ils roulent sur les rails comme les trains ; ceux qui ont un aimant tirent des wagons. La station essence, cochée au même endroit, apparaît au bord de la route de chaque circuit. Leurs cotes sont estimées sur photo.

À la première visite, l'application demande quels coffrets on a. Le bac et la collection de trains sont vides avant cette réponse, et les trains vendus avec les coffrets choisis sont ajoutés.

« Inventer » crée des circuits avec les rails du bac, selon l'âge, la place au sol et les souhaits (pont, aiguillage, gare, croisement, double courbe, raccourci en T, deux voies côte à côte). Chaque circuit proposé se referme, ne se chevauche pas et n'utilise que des rails du bac. Il faut au moins 8 courbes. Les circuits sont vérifiés par calcul, pas montés en vrai, et n'ont pas d'accessoires. Des rails particuliers, seuls servent ceux que l'atelier sait poser, avec leurs adaptateurs.

Les décors vivent et suivent la saison du jour (dates de l'hémisphère nord) : fleurs, pétales et canetons au printemps, papillons et marchand de glaces en été, feuilles et tracteur en automne, neige, mare gelée et chasse-neige en hiver. Le bouton à côté de l'état du bac montre les autres saisons, sans rien enregistrer. Ces décors n'entrent pas dans les pièces à avoir : ils disparaissent sur le plan et pendant le montage. Si l'appareil demande moins de mouvements, rien ne bouge.

L'atelier (« Construire ») sert à créer son propre circuit avec les rails du bac : on touche ou on glisse un rail, il se raccroche au bout de la voie. Il signale les rails qui se chevauchent, dit s'il manque des pièces et peut fermer la boucle ou relier une voie avec les rails qui restent. Les circuits enregistrés rejoignent les autres : relief, montage, trains, missions et impression.

L'onglet « Bâtiments » pose dépôt, station de chargement, grue, pont-levis, gare, tunnel, bateau, etc. On en touche un : il va là où il tient, ou contre le rail choisi. On le glisse aussi à l'endroit voulu. Chaque rail en porte un au plus, et le bâtiment suit son rail. Un dépôt se met au bout d'une voie de garage quand il y en a une. Les ponts suspendus, en arc, courbes et catastrophe se posent sur une voie en hauteur. Un bâtiment qui n'est pas dans le bac est « En option » : le circuit se monte sans lui.

Limites de l'atelier : une seule boucle principale, des voies d'aiguillage au sol faites de droits et de courbes, un train qui n'entre pas dans le dépôt. De `shared/extensions.ts`, il pose les droits de 24 et 7,2 cm, la demi-courbe, la double courbe, l'aiguillage en T, les branches en Y LILLABO, les adaptateurs, les bâtiments et les ponts. Quand deux tenons ou deux trous se touchent, il le signale et peut glisser l'adaptateur à la place d'un droit ; il ne le vérifie pas pour les croisements ni les rampes, dont les bouts varient selon les modèles. Les cotes BRIO ou LUPILU sont choisies pour tout le circuit, selon ce qui referme le mieux.

« Album » garde les circuits montés : une photo, la date et les prénoms, avec un diplôme de chef de gare à imprimer. On ajoute un circuit depuis l'album ou avec le bouton « Photo » quand le train roule. Sans photo, le plan du circuit la remplace. Les photos sont réduites à 1 600 px et perdent leur position GPS.

Le bac, la collection, les circuits construits et l'album sont enregistrés dans le navigateur de l'appareil. Ils ne passent pas d'un appareil à l'autre, et vider les données du navigateur les efface.

La connexion avec Claude est en pause. Le serveur MCP est conservé sur la branche `feat/serveur-mcp`.

L'application ne lit pas encore `catalogue/`, ses cotes sont dans `shared/data.ts`.

Le détail des rails du coffret WOOD N PLAY 100 pièces n'est pas publié : les 25 rails indiqués sont estimés sur photo.

La longueur du pont levant BRIO (665 mm, rampes comprises) et du viaduc (360 mm) vient de fiches de revendeurs, les genres d'aiguillages du coffret Rails deluxe sont supposés.

Les longueurs du quai de la gare LUPILU (215 mm), des rails en plastique du coffret Chantier (107 mm) et de son passage à niveau (150 mm) sont estimées sur photo.

Les pièces de `shared/extensions.ts` peuvent s'ajouter au bac, et l'atelier pose les bâtiments et les ponts. Les rails particuliers qu'il ne pose pas ne servent encore dans aucun circuit. Les bâtiments ont la taille des fiches Lidl et BRIO quand elle est publiée ; les autres tailles, les couleurs et les détails sont estimés. Le contenu des extensions LUPILU est lu sur les photos de Lidl. Quand une marque ne donne pas la longueur ou le détail des rails, l'application le dit.
