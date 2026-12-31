# Tortillard

Tortillard propose des circuits de train en bois faisables avec les rails que tu as déjà (BRIO, LILLABO, LUPILU). L'application marche sur téléphone, tablette et ordinateur.

## Démarrer

Il faut Node.js 22.12 ou plus récent.

```sh
npm install
npm run dev
```

| Commande        | Effet                                                            |
| --------------- | ---------------------------------------------------------------- |
| `npm run dev`   | lance l'application en local                                     |
| `npm test`      | vérifie que chaque circuit se referme et que ses pièces existent |
| `npm run lint`  | contrôle le code                                                 |
| `npm run build` | prépare la version de production dans `dist/`                    |

## Docker

```sh
docker compose up -d --build
```

L'application répond sur `http://127.0.0.1:8080`. Elle n'écoute que sur le serveur lui-même, à placer derrière un reverse proxy qui gère le HTTPS.

## Organisation du code

| Fichier           | Contenu                                                |
| ----------------- | ------------------------------------------------------ |
| `src/data.js`     | rails, circuits, missions et coffrets                  |
| `src/geometry.js` | pose des rails, fermeture des boucles, plans et icônes |
| `src/scene.js`    | scène en relief et train, dessinés sur un canvas       |
| `src/App.jsx`     | état de l'application et actions                       |
| `src/View.jsx`    | écrans                                                 |
| `catalogue/`      | catalogue des rails et coffrets, avec les sources      |

Pour ajouter un circuit, il suffit d'une entrée dans `CIRCUITS` et de trois missions dans `MISSIONS`. `npm test` dit s'il se referme.

## État actuel

Ce qui marche : les 9 circuits, « Mon bac », le montage pas à pas, le train animé et les missions.

Ce qui est encore simulé :

- la photo du bac affiche toujours le même exemple ;
- la conversation avec Claude rejoue des réponses préparées ;
- « Au hasard » pioche dans les 9 circuits au lieu d'en inventer.

Le contenu du bac n'est pas encore enregistré : il revient au départ à chaque ouverture. L'application ne lit pas encore `catalogue/`, ses cotes sont dans `src/data.js`.

Les longueurs du quai de la gare LUPILU (215 mm), des rails en plastique du coffret Chantier (107 mm) et de son passage à niveau (150 mm) sont estimées sur photo.
