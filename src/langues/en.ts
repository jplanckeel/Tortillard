// Anglais. À gauche le texte français du code, à droite sa traduction. {0}, {1}… sont les valeurs à placer.
// test/langues.test.ts échoue s'il manque un texte ou s'il en reste un qui ne sert plus.
import type { Dictionnaire } from '../../shared/langue.ts';

export default {
  // Écrans
  'Cet appareil n’a pas pu garder ce souvenir. Libère un peu de place, ou quitte la navigation privée, puis réessaie.':
    'This device couldn’t keep this memory. Free up some space, or leave private browsing, then try again.',
  'Plan : {0}': 'Plan: {0}',
  'Diplôme de chef de gare{0}, pour {1}': 'Stationmaster diploma{0}, for {1}',
  ' de {0}': ' awarded to {0}',
  Diplôme: 'Diploma',
  'de chef de gare': 'of Stationmaster',
  'décerné à': 'awarded to',
  'pour avoir monté': 'for building',
  'un circuit de {0} rails, le {1}.': 'a track of {0} rails, on {1}.',
  'Signature du chef de gare': 'Signed by the stationmaster',
  'Imprimer le diplôme': 'Print the diploma',
  '{0}, le {1}': '{0}, {1}',
  '{0}, {1} rails{2}': '{0}, {1} rails{2}',
  ', avec {0}': ', with {0}',
  Modifier: 'Edit',
  'Télécharger la photo': 'Download the photo',
  'Revoir ce circuit': 'See this track again',
  'Son diplôme': 'Its diploma',
  'Un circuit monté': 'A finished track',
  'Modifier ce souvenir': 'Edit this memory',
  'Garder dans l’album': 'Keep in the album',
  Enregistrer: 'Save',
  'Photo choisie': 'Chosen photo',
  'Reprendre la photo': 'Retake the photo',
  'Prendre la photo': 'Take the photo',
  'Choisir une photo': 'Choose a photo',
  'Sans photo': 'No photo',
  'La photo reste sur cet appareil. Sans photo, le plan du circuit prend sa place.':
    'The photo stays on this device. Without a photo, the track plan takes its place.',
  'Qui l’a monté ?': 'Who built it?',
  'Léa et Tom': 'Lily and Tom',
  'Quel circuit ?': 'Which track?',
  'Quel jour ?': 'Which day?',
  'Oui, supprimer pour toujours': 'Yes, delete for good',
  'Supprimer ce souvenir': 'Delete this memory',
  'Mon album': 'My album',
  '{0} {1}. Touche une photo pour imprimer son diplôme.': '{0} {1}. Tap a photo to print its diploma.',
  'circuits montés': 'tracks built',
  'circuit monté': 'track built',
  'Un circuit est monté sur le tapis ? Prends-le en photo et imprime le diplôme de chef de gare.':
    'Have you built a track on the rug? Take a photo of it and print the stationmaster diploma.',
  'Cet appareil ne laisse pas l’application ouvrir l’album. C’est souvent le cas en navigation privée.':
    'This device won’t let the app open the album. This often happens in private browsing.',
  'Ajouter un circuit monté': 'Add a finished track',
  'Les photos restent sur cet appareil. Effacer les données du navigateur les supprime : télécharge celles que tu veux garder.':
    'The photos stay on this device. Clearing your browser data deletes them: download the ones you want to keep.',
  'Pose le tunnel par-dessus ce rail': 'Place the tunnel over this rail',
  'Pose la grue au-dessus de la voie': 'Place the crane above the track',
  'Pose la gare au bord de la voie': 'Place the station beside the track',
  'Pose le signal au bord de la voie': 'Place the signal beside the track',
  'Pose l’étable au bord de la voie': 'Place the barn beside the track',
  'Pose la caserne au bord de la voie': 'Place the fire station beside the track',
  'Le dépôt se place au bout ou au bord de la voie': 'The depot goes at the end of the track or beside it',
  'La rotonde se place au bout ou au bord de la voie':
    'The roundhouse goes at the end of the track or beside it',
  'La plaque se place au bout ou au bord de la voie':
    'The turntable goes at the end of the track or beside it',
  'Pose le garage par-dessus ce rail': 'Place the garage over this rail',
  'Pose le pont-levis par-dessus ce rail': 'Place the drawbridge over this rail',
  'Pose le pont suspendu sur le rail en hauteur': 'Place the suspension bridge on the raised rail',
  'Pose l’arc sur le rail en hauteur': 'Place the arch on the raised rail',
  'Pose les barrières sur la courbe en hauteur': 'Place the barriers on the raised curve',
  'Pose les poteaux sur le rail en hauteur': 'Place the posts on the raised rail',
  'La voie s’arrête ici': 'The track ends here',
  'Le train passe sur les arches': 'The train goes over the arches',
  'Deux voies vont se frôler et se croiser ici': 'Two tracks will brush past and cross here',
  'Une voie part tout droit sur le côté': 'A track goes straight off to the side',
  'Un petit rail avec un tenon à chaque bout': 'A small rail with a peg at each end',
  'Un petit rail avec un trou à chaque bout': 'A small rail with a hole at each end',
  'Le pont et ses deux rampes, déjà assemblés': 'The bridge and its two ramps, already assembled',
  'Regarde ce circuit de train en bois : {0}, {1} rails. Tu as les pièces ?':
    'Look at this wooden train track: {0}, {1} rails. Do you have the pieces?',
  '{0} de nos {1} circuits {2}, et on peut en inventer d’autres.':
    'You can build {0} of our {1} tracks{2}, and we can invent more.',
  'sont faisables': '',
  'est faisable': '',
  'On va inventer des circuits rien que pour toi.': 'We’ll invent tracks just for you.',
  'Ajoute un coffret avec des courbes pour fermer une boucle.': 'Add a set with curves to close a loop.',
  'Retirer : {0}': 'Remove: {0}',
  'Ajouter : {0}': 'Add: {0}',
  Locomotive: 'Engine',
  'Mission réussie ! {0}': 'Mission accomplished! {0}',
  'Bravo ! Tu veux jouer une autre histoire ?': 'Well done! Want to play another story?',
  'Quels coffrets as-tu ?': 'Which sets do you have?',
  'Il manque {0} pièces': '{0} pieces missing',
  'Il manque {0}': 'Missing: {0}',
  'Tu as tous les rails': 'You have all the rails',
  'Tu as toutes les pièces': 'You have all the pieces',
  'Circuit de train en bois : {0}': 'Wooden train track: {0}',
  '{0} rails, {1} × {2} cm, {3}': '{0} rails, {1} × {2} cm, {3}',
  'Circuit {0} sur {1}': 'Track {0} of {1}',
  Reçu: 'Received',
  'Inventé pour toi': 'Invented for you',
  'Fait maison': 'Home-made',
  '{0} rails': '{0} rails',
  'Il manque des pièces': 'Some pieces are missing',
  'Prêt à monter': 'Ready to build',
  '{0}, ou des cubes': '{0}, or some blocks',
  'En option': 'Optional',
  '{0} sur {1}': '{0} of {1}',
  'Essayer le montage': 'Try building it',
  'On construit': 'Let’s build',
  'À poser au bord de la voie': 'Place it beside the track',
  'Le train va grimper ou descendre': 'The train will climb or go down',
  'On tourne à gauche': 'Turn left',
  'On tourne à droite': 'Turn right',
  'Deux voies vont se croiser ici': 'Two tracks will cross here',
  'La voie se sépare en deux': 'The track splits in two',
  'Les deux voies se rejoignent': 'The two tracks join up',
  'Le bâtiment vers l’intérieur du circuit': 'The building goes towards the inside of the track',
  'Tout droit': 'Straight ahead',
  "C'est posé": 'It’s in place',
  'Le train démarre !': 'Off goes the train!',
  '{0} circuits possibles sur {1}': '{0} tracks possible out of {1}',
  '{0} circuit possible sur {1}': '{0} track possible out of {1}',
  'Ce circuit est court : {0}.': 'This track is short: {0}.',
  '{0} trains y roulent': '{0} trains can run on it',
  'un seul train y roule': 'only one train can run on it',
  'La photo ne tient pas dans la mémoire de cet appareil. Retire-la ou supprimes-en une autre.':
    'The photo doesn’t fit in this device’s storage. Remove it, or delete another one.',
  'Cet appareil n’a plus de place pour garder ce circuit.':
    'This device has no room left to keep this track.',
  'Circuit de {0} × {1} cm. Prévois {2} m pour jouer autour.':
    'The track measures {0} × {1} cm. Allow {2} m to play around it.',
  Circuits: 'Tracks',
  'Mon bac': 'My box',
  Trains: 'Trains',
  Album: 'Album',
  'Étape {0} : {1} {2}. {3}': 'Step {0}: {1} {2}. {3}',
  Jaune: 'Yellow',
  Rose: 'Pink',
  Bleu: 'Blue',
  Ciel: 'Sky',
  Vert: 'Green',
  Mauve: 'Mauve',
  Corail: 'Coral',
  '{0}, près du rail {1}': '{0}, next to rail {1}',
  ', voie ': ', track ',
  'Mon circuit vu de dessus': 'My track from above',
  '{0}, rail {1}': '{0}, rail {1}',
  'Mon circuit': 'My track',
  'Ton circuit est prêt !': 'Your track is ready!',
  'Comment s’appelle-t-il ?': 'What’s it called?',
  'Sa couleur': 'Its colour',
  'Supprimer ce circuit': 'Delete this track',
  'La boucle est fermée. Touche un rail pour en glisser un autre juste après.':
    'The loop is closed. Tap a rail to slip another one in right after it.',
  'Pose d’abord un rail. Le bâtiment viendra contre lui.':
    'Place a rail first. The building will go next to it.',
  '{0} : il se pose sur {1} en hauteur, entre deux rampes.':
    '{0}: it goes on {1} up high, between two ramps.',
  'une courbe': 'a curve',
  'un droit': 'a straight',
  '{0} : pas assez de place ici. Essaie un autre rail droit, au sol.':
    '{0}: not enough room here. Try another straight rail, on the floor.',
  '{0} : pas assez de place. Ajoute un grand droit ou agrandis la boucle.':
    '{0}: not enough room. Add a long straight or make the loop bigger.',
  '{0} : pas de place ici. Touche un autre rail.': '{0}: no room here. Tap another rail.',
  'Je n’y arrive pas avec les rails qui restent. Retire un rail ou rapproche-toi du départ.':
    'I can’t do it with the rails that are left. Remove a rail or move closer to the start.',
  'Je n’arrive pas à relier cette voie à un autre aiguillage avec les rails qui restent.':
    'I can’t join this track to another switch with the rails that are left.',
  'Il n’y a pas de place pour l’{0}. Ajoute un mini droit, puis réessaie.':
    'There’s no room for this piece: {0}. Add a mini straight, then try again.',
  'Il te manque un {0}. Choisis « Tous les rails » pour essayer quand même.':
    'You’re missing one piece: {0}. Choose “All rails” to try anyway.',
  'Touche un rail pour commencer': 'Tap a rail to begin',
  'Un rail rouge n’est pas à la bonne hauteur': 'A red rail is at the wrong height',
  'L’adaptateur rouge ne s’emboîte pas ici : change-le ou retire-le':
    'The red adapter doesn’t fit here: swap it or remove it',
  'Deux {0} se touchent : il faut un {1}': 'Two {0} are touching: you need this piece: {1}',
  tenons: 'pegs',
  trous: 'holes',
  'Les rails rouges se touchent : change ou retire l’un d’eux':
    'The red rails are touching: swap or remove one of them',
  'Le bâtiment rouge gêne : touche-le, puis touche un autre rail':
    'The red building is in the way: tap it, then tap another rail',
  'Boucle fermée ! Il te manque {0}': 'Loop closed! You’re missing {0}',
  'La boucle est fermée !': 'The loop is closed!',
  'En hauteur : ajoute une rampe pour redescendre': 'Up high: add a ramp to come back down',
  'Croisé ! Continue de l’autre côté de la double courbe':
    'Crossed! Carry on from the other side of the double curve',
  'Presque ! Tourne encore pour arriver dans le bon sens':
    'Nearly! Keep turning to arrive facing the right way',
  'Le départ est à {0} cm': 'The start is {0} cm away',
  'Construire mon circuit': 'Build my own track',
  'Quitter l’atelier': 'Leave the workshop',
  '{0} {1}, {2} × {3} cm': '{0} {1}, {2} × {3} cm',
  rails: 'rails',
  rail: 'rail',
  Annuler: 'Undo',
  'Tout retirer': 'Remove everything',
  'Tapis vide. La flèche en haut fait revenir tes rails.':
    'Empty rug. The arrow at the top brings your rails back.',
  'Que veux-tu poser ?': 'What do you want to place?',
  Rails: 'Rails',
  Bâtiments: 'Buildings',
  'Tous les rails': 'All rails',
  'Changer de côté': 'Switch sides',
  'Autre côté': 'Other side',
  Retirer: 'Remove',
  OK: 'OK',
  Retourner: 'Flip',
  'Touche un bâtiment : il se pose là où il tient.': 'Tap a building: it goes wherever it fits.',
  'Sens des courbes et des aiguillages': 'Direction of curves and switches',
  'À gauche': 'Left',
  'À droite': 'Right',
  'Déjà posé': 'Already placed',
  '{0} en trop': '{0} too many',
  'Plus de rail': 'No rails left',
  'Ton bac est vide. Touche « Tous les rails » pour essayer quand même.':
    'Your box is empty. Tap “All rails” to try anyway.',
  'Mettre l’adaptateur pour moi': 'Place the adapter for me',
  'Je cherche…': 'Searching…',
  'Relier la voie': 'Join the track',
  'Fermer la boucle pour moi': 'Close the loop for me',
  'Relier cette voie pour moi': 'Join this track for me',
  'Enregistrer mon circuit': 'Save my track',
  'Mon circuit {0}': 'My track {0}',
  'Cet appareil refuse d’enregistrer : sa mémoire est pleine ou bloquée.':
    'This device refuses to save: its storage is full or blocked.',
  'Vue du conducteur': 'Driver’s view',
  Descendre: 'Get off',
  Vitesse: 'Speed',
  'Coffrets et extensions': 'Sets and expansions',
  'C’est tout': 'That’s all',
  'Voir mes circuits': 'See my tracks',
  'Je regarde d’abord': 'I’ll look around first',
  '{0} rails dans ton bac. {1}': '{0} rails in your box. {1}',
  'On te proposera des circuits à monter avec tes rails. Tu pourras changer plus tard dans « Mon bac ».':
    'We’ll suggest tracks you can build with your rails. You can change this later in “My box”.',
  'Nom ou référence': 'Name or reference',
  '33344, échangeur, pont…': '33344, tunnel, bridge…',
  Marque: 'Brand',
  Toutes: 'All',
  Genre: 'Type',
  Tout: 'All',
  'Pièces à l’unité': 'Single pieces',
  'J’ai aussi des extensions ou des rails à l’unité': 'I also have expansions or single rails',
  'Rien à ce nom. Essaie la référence écrite sur la boîte, ou une autre marque.':
    'Nothing by that name. Try the reference printed on the box, or another brand.',
  'Mes coffrets et extensions': 'My sets and expansions',
  'Ajouter un coffret ou une extension': 'Add a set or an expansion',
  Fermer: 'Close',
  'Moins : {0}': 'Fewer: {0}',
  'Plus : {0}': 'More: {0}',
  'Pour les parents': 'For parents',
  'Circuit de {0} × {1} cm, {2} cm avec les joueurs autour.':
    'The track measures {0} × {1} cm, or {2} cm with players around it.',
  'À lire à voix haute : « {0}{1} {2} »': 'Read aloud: “{0}{1} {2}”',
  'Chaque couleur est une forme de rail. Cherchez la même forme en bois, puis posez-la là où le plan a cette couleur. {0}':
    'Each colour is a rail shape. Find the same shape in wood, then place it where the plan shows that colour. {0}',
  '{0}, {1} rails. {2} Page 2, sortez ensemble les pièces dessinées. Ensuite, à chaque image, l’enfant pose les rails en couleur ; ceux déjà posés sont pâles.':
    '{0}, {1} rails. {2} On page 2, get out the pieces shown together. Then, for each picture, your child places the coloured rails; the ones already in place are pale.',
  'Une case, une pièce. L’enfant cherche la même et colle une gommette ou fait une croix quand il l’a trouvée.':
    'One box, one piece. Your child looks for the matching one and adds a sticker or a cross when they find it.',
  'Tous les circuits': 'All tracks',
  Afficher: 'Show',
  'Tous ({0})': 'All ({0})',
  'Les miens': 'Mine',
  'Très grands': 'Very large',
  'Avec mon bac': 'With my box',
  'Il manque 1 à 3 rails': '1 to 3 rails missing',
  '{0} rails, {1}, {2} × {3} cm': '{0} rails, {1}, {2} × {3} cm',
  'Il manque {0} {1}': '{0} {1} missing',
  'Rails au complet': 'All rails ready',
  'Aucun circuit ici pour l’instant. Ajoute des rails dans « Mon bac ».':
    'No tracks here yet. Add some rails in “My box”.',
  'À suivre avec un enfant qui ne sait pas lire : les pièces à trouver, puis deux ou trois rails par image.':
    'To follow with a child who can’t read yet: the pieces to find, then two or three rails per picture.',
  'Le plan en couleurs et les pièces, en grand, sur une seule page.':
    'The colour plan and the pieces, nice and big, on a single page.',
  'Quatre cartes à découper : le plan en couleurs, les pièces et une mission.':
    'Four cards to cut out: the colour plan, the pieces and a mission.',
  ', au rail {0}': ', at rail {0}',
  'à gauche': 'left',
  'à droite': 'right',
  ', branche {0}': ', branching {0}',
  ', on monte': ', going up',
  ', on descend': ', going down',
  ', sur le pont': ', on the bridge',
  '{0} à {1}': '{0} to {1}',
  'Imprimer des circuits': 'Print tracks',
  'Imprimer {0} {1}': 'Print {0} {1}',
  pages: 'pages',
  page: 'page',
  'Choisis un circuit': 'Choose a track',
  Format: 'Format',
  'Livret pas à pas': 'Step-by-step booklet',
  'Affiche, 1 page': 'Poster, 1 page',
  'Petites cartes, 4 par page': 'Small cards, 4 per page',
  'Mission pour': 'Mission for ages',
  Aucun: 'None',
  Tous: 'All',
  '{0} × {1} cm, {2}': '{0} × {1} cm, {2}',
  'pièces au complet': 'all pieces ready',
  'il manque des pièces': 'some pieces missing',
  'Installer sur cet appareil': 'Install on this device',
  'Dans Safari, touche Partager': 'In Safari, tap Share',
  '. S’il n’est pas visible, touche d’abord le bouton « ··· ».':
    '. If you can’t see it, tap the “···” button first.',
  'Fais défiler et choisis « Sur l’écran d’accueil ».': 'Scroll down and choose “Add to Home Screen”.',
  'Touche « Ajouter ». L’icône Tortillard arrive avec tes autres applis.':
    'Tap “Add”. The Tortillard icon appears with your other apps.',
  'Ouvre le menu du navigateur, souvent « ⋮ » ou « ≡ ».': 'Open the browser menu, often “⋮” or “≡”.',
  'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».':
    'Choose “Install app” or “Add to Home screen”.',
  'Confirme. L’icône Tortillard arrive avec tes autres applis.':
    'Confirm. The Tortillard icon appears with your other apps.',
  'Installer Tortillard': 'Install Tortillard',
  'J’ai compris': 'Got it',
  'Tortillard s’ouvrira en plein écran, même sans connexion. Rien à télécharger dans un magasin d’applis.':
    'Tortillard will open full screen, even offline. Nothing to download from an app store.',
  'Installe-la avant de remplir ton bac : l’appli installée ne reprend pas le bac enregistré dans Safari.':
    'Install it before you fill your box: the installed app doesn’t bring over the box saved in Safari.',
  'Peu importe': 'Any size',
  'La recherche n’a pas démarré sur cet appareil. Recharge la page, puis réessaie.':
    'The search didn’t start on this device. Reload the page, then try again.',
  'Inventer un circuit': 'Invent a track',
  'Ajouter mes coffrets': 'Add my sets',
  'Il faut au moins 8 courbes pour fermer une boucle, et ton bac en contient {0}. Ajoute tes coffrets, et on invente des circuits avec tes rails.':
    'You need at least 8 curves to close a loop, and your box has {0}. Add your sets, and we’ll invent tracks with your rails.',
  'D’autres idées': 'More ideas',
  'Inventer avec mes rails': 'Invent with my rails',
  'Pour qui ?': 'Who’s playing?',
  'Place au sol': 'Floor space',
  'Je veux absolument': 'It must have',
  'Je n’ai plus d’autre idée avec ces choix. Change l’âge ou la place.':
    'I have no more ideas with these choices. Change the age or the space.',
  'Aucun circuit ne tient avec ces choix. Essaie avec plus de place, ou retire un souhait.':
    'No track fits these choices. Try with more space, or remove a wish.',
  'Cet appareil n’a plus de place pour enregistrer ce circuit.':
    'This device has no room left to save this track.',
  '{0} rails, {1} × {2} cm': '{0} rails, {1} × {2} cm',
  'Avec {0}': 'With {0}',
  'Pages à lire': 'Pages to read (in French)',
  'Tous les plans à lire': 'All the plans to read',
  'Que construire avec un coffret': 'What to build with one set',
  'Aiguillages, ponts, gares : les pièces': 'Switches, bridges, stations: the pieces',
  'Les trains par marque': 'Trains by brand',
  'Quelles marques vont ensemble': 'Which brands fit together',
  'Mentions légales et vie privée': 'Legal notice and privacy',
  'Âge des joueurs': 'Players’ age',
  Stop: 'Stop',
  Écouter: 'Listen',
  'Mission réussie !': 'Mission accomplished!',
  'C’est fait': 'Done',
  'Pièce d’occasion': 'Second-hand piece',
  'Ajouter {0} {1}': 'Add {0} {1}',
  'Compare ta pièce au dessin, puis vérifie sa taille avec une règle.':
    'Compare your piece with the drawing, then check its size with a ruler.',
  'Quelle pièce ?': 'Which piece?',
  'Combien ?': 'How many?',
  'Où l’as-tu trouvée ? (facultatif)': 'Where did you find it? (optional)',
  'Brocante, voisin…': 'Flea market, neighbour…',
  'Mes pièces d’occasion': 'My second-hand pieces',
  'Supprimer : {0} {1}': 'Delete: {0} {1}',
  'Ajouter une pièce d’occasion': 'Add a second-hand piece',
  'Partager ce circuit': 'Share this track',
  'Lien copié': 'Link copied',
  'Copier le lien': 'Copy the link',
  'Envoie ce lien à une autre famille. Elle verra « {0} » en relief et saura s’il lui manque des rails, sans créer de compte.':
    'Send this link to another family. They’ll see “{0}” in 3D and find out if they’re missing any rails, without creating an account.',
  'Lien du circuit': 'Track link',
  'La copie n’a pas marché. Touche le lien, puis copie-le toi-même.':
    'Copying didn’t work. Tap the link, then copy it yourself.',
  'Ce lien est incomplet': 'This link is incomplete',
  'Voir les autres circuits': 'See the other tracks',
  'Le circuit n’a pas pu être lu : une partie du lien a dû se perdre en route. Demande à la personne de te l’envoyer à nouveau.':
    'The track couldn’t be read: part of the link must have got lost on the way. Ask the person to send it to you again.',
  'Sens de marche': 'Direction',
  Arrière: 'Reverse',
  Arrêt: 'Stop',
  Avant: 'Forward',
  'Deux trains sont nez à nez. Change le sens de l’un des deux.':
    'Two trains are nose to nose. Change the direction of one of them.',
  Phares: 'Headlights',
  'Musique : {0}': 'Music: {0}',
  Musique: 'Music',
  'Klaxon : {0}': 'Horn: {0}',
  'Trains sur le circuit, {0} au maximum': 'Trains on the track, {0} at most',
  'Commander : {0}': 'Control: {0}',
  'Conduire : {0}': 'Drive: {0}',
  'Faire rouler : {0}': 'Run: {0}',
  Suivre: 'Follow',
  rouge: 'red',
  jaune: 'yellow',
  vert: 'green',
  orange: 'orange',
  bleu: 'blue',
  'bleu ciel': 'light blue',
  rose: 'pink',
  gris: 'grey',
  blanc: 'white',
  'Mon train': 'My train',
  'couleur d’origine': 'original colour',
  'Déjà à toi': 'Already yours',
  'Lesquels as-tu ?': 'Which ones do you have?',
  'Ajouter {0}': 'Add {0}',
  'les {0} modèles': 'the {0} models',
  'ce modèle': 'this model',
  'Le mien n’y est pas, je le dessine': 'Mine isn’t here, I’ll draw it',
  'Nouveau train': 'New train',
  'Modifier le train': 'Edit the train',
  'Modifier le véhicule': 'Edit the vehicle',
  'Ajouter à ma collection': 'Add to my collection',
  'Son nom': 'Its name',
  'Le petit rapide': 'The little express',
  Modèle: 'Model',
  'Couleur principale': 'Main colour',
  'Seconde couleur': 'Second colour',
  Wagons: 'Wagons',
  wagons: 'wagons',
  'Quels wagons ?': 'Which wagons?',
  'Les siens': 'Its own',
  'Il roule comment ?': 'How does it run?',
  'Des phares ?': 'Headlights?',
  Oui: 'Yes',
  Non: 'No',
  'Changer la photo': 'Change the photo',
  'Mettre une vraie photo': 'Use a real photo',
  'Revenir au dessin': 'Go back to the drawing',
  'Oui, supprimer': 'Yes, delete',
  'Supprimer ce train': 'Delete this train',
  'Supprimer ce véhicule': 'Delete this vehicle',
  'Mes trains': 'My trains',
  '{0} {1} au dépôt.': '{0} {1} in the depot.',
  modèles: 'models',
  modèle: 'model',
  'Le dépôt est vide.': 'The depot is empty.',
  'Choisis ceux qui roulent ensemble, {0} au maximum.': 'Choose which ones run together, {0} at most.',
  'Ajoute ton premier train ou tes voitures.': 'Add your first train or your cars.',
  'Commander les {0} trains': 'Control the {0} trains',
  'Commander le train': 'Control the train',
  '{0} wagons': '{0} wagons',
  '{0} wagon': '{0} wagon',
  'sans wagon': 'no wagons',
  'Sur les rails': 'On the rails',
  'Faire rouler': 'Run it',
  'Modifier : {0}': 'Edit: {0}',
  'Ajouter un train ou un véhicule': 'Add a train or a vehicle',
  'Mettre les animations en pause': 'Pause animations',
  'Relancer les animations': 'Resume animations',
  'Saison : {0}. Changer de saison': 'Season: {0}. Change season',
  Inventer: 'Invent',
  'Circuit précédent': 'Previous track',
  '{0}, voir tous': '{0}, see all',
  'Circuit suivant': 'Next track',
  'Voir ce circuit': 'See this track',
  Construire: 'Build',
  'Détail du circuit': 'Track details',
  'Retour aux circuits': 'Back to the tracks',
  Relief: '3D',
  Plan: 'Plan',
  'Modifier mon circuit': 'Edit my track',
  'Imprimer ce circuit': 'Print this track',
  Garder: 'Keep',
  Pièces: 'Pieces',
  'Missions à jouer': 'Missions to play',
  'Pièces du circuit': 'Pieces in this track',
  'Jouer la mission': 'Play the mission',
  'Montage guidé': 'Guided build',
  'Quitter le montage': 'Leave the build',
  'Étape précédente': 'Previous step',
  'Faire rouler le train': 'Run the train',
  En: 'All',
  'voiture !': 'aboard!',
  'Monter à bord du train': 'Climb aboard the train',
  'À bord !': 'On board!',
  Photo: 'Photo',
  Terminer: 'Finish',
  Mission: 'Mission',
  Train: 'Train',
  'rails,': 'rails,',
  'Mes rails, tout compris': 'All my rails together',
  'Pas encore utilisé dans nos circuits : {0}.': 'Not used in our tracks yet: {0}.',
  Navigation: 'Navigation',
  Accueil: 'Home',
  'Vide le bac de rails sur le tapis. On te trouve un circuit qui se referme.':
    'Tip your box of rails onto the rug. We’ll find you a track that closes up.',
  'C’est parti': 'Let’s go',
  'Tortillard : circuits de train en bois BRIO, LILLABO, LUPILU':
    'Tortillard: wooden train tracks for BRIO, LILLABO, LUPILU',
  'Circuit reçu': 'Shared track',
  'Locomotive à vapeur': 'Steam engine',
  'Locomotive diesel': 'Diesel engine',
  'Train de voyageurs': 'Passenger train',
  'Train rapide': 'Fast train',
  'Tramway ancien': 'Old-time tram',
  'Camion sur rails': 'Rail truck',
  Marchandises: 'Freight',
  Voyageurs: 'Passengers',
  Benne: 'Tipper',
  Plateau: 'Flat wagon',
  'Cette photo ne peut pas être lue. Essaie avec une image JPEG ou PNG.':
    'This photo can’t be read. Try a JPEG or PNG image.',
  Printemps: 'Spring',
  Été: 'Summer',
  Automne: 'Autumn',
  Hiver: 'Winter',
  'Frère Jacques': 'Frère Jacques',
  'Sur le pont d’Avignon': 'Sur le pont d’Avignon',
  'Vive le vent': 'Jingle Bells',
  'J’ai du bon tabac': 'J’ai du bon tabac',
  'Au clair de la lune': 'Au clair de la lune',
  'Ah ! vous dirai-je, maman': 'Twinkle, Twinkle, Little Star',
  'Tchou tchou !': 'Choo choo!',
  'Ding ding !': 'Ding ding!',
  'Tut tut !': 'Toot toot!',
  'Tou tou !': 'Woo woo!',
  'Pouuut !': 'Hoooonk!',
  'Pouet pouet !': 'Honk honk!',
  Citerne: 'Tanker',
  'Voitures blanches': 'White coaches',
  'Sur cette voie, pose seulement des droits et des courbes.':
    'On this track, place only straights and curves.',
  'Le butoir se pose au bout d’une voie de garage, après un aiguillage.':
    'The buffer goes at the end of a siding, after a switch.',
  'Redescends d’abord avec une rampe.': 'Come back down with a ramp first.',
  'Le viaduc se pose en hauteur, après une rampe.': 'The viaduct goes up high, after a ramp.',
  reçu: 'received',
  inventé: 'invented',
  'fait maison': 'home-made',
  'À pousser': 'Push along',
  'À piles': 'Battery powered',
  Télécommandé: 'Remote controlled',
  '2-3 ans': '2-3 years',
  '4-5 ans': '4-5 years',
  '6 ans et +': '6 and up',
  Accessoire: 'Accessory',
  '{0} d’un bout à l’autre': '{0} end to end',
  '{0} de long': '{0} long',
  'Ponts et tunnels': 'Bridges and tunnels',
  'Gares et bâtiments': 'Stations and buildings',
  'Grues et signaux': 'Cranes and signals',
  Coffrets: 'Sets',
  'Un pont': 'A bridge',
  'Un aiguillage': 'A switch',
  'La gare': 'The station',
  'Un croisement': 'A crossing',
  'Une double courbe': 'A double curve',
  'Un raccourci en T': 'A T-shaped shortcut',
  'Deux voies côte à côte': 'Two tracks side by side',
  'du renard': 'Fox',
  'du hibou': 'Owl',
  'des lapins': 'Rabbit',
  'du hérisson': 'Hedgehog',
  'de la grenouille': 'Frog',
  'du castor': 'Beaver',
  'des canards': 'Duck',
  'du moulin': 'Windmill',
  'des sapins': 'Pine Tree',
  'du grand chêne': 'Great Oak',
  'de la colline': 'Hilltop',
  'du vieux port': 'Old Harbour',
  'des fraisiers': 'Strawberry',
  'du phare': 'Lighthouse',
  'Le Ruban': 'Ribbon',
  'La Double Boucle': 'Double Loop',
  'Le Croisement': 'Crossing',
  'Le Carrefour': 'Crossroads',
  'Le Pont': 'Bridge',
  'La Passerelle': 'Footbridge',
  'Le Saut': 'Jump',
  'Le Détour': 'Detour',
  'La Bifurcation': 'Junction',
  'Le Raccourci': 'Shortcut',
  'La Gare': 'Station',
  'La Halte': 'Halt',
  'Le Tour': 'Tour',
  'La Boucle': 'Loop',
  'La Balade': 'Ramble',
  'Le Virage': 'Bend',
  '{0} {1}': '{1} {0}',
  pont: 'bridge',
  aiguillage: 'switch',
  'double courbe': 'double curve',
  'passage à niveau': 'level crossing',
  Voitures: 'Cars',
  Course: 'Racing',
  Secours: 'Rescue',
  'Camions et bus': 'Trucks and buses',
  Chantier: 'Building site',
  // Pièces, circuits, coffrets et trains
  'Grand droit': 'Long straight',
  'Grands droits': 'Long straights',
  'Droit moyen': 'Medium straight',
  'Droits moyens': 'Medium straights',
  'Droit court': 'Short straight',
  'Droits courts': 'Short straights',
  'Grande courbe': 'Large curve',
  'Grandes courbes': 'Large curves',
  'Petite courbe': 'Small curve',
  'Petites courbes': 'Small curves',
  Rampe: 'Ramp',
  Rampes: 'Ramps',
  Croisement: 'Crossing',
  Croisements: 'Crossings',
  'Rail de chantier': 'Roadworks rail',
  'Rails de chantier': 'Roadworks rails',
  Gare: 'Station',
  Gares: 'Stations',
  'Passage à niveau': 'Level crossing',
  'Passages à niveau': 'Level crossings',
  'Aiguillage départ': 'Splitting switch',
  'Aiguillages départ': 'Splitting switches',
  'Aiguillage arrivée': 'Merging switch',
  'Aiguillages arrivée': 'Merging switches',
  'Petit aiguillage départ': 'Small splitting switch',
  'Petits aiguillages départ': 'Small splitting switches',
  'Petit aiguillage arrivée': 'Small merging switch',
  'Petits aiguillages arrivée': 'Small merging switches',
  'Petit passage à niveau': 'Small level crossing',
  'Petits passages à niveau': 'Small level crossings',
  'Mini droit': 'Mini straight',
  'Mini droits': 'Mini straights',
  'Aiguillage court départ': 'Short splitting switch',
  'Aiguillages courts départ': 'Short splitting switches',
  'Aiguillage court arrivée': 'Short merging switch',
  'Aiguillages courts arrivée': 'Short merging switches',
  Butoir: 'Buffer',
  Butoirs: 'Buffers',
  Viaduc: 'Viaduct',
  Viaducs: 'Viaducts',
  'Pont levant': 'Lifting bridge',
  'Ponts levants': 'Lifting bridges',
  'Pile de pont': 'Bridge pillar',
  'Piles de pont': 'Bridge pillars',
  Tunnel: 'Tunnel',
  Tunnels: 'Tunnels',
  Grue: 'Crane',
  Grues: 'Cranes',
  'Gare à poser': 'Trackside station',
  'Gares à poser': 'Trackside stations',
  Signal: 'Signal',
  Signaux: 'Signals',
  Étable: 'Barn',
  Étables: 'Barns',
  Caserne: 'Fire station',
  Casernes: 'Fire stations',
  'Très grand droit': 'Extra-long straight',
  'Très grands droits': 'Extra-long straights',
  'Droit de 7,2 cm': '7.2 cm straight',
  'Droits de 7,2 cm': '7.2 cm straights',
  'Adaptateur 2 tenons': 'Two-peg adapter',
  'Adaptateurs 2 tenons': 'Two-peg adapters',
  'Adaptateur 2 trous': 'Two-hole adapter',
  'Adaptateurs 2 trous': 'Two-hole adapters',
  'Demi-courbe': 'Half curve',
  'Demi-courbes': 'Half curves',
  'Double courbe tangente': 'Touching double curve',
  'Doubles courbes tangentes': 'Touching double curves',
  'Croisement en biais': 'Angled crossing',
  'Croisements en biais': 'Angled crossings',
  'Aiguillage en T': 'T-switch',
  'Aiguillages en T': 'T-switches',
  'Étoile à 4 directions': '4-way star',
  'Étoiles à 4 directions': '4-way stars',
  'Aiguillage en Y départ': 'Splitting Y-switch',
  'Aiguillages en Y départ': 'Splitting Y-switches',
  'Aiguillage en Y arrivée': 'Merging Y-switch',
  'Aiguillages en Y arrivée': 'Merging Y-switches',
  'Branche en Y départ': 'Splitting Y-branch',
  'Branches en Y départ': 'Splitting Y-branches',
  'Branche en Y arrivée': 'Merging Y-branch',
  'Branches en Y arrivée': 'Merging Y-branches',
  'Aiguillage 3 voies départ': '3-way splitting switch',
  'Aiguillages 3 voies départ': '3-way splitting switches',
  'Aiguillage 3 voies arrivée': '3-way merging switch',
  'Aiguillages 3 voies arrivée': '3-way merging switches',
  'Aiguillage 5 voies': '5-way switch',
  'Aiguillages 5 voies': '5-way switches',
  'Dédoublement centré': 'Centred track splitter',
  'Dédoublements centrés': 'Centred track splitters',
  'Dédoublement décalé': 'Offset track splitter',
  'Dédoublements décalés': 'Offset track splitters',
  'Dédoublement 3 voies': '3-track splitter',
  'Dédoublements 3 voies': '3-track splitters',
  'Double droit': 'Double straight',
  'Doubles droits': 'Double straights',
  'Double droit avec bretelle': 'Double straight with crossover',
  'Doubles droits avec bretelle': 'Double straights with crossover',
  'Double grande courbe': 'Double large curve',
  'Doubles grandes courbes': 'Double large curves',
  'Double petite courbe': 'Double small curve',
  'Doubles petites courbes': 'Double small curves',
  'Rampe à 2 tenons': 'Two-peg ramp',
  'Rampes à 2 tenons': 'Two-peg ramps',
  'Rampe d’accès au sol': 'Floor access ramp',
  'Rampes d’accès au sol': 'Floor access ramps',
  'Rampe en S': 'S-shaped ramp',
  'Rampes en S': 'S-shaped ramps',
  'Courbe plastique': 'Plastic curve',
  'Courbes plastique': 'Plastic curves',
  'Rail de jeu': 'Play rail',
  'Rails de jeu': 'Play rails',
  'Échangeur de gare': 'Station interchange',
  'Échangeurs de gare': 'Station interchanges',
  'Plaque tournante': 'Turntable',
  'Plaques tournantes': 'Turntables',
  'Pont suspendu': 'Suspension bridge',
  'Ponts suspendus': 'Suspension bridges',
  'Pont courbe': 'Curved bridge',
  'Ponts courbes': 'Curved bridges',
  'Pont en arc': 'Arch bridge',
  'Ponts en arc': 'Arch bridges',
  'Pont catastrophe': 'Collapsing bridge',
  'Ponts catastrophe': 'Collapsing bridges',
  'Dépôt de trains': 'Train depot',
  'Dépôts de trains': 'Train depots',
  'Grande rotonde': 'Large roundhouse',
  'Grandes rotondes': 'Large roundhouses',
  'Garage à trains': 'Train garage',
  'Garages à trains': 'Train garages',
  'Poste d’aiguillage': 'Signal box',
  'Postes d’aiguillage': 'Signal boxes',
  'Station de chargement': 'Loading station',
  'Stations de chargement': 'Loading stations',
  'Pont-levis': 'Drawbridge',
  'Ponts-levis': 'Drawbridges',
  Parking: 'Car park',
  Parkings: 'Car parks',
  'Poste de police': 'Police station',
  'Postes de police': 'Police stations',
  Volcan: 'Volcano',
  Volcans: 'Volcanoes',
  'Entrepôt à élévateur': 'Warehouse with lift',
  'Entrepôts à élévateur': 'Warehouses with lift',
  'Station spatiale': 'Space station',
  'Stations spatiales': 'Space stations',
  Fusée: 'Rocket',
  Fusées: 'Rockets',
  Avion: 'Plane',
  Avions: 'Planes',
  'Porte-conteneurs': 'Container ship',
  Ferry: 'Ferry',
  Ferrys: 'Ferries',
  Dinosaure: 'Dinosaur',
  Dinosaures: 'Dinosaurs',
  'Tour Eiffel': 'Eiffel Tower',
  'Tours Eiffel': 'Eiffel Towers',
  Lampadaire: 'Street lamp',
  Lampadaires: 'Street lamps',
  Sapin: 'Fir tree',
  Sapins: 'Fir trees',
  'Le Grand\nChantier': 'The Big\nBuilding Site',
  'dès 4 ans': 'ages 4+',
  'La Gare\ndu quartier': 'The Local\nStation',
  'dès 3 ans': 'ages 3+',
  'Le Long\nExpress': 'The Long\nExpress',
  'La Voie\nde garage': 'The\nSiding',
  'dès 5 ans': 'ages 5+',
  'La Grande\nVille': 'The Big\nCity',
  'Le Grand\nHuit': 'The Figure\nEight',
  'Le Pont de\nla rivière': 'The River\nBridge',
  'La Gare\nde triage': 'The Sorting\nYard',
  'La Fleur\ndes champs': 'The Wild\nFlower',
  'Le Premier\ntour': 'The First\nLap',
  'dès 2 ans': 'ages 2+',
  'Le Petit\nManège': 'The Little\nCarousel',
  'La\nSavonnette': 'The Bar\nof Soap',
  'La Place\ndu marché': 'The Market\nSquare',
  'La\nCacahuète': 'The\nPeanut',
  'L’Étoile\nde mer': 'The\nStarfish',
  'La Ferme\ndu virage': 'The Farm on\nthe Bend',
  'L’Os\ndu chien': 'The Dog’s\nBone',
  'Le Croissant\nde lune': 'Crescent\nMoon',
  'Le Serpent\nà lunettes': 'The Cobra\nSnake',
  'Le Dragon\ndu salon': 'The Living\nRoom Dragon',
  'La Bosse\ndu chameau': 'The Camel’s\nHump',
  'Le Métro\naérien': 'The Sky\nMetro',
  'Le Tramway\ndes toits': 'The Rooftop\nTram',
  'Le Viaduc\nde pierre': 'The Stone\nViaduct',
  'Le Pont\nlevant': 'The Lifting\nBridge',
  'Le Huit\nvolant': 'The Flying\nEight',
  'Le Nœud\npapillon': 'The Bow\nTie',
  'La Poêle\nà crêpes': 'The Pancake\nPan',
  'Le Dépôt des\nlocomotives': 'The Engine\nDepot',
  'Le Port\naux grues': 'The Crane\nHarbour',
  'Pompiers\npressés': 'Firefighters\nin a Hurry',
  'Le Double\nÉvitement': 'The Double\nPassing Loop',
  'La Gare\ncentrale': 'The Central\nStation',
  'dès 6 ans': 'ages 6+',
  'La Vallée\ndu viaduc': 'The Viaduct\nValley',
  'Le Tour\ndu monde': 'Around\nthe World',
  'Le\nSablier': 'The\nHourglass',
  'La\nTresse': 'The\nBraid',
  'Le Grand\nRaccourci': 'The Great\nShortcut',
  'La\nRotonde': 'The\nRoundhouse',
  'L’Île\nau trésor': 'Treasure\nIsland',
  'Les Deux\nQuais': 'The Two\nPlatforms',
  'La\nChenille': 'The\nCaterpillar',
  'Le Pont\nsuspendu': 'The Hanging\nBridge',
  'Le Virage\ndu vertige': 'The Dizzy\nBend',
  'Un Dimanche\nà Paris': 'A Sunday\nin Paris',
  'La Vallée des\ndinosaures': 'Dinosaur\nValley',
  'Le Quai des\nmarchandises': 'The Goods\nYard',
  'L’Escale\ndu ferry': 'The Ferry\nStop',
  'La Base\nspatiale': 'The Space\nBase',
  'L’Aéroport\ndu salon': 'Living Room\nAirport',
  'Le Grand\nDéballage': 'The Whole\nBox',
  'Le\nLabyrinthe': 'The\nMaze',
  'Le Château\nfort': 'The\nCastle',
  'La Croix\ndes géants': 'The Giants’\nCross',
  'Le Long\nFleuve': 'The Long\nRiver',
  'Le Huit\ngéant': 'The Giant\nEight',
  'Montagnes\nrusses': 'Roller\nCoaster',
  'La Ligne\ndes nuages': 'The Cloud\nLine',
  'Le Triage\ngéant': 'The Giant\nYard',
  'La Grande\nTraversée': 'The Great\nCrossing',
  'Chantier, 59 pièces': 'Building Site, 59 pieces',
  'Gare, 23 pièces': 'Station, 23 pieces',
  'avec le train jaune': 'with the yellow train',
  'WOOD N PLAY Ville, 100 pièces': 'WOOD N PLAY City, 100 pieces',
  'estimés sur photo, à corriger plus bas': 'estimated from a photo, correct it below',
  'Circuit en 8 voyageurs': 'Figure 8 passenger set',
  'Évolution débutant': 'Evolution beginner',
  'Évolution intermédiaire': 'Evolution intermediate',
  'Évolution avancé': 'Evolution advanced',
  '50 rails': '50 rails',
  ', répartition des mini droits supposée': ', mix of mini straights assumed',
  'Rails deluxe, 70 pièces': 'Deluxe rails, 70 pieces',
  ', types d’aiguillages et mini droits supposés': ', switch types and mini straights assumed',
  'Extension double niveau': 'Two-level expansion',
  'et 2 courbes montantes en plastique': 'and 2 rising plastic curves',
  'rampes comprises': 'ramps included',
  'Train de base': 'Basic train set',
  'Rails et aiguillages': 'Rails and switches',
  'Aiguillages mécaniques': 'Mechanical switches',
  'mecanique levier aiguillage courbe': 'mechanical lever switch points curve',
  'Grands aiguillages': 'Large switches',
  'aiguillage courbe': 'switch points curve',
  'Mini droits et adaptateurs': 'Mini straights and adapters',
  'Rampes montantes': 'Ascending ramps',
  'Lot de rails débutant': 'Beginner rail pack',
  'types de rails déduits': 'rail types worked out',
  'Plaque tournante mécanique': 'Mechanical turntable',
  '6 voies': '6 tracks',
  'pont tournant': 'turning bridge',
  'Plaque tournante et personnage': 'Turntable and figure',
  '7 voies': '7 tracks',
  'et 1 droit de longueur non publiée': 'and 1 straight of unpublished length',
  'Passage à niveau magnétique': 'Magnetic level crossing',
  'Double pont suspendu': 'Double suspension bridge',
  '113 cm monté, avec 1 rail de liaison': '113 cm when built, with 1 connecting rail',
  '57,9 cm monté, avec 3 rails': '57.9 cm when built, with 3 rails',
  incurve: 'curved',
  '55,9 cm monté, 2 éléments et 1 rail': '55.9 cm when built, 2 parts and 1 rail',
  'Supports empilables': 'Stackable supports',
  pile: 'pillar',
  'Super supports': 'Super supports',
  'Tunnel flexible': 'Flexible tunnel',
  '3 éléments': '3 parts',
  'Tunnel aventure': 'Adventure tunnel',
  'Tunnel explosif': 'Exploding tunnel',
  'Tunnel montagne et grue': 'Mountain tunnel and crane',
  'Gare centrale': 'Central station',
  '2 voies': '2 tracks',
  'Gare tunnel': 'Tunnel station',
  'Gare qui enregistre la voix': 'Voice-recording station',
  'record play': 'record play',
  'Grande rotonde et plaque tournante': 'Large roundhouse and turntable',
  depot: 'depot',
  'Caserne de pompiers': 'Firefighters’ station',
  'avec 2 rails de longueur non publiée': 'with 2 rails of unpublished length',
  'et 1 rail de longueur non publiée': 'and 1 rail of unpublished length',
  'garage voitures': 'garage cars parking lot',
  ferme: 'farm',
  bateau: 'boat ship',
  'Navette spatiale': 'Space shuttle',
  fusee: 'rocket',
  aeroport: 'airport airplane',
  'Port de marchandises, 16 pièces': 'Goods harbour, 16 pieces',
  'et 8 rails non détaillés par la marque': 'and 8 rails not detailed by the brand',
  'pont levant pont levis bateau conteneur cargo': 'lifting bridge drawbridge boat ship container cargo',
  'Entrepôt et élévateur, 32 pièces': 'Warehouse and lift, 32 pieces',
  'et 12 rails non détaillés, dont 2 courbes montantes':
    'and 12 rails not detailed, including 2 rising curves',
  'chariot pont usine': 'trolley bridge factory',
  'Station spatiale, 40 pièces': 'Space station, 40 pieces',
  'et 13 rails non détaillés par la marque': 'and 13 rails not detailed by the brand',
  'espace fusee monorail rover': 'space rocket monorail rover',
  'Quai de chargement': 'Loading platform',
  'gare marchandises': 'goods freight station',
  'Grue à conteneurs': 'Container crane',
  'Grue Smart Tech': 'Smart Tech crane',
  'Grue de chantier lumineuse': 'Light-up construction crane',
  'Petite grue': 'Small crane',
  'signalisation cabine': 'signal cabin',
  'Feu de signalisation': 'Signal light',
  'Cloche magnétique': 'Magnetic bell',
  'Signal de passage': 'Pass-by signal',
  'Lampadaire lumineux': 'Light-up street lamp',
  'Rails, 10 pièces': 'Rails, 10 pieces',
  'Pont, 5 pièces': 'Bridge, 5 pieces',
  'détail des rails non publié': 'rail details not published',
  'Circuit, 50 pièces': 'Track set, 50 pieces',
  'Station et échangeur, 26 pièces': 'Station and interchange, 26 pieces',
  'd’après la photo Lidl': 'from the Lidl photo',
  'echangeur gare aiguillage portique': 'interchange station switch gantry',
  'Dépôt de locomotives, 24 pièces': 'Engine depot, 24 pieces',
  'echangeur gare rotonde plaque tournante': 'interchange station roundhouse turntable',
  'Grue de chargement, 17 pièces': 'Loading crane, 17 pieces',
  'Dépôt de locomotives, 13 pièces': 'Engine depot, 13 pieces',
  rotonde: 'roundhouse',
  'Gare, 8 pièces': 'Station, 8 pieces',
  'Poste d’aiguillage, 4 pièces': 'Signal box, 4 pieces',
  'echangeur gare cabine': 'interchange station cabin',
  'Aire de chargement, 15 pièces': 'Loading area, 15 pieces',
  'Gare interactive': 'Interactive station',
  'droit de 10,7 cm': '10.7 cm straight',
  sonore: 'sound',
  'Caserne et tunnel': 'Fire station and tunnel',
  'nombre de rails supposé': 'number of rails assumed',
  'pompiers feu': 'firefighters fire',
  'Pompiers, 36 pièces': 'Firefighters, 36 pieces',
  'rails non détaillés par Lidl': 'rails not detailed by Lidl',
  'Train de voyageurs, 49 pièces': 'Passenger train, 49 pieces',
  'gare chargement': 'station loading',
  'Ferme, 50 pièces': 'Farm, 50 pieces',
  vache: 'cow',
  'Voyage en Europe, 47 pièces': 'Trip around Europe, 47 pieces',
  'monuments tour eiffel paris montagne': 'monuments eiffel tower paris mountain',
  'Table de jeu, 100 pièces': 'Play table, 100 pieces',
  'sens des 2 aiguillages supposé': 'direction of the 2 switches assumed',
  'pont levant pont levis': 'lifting bridge drawbridge',
  'Grue-portique': 'Gantry crane',
  'Tunnel de métro': 'Metro tunnel',
  '22 cm de long': '22 cm long',
  '32,4 cm de long': '32.4 cm long',
  'Passage à niveau mécanique': 'Mechanical level crossing',
  'Parc d’attractions, 32 pièces': 'Theme park, 32 pieces',
  'sens de l’aiguillage supposé': 'direction of the switch assumed',
  'Train en boîte, 42 pièces': 'Train in a box, 42 pieces',
  'détail partiel chez Lidl': 'partly detailed by Lidl',
  'Mon premier train Montessori, 47 pièces': 'My first Montessori train, 47 pieces',
  'rails tournant, puzzle et xylophone': 'turning rails, puzzle and xylophone',
  'Tramway télécommandé': 'Remote-controlled tram',
  'Train jaune de la gare': 'Yellow station train',
  'Locomotive du Chantier': 'Building Site engine',
  'Camion-benne du Chantier': 'Building Site tipper truck',
  'Train bleu de la Ville': 'Blue City train',
  'Train blanc à grande vitesse': 'White high-speed train',
  'Petite locomotive rouge 1001': 'Little red engine 1001',
  'Voiture de police': 'Police car',
  'Camion de pompiers': 'Fire engine',
  'Pompiers à grande échelle': 'Fire engine with long ladder',
  Ambulance: 'Ambulance',
  'Taxi orange': 'Orange taxi',
  'Taxi jaune': 'Yellow taxi',
  'Petite voiture bleue': 'Little blue car',
  'Voiture familiale grise': 'Grey family car',
  'Coupé vert': 'Green coupé',
  'Jeep rouge': 'Red jeep',
  'Pick-up jaune': 'Yellow pick-up',
  'Voiture de course bleue n° 1': 'Blue racing car no. 1',
  'Voiture de course verte n° 3': 'Green racing car no. 3',
  'Voiture de course jaune n° 4': 'Yellow racing car no. 4',
  'Formule rouge n° 1': 'Red formula car no. 1',
  'Camion à donuts': 'Donut truck',
  'Camionnette du fleuriste': 'Florist’s van',
  'Bus scolaire': 'School bus',
  'Bus orange': 'Orange bus',
  'Camion de recyclage': 'Recycling truck',
  'Camion blanc, vert et rouge': 'White, green and red truck',
  'Chargeuse verte': 'Green loader',
  'Rouleau compresseur': 'Road roller',
  'Camion toupie': 'Cement mixer',
  '5 à 6 cm de long': '5 to 6 cm long',
  '7,8 cm d’un bout à l’autre': '7.8 cm end to end',
  '15,5 cm d’un bout à l’autre': '15.5 cm end to end',
  '14,4 cm de long': '14.4 cm long',
  '21,6 cm de long': '21.6 cm long',
  '8,4 cm par branche': '8.4 cm per branch',
  '14,6 cm de long': '14.6 cm long',
  '15 cm de long': '15 cm long',
  '9,2 cm de large': '9.2 cm wide',
  '5,4 à 6 cm de long': '5.4 to 6 cm long',
  'Longueur non publiée': 'Length not published',
  'Diamètre non publié': 'Diameter not published',
  '27 × 21,5 cm chez LUPILU': '27 × 21.5 cm from LUPILU',
  '43 × 43 cm': '43 × 43 cm',
  '16,2 cm de long': '16.2 cm long',
  '16 cm de large': '16 cm wide',
  '18 × 14 cm chez BRIO': '18 × 14 cm from BRIO',
  '37 × 27,4 cm': '37 × 27.4 cm',
  Autre: 'Other',
  // Missions
  'En voiture !': 'All aboard!',
  'Fais monter un doudou sur le wagon et offre-lui trois tours de manège.':
    'Put a cuddly toy on the wagon and give it three rides on the merry-go-round.',
  'Le doudou veut aller plus vite. Encore un tour !': 'The cuddly toy wants to go faster. One more time!',
  'Le manège s’arrête. Le doudou descend et te fait un bisou.':
    'The merry-go-round stops. The cuddly toy climbs down and gives you a kiss.',
  'Le bon arrêt': 'The right stop',
  'Arrête le train pile devant celui qui lève la main.':
    'Stop the train right in front of the person with their hand up.',
  'Le voyageur monte, puis choisit le prochain arrêt.': 'The passenger gets on, then picks the next stop.',
  'Dernier tour : prends tous les voyageurs d’un coup.': 'Last lap: pick up all the passengers at once.',
  'Manège musical': 'Musical merry-go-round',
  'Le train roule tant que quelqu’un chante. Silence, tout s’arrête !':
    'The train runs as long as someone is singing. Silence, everything stops!',
  'Chantez tout doucement : le train ralentit. Plus fort : il accélère !':
    'Sing very softly: the train slows down. Louder: it speeds up!',
  'Le dernier qui rit quand tout s’arrête choisit la chanson suivante.':
    'The last one to laugh when everything stops picks the next song.',
  'Le train du bain': 'Bath time train',
  'Le train passe sous le tunnel et ressort tout propre. Dis « tout beau » !':
    'The train goes through the tunnel and comes out nice and clean. Say “all clean!”',
  'Frotte le train avec ta main. Frotte, frotte !': 'Scrub the train with your hand. Scrub, scrub!',
  'Il est tout propre. Sèche-le avec un petit tissu.': 'It’s all clean. Dry it with a little cloth.',
  'Lavage express': 'Express wash',
  'Pose un cube sale à l’entrée du tunnel. Le train doit le pousser de l’autre côté.':
    'Put a dirty cube at the tunnel entrance. The train has to push it out the other side.',
  'Un deuxième cube attend, et il est encore plus sale !': 'A second cube is waiting, and it’s even dirtier!',
  'Montre les cubes propres à tout le monde. Ça brille !':
    'Show everyone the clean cubes. They’re sparkling!',
  'Combien de bulles ?': 'How many bubbles?',
  'Devine combien de secondes dure un tour, puis compte pour vérifier.':
    'Guess how many seconds a lap takes, then count to check.',
  'Et pour trois tours ? Fais le calcul avant d’essayer.':
    'What about three laps? Work it out before you try.',
  'Trouve une allure qui fait un tour en dix secondes pile.':
    'Find a speed that makes a lap last exactly ten seconds.',
  'Les pommes': 'Apples',
  'Charge des pommes ou des cubes rouges et livre-les devant la gare.':
    'Load some apples or red cubes and deliver them to the station.',
  'Un voyageur a faim. Donne-lui une pomme.': 'A passenger is hungry. Give them an apple.',
  'Il reste des pommes ? Compte-les, puis range-les dans le panier.':
    'Any apples left? Count them, then put them back in the basket.',
  'La liste de courses': 'The shopping list',
  'Un joueur demande trois aliments. L’autre les ramène dans le bon ordre.':
    'One player asks for three foods. The other brings them back in the right order.',
  'Le client a oublié quelque chose. Ajoute un quatrième aliment !':
    'The customer forgot something. Add a fourth food!',
  'Tout est là. Prépare le repas et mettez-vous à table.':
    'Everything’s here. Make the meal and sit down to eat.',
  'La marchande': 'The shopkeeper',
  'Chaque wagon livré rapporte une pièce. Qui en a cinq en premier ?':
    'Every wagon delivered earns a coin. Who gets to five first?',
  'Un wagon coûte deux pièces. Faut-il acheter ou garder son argent ?':
    'A wagon costs two coins. Should you buy one or save your money?',
  'Fermez la caisse. Comptez les pièces de chaque joueur.': 'Close the till. Count each player’s coins.',
  'Coucou d’en face': 'Peekaboo',
  'Assieds-toi d’un côté. Fais coucou au train chaque fois qu’il passe.':
    'Sit on one side. Wave to the train every time it goes by.',
  'Cache tes yeux. Quand tu entends le train, regarde !': 'Cover your eyes. When you hear the train, look!',
  'Dernier passage : envoie-lui un bisou.': 'Last time round: blow it a kiss.',
  'Le trésor de l’écureuil': 'The squirrel’s treasure',
  'Cache une noisette dans un creux du circuit. Le train part la chercher.':
    'Hide a hazelnut in a bend of the track. The train sets off to find it.',
  'L’écureuil a changé la cachette. Dis « chaud » ou « froid » au conducteur.':
    'The squirrel has moved it. Tell the driver “warm” or “cold”.',
  'Trésor trouvé ! Rapporte-le à l’écureuil pour son goûter.':
    'Treasure found! Take it back to the squirrel for a snack.',
  'Tout en virages': 'Bends all the way',
  'Fais un tour complet sans perdre le chargement, même au milieu.':
    'Do a full lap without losing the load, even in the middle.',
  'Mets deux cubes l’un sur l’autre et recommence.': 'Put two cubes on top of each other and try again.',
  'Fais le même tour dans l’autre sens. Est-ce plus facile ?':
    'Do the same lap the other way round. Is it easier?',
  'Les animaux de la mer': 'Sea animals',
  'Pose un animal au bout de chaque branche et dis son nom au passage.':
    'Put an animal at the end of each arm and say its name as you go by.',
  'Un animal veut monter. Emmène-le voir son voisin.':
    'An animal wants a ride. Take it to see its neighbour.',
  'Ramène chaque animal à sa place. Bonne nuit, la mer !':
    'Take every animal back to its place. Good night, sea!',
  'Quatre livraisons': 'Four deliveries',
  'Dépose une couleur différente dans chaque branche de l’étoile.':
    'Drop a different colour in each arm of the star.',
  'Les couleurs se sont mélangées ! Déplace-les toutes d’une branche.':
    'The colours got mixed up! Move them all along by one arm.',
  'Ferme les yeux et dis quelle couleur se trouve où.': 'Close your eyes and say which colour is where.',
  'L’ordre secret': 'The secret order',
  'Un joueur pense à une branche. L’autre la trouve en trois questions.':
    'One player thinks of an arm. The other finds it in three questions.',
  'Échangez. Cette fois, il n’y a que deux questions.': 'Swap. This time you only get two questions.',
  'Inventez un ordre de visite des branches et suivez-le sans vous tromper.':
    'Make up an order for visiting the arms and follow it without a mistake.',
  'Meuh !': 'Moo!',
  'Fais le bruit d’un animal chaque fois que le train passe devant l’étable.':
    'Make an animal noise every time the train passes the barn.',
  'Un animal a soif. Apporte-lui à boire en train.': 'An animal is thirsty. Bring it a drink by train.',
  'Les animaux sont contents. Faites tous les cris en même temps !':
    'The animals are happy. Make all the noises at once!',
  'Tout le monde rentre': 'Everyone goes home',
  'La nuit tombe. Ramène les animaux à l’étable, un par wagon.':
    'Night is falling. Take the animals back to the barn, one per wagon.',
  'Il manque un animal ! Cherche-le autour du circuit.':
    'An animal is missing! Look for it around the track.',
  'Tous sont rentrés. Compte-les et ferme l’étable.': 'They’re all home. Count them and close the barn.',
  'Le bon foin': 'The right hay',
  'Trois ballots pour la vache, deux pour le cheval. Prépare le bon train.':
    'Three bales for the cow, two for the horse. Get the right train ready.',
  'Le cheval a encore faim : deux ballots de plus. Combien en tout ?':
    'The horse is still hungry: two more bales. How many is that in all?',
  'Le foin est livré. Range les wagons du plus chargé au plus léger.':
    'The hay is delivered. Line up the wagons from fullest to emptiest.',
  'Le chien a faim': 'The dog is hungry',
  'Le train apporte un os au chien. Donne-le lui en sortant du tunnel.':
    'The train brings the dog a bone. Give it over when you come out of the tunnel.',
  'Le chien remercie le train. Fais « ouaf ouaf ! »': 'The dog says thank you to the train. Go “woof woof!”',
  'Le chien fait la sieste. Passe tout doucement.': 'The dog is having a nap. Go by very quietly.',
  'Cherche, trouve': 'Hide and seek',
  'Cache un petit objet près d’un virage. Le train aide à le retrouver.':
    'Hide a small object near a bend. The train helps to find it.',
  'À toi de conduire. L’autre cache l’objet ailleurs.':
    'Your turn to drive. The other player hides the object somewhere else.',
  'Cachez deux objets à la fois. Le train rapporte les deux.':
    'Hide two objects at once. The train brings back both.',
  'D’un bout à l’autre': 'End to end',
  'Qui fait un tour en touchant le train le moins de fois ?':
    'Who can do a lap touching the train the fewest times?',
  'Recommence en marche arrière. Combien de fois cette fois-ci ?':
    'Do it again in reverse. How many times now?',
  'Trouve les endroits où le train a besoin d’aide et marque-les.':
    'Find the places where the train needs help and mark them.',
  'Bonne nuit': 'Good night',
  'Le train dit bonne nuit à chaque arbre, tout doucement.':
    'The train says good night to each tree, very softly.',
  'Un arbre a peur du noir. Caresse-le tout doucement.': 'A tree is afraid of the dark. Stroke it gently.',
  'La lune est là. Arrête le train et ferme les yeux.':
    'The moon is out. Stop the train and close your eyes.',
  'Mission lune': 'Mission to the moon',
  'Compte à rebours de cinq à zéro, puis décollage du train fusée.':
    'Count down from five to zero, then the rocket train lifts off.',
  'La fusée se pose. Marche très lentement, comme sur la lune.':
    'The rocket lands. Walk very slowly, like on the moon.',
  'Ramasse un caillou de lune et rapporte-le sur Terre.': 'Pick up a moon rock and bring it back to Earth.',
  'Feu rouge, feu vert': 'Red light, green light',
  'Un joueur est le signal. Le train s’arrête dès qu’il dit « rouge ».':
    'One player is the signal. The train stops as soon as they say “red”.',
  'Piège : le signal dit « rose » ou « bleu », et le train continue.':
    'A trick: the signal says “rose” or “blue”, and the train keeps going.',
  'Échangez les rôles. Le premier qui se trompe remet le train au départ.':
    'Swap roles. The first one to slip up puts the train back at the start.',
  Pssss: 'Hisss',
  'Fais le bruit du serpent quand le train entre dans le tunnel.':
    'Hiss like a snake when the train goes into the tunnel.',
  'Le serpent ressort ! Fais bouger ta main comme lui.':
    'The snake is out again! Wiggle your hand like it does.',
  'Le serpent s’enroule pour dormir. Fais-toi tout petit.':
    'The snake curls up to sleep. Make yourself very small.',
  'Ne réveille pas le serpent': 'Don’t wake the snake',
  'Fais un tour complet sans le moindre bruit.': 'Do a full lap without making a sound.',
  'Il a bougé ! Arrête tout et compte jusqu’à cinq dans ta tête.':
    'It moved! Stop everything and count to five in your head.',
  'Ouf, il dort. Apporte-lui un cadeau sans faire de bruit.':
    'Phew, it’s asleep. Bring it a present without any noise.',
  'La mue': 'Shedding its skin',
  'Change un wagon à chaque tour. Au bout de quatre, le train est tout neuf.':
    'Change one wagon each lap. After four, the train is brand new.',
  'Remets les wagons du début, dans l’ordre, de mémoire.':
    'Put the first wagons back, in order, from memory.',
  'Invente un train serpent : une couleur sur deux jusqu’au bout.':
    'Invent a snake train: two colours taking turns all the way along.',
  'Le dragon dort': 'The dragon is asleep',
  'Passe tout doucement devant sa tête, puis file !': 'Tiptoe past its head, then zoom away!',
  'Il ouvre un œil ! Arrête le train et ne bouge plus.': 'It opens one eye! Stop the train and don’t move.',
  'Il sourit, il est gentil. Fais-lui un grand coucou.': 'It smiles, it’s friendly. Give it a big wave.',
  'L’œuf du dragon': 'The dragon’s egg',
  'Transporte une balle ou un œuf en bois sans le faire tomber.':
    'Carry a ball or a wooden egg without dropping it.',
  'Le dragon cherche son œuf. Ramène-le près de sa tête.':
    'The dragon is looking for its egg. Bring it back near its head.',
  'L’œuf s’ouvre ! Invente le cri et le nom du bébé dragon.':
    'The egg hatches! Invent the baby dragon’s roar and its name.',
  'Le trésor': 'The treasure',
  'Le train doit prendre trois trésors avant que le dragon compte jusqu’à vingt.':
    'The train must grab three treasures before the dragon counts to twenty.',
  'Cette fois, le dragon compte les yeux fermés et se retourne quand il veut.':
    'This time the dragon counts with its eyes shut and turns round whenever it likes.',
  'Partagez le trésor en parts égales. Qu’est-ce qui reste ?':
    'Share the treasure out equally. What’s left over?',
  'Hop, le chameau !': 'Hop on the camel!',
  'Crie « hop ! » quand le train arrive tout en haut.': 'Shout “hop!” when the train reaches the very top.',
  'Le train descend. Dis « ouiii ! » jusqu’en bas.': 'The train is going down. Say “wheee!” all the way.',
  'Le chameau a soif. Offre-lui un verre d’eau pour de faux.':
    'The camel is thirsty. Give it a pretend glass of water.',
  'La traversée du désert': 'Crossing the desert',
  'Le train doit apporter un verre de dînette au chameau sans le renverser.':
    'The train has to bring the camel a toy cup without spilling it.',
  'Le vent se lève ! Tourne autour du circuit en soufflant.':
    'The wind is rising! Walk round the track, blowing.',
  'Le chameau a bu. Emmène-le en haut de sa bosse pour voir le désert.':
    'The camel has had its drink. Take it to the top of its hump to see the desert.',
  'Roue libre': 'Freewheeling',
  'Lâche un wagon en haut de la bosse. Jusqu’où va-t-il ?':
    'Let a wagon go from the top of the hump. How far does it roll?',
  'Recommence avec un cube sur le wagon. Va-t-il plus loin ?':
    'Try again with a cube on the wagon. Does it go further?',
  'Mesure le meilleur essai avec des rails ou une règle.': 'Measure the best try with rails or a ruler.',
  'Tout en haut': 'Way up high',
  'Lève les bras quand le train passe en hauteur.': 'Put your arms up when the train is up high.',
  'Le métro redescend. Baisse les bras et touche le sol.':
    'The metro comes back down. Lower your arms and touch the floor.',
  'Tout le monde descend ! Fais sortir un doudou.': 'Everybody off! Help a cuddly toy get out.',
  'Les stations': 'The stations',
  'Donne un nom à trois stations et annonce-les à chaque passage.':
    'Name three stations and call them out each time you pass.',
  'Un voyageur s’est endormi et a raté sa station. Ramène-le !':
    'A passenger fell asleep and missed their station. Take them back!',
  'Dernière station : souhaite une bonne soirée à tout le monde.':
    'Last station: wish everyone a good evening.',
  'Rien ne tombe': 'Nothing falls',
  'Ajoute un cube par tour. Combien le métro en porte-t-il là-haut ?':
    'Add one cube per lap. How many can the metro carry up there?',
  'Un cube tombe ? Cherche pourquoi et change sa place.': 'Did a cube fall? Work out why and move it.',
  'Dessine le meilleur chargement pour t’en souvenir.': 'Draw the best load so you remember it.',
  'Bonjour les oiseaux': 'Hello, birds',
  'Pose un animal sous le pont et salue-le depuis le tramway.':
    'Put an animal under the bridge and say hello to it from the tram.',
  'L’animal veut voir les toits. Fais-le monter.': 'The animal wants to see the rooftops. Take it up.',
  'Il redescend et rentre chez lui. Au revoir, les oiseaux !': 'It comes down and goes home. Goodbye, birds!',
  'Le facteur des toits': 'The rooftop postman',
  'Dépose une lettre à chaque virage en hauteur.': 'Drop a letter at every bend up high.',
  'Un oiseau a pris une lettre. Retrouve-la et livre-la.': 'A bird took a letter. Find it and deliver it.',
  'Ouvre la dernière lettre et invente ce qui est écrit.': 'Open the last letter and make up what it says.',
  'Panne en l’air': 'Stuck in the air',
  'Le tramway est bloqué en haut. Comment ramener les passagers ?':
    'The tram is stuck at the top. How will you get the passengers back?',
  'Un deuxième tramway arrive. Peut-il pousser le premier ?':
    'A second tram arrives. Can it push the first one?',
  'Tous sauvés ! Écris trois règles pour éviter la prochaine panne.':
    'Everyone is safe! Write three rules to avoid the next breakdown.',
  'Sous les arches': 'Under the arches',
  'Fais passer un petit bateau sous le viaduc.': 'Sail a little boat under the viaduct.',
  'Le train arrive au-dessus. Dis-lui « coucou, là-haut ! »':
    'The train is coming overhead. Say “hello up there!”',
  'Le bateau rentre au port. Range-le près d’un arbre.':
    'The boat goes back to port. Park it next to a tree.',
  'La rivière monte': 'The river is rising',
  'Sauve les animaux restés au bord de l’eau avant le prochain train.':
    'Save the animals on the river bank before the next train.',
  'Un animal a peur du train. Trouve comment le rassurer.':
    'An animal is scared of the train. Find a way to comfort it.',
  'L’eau redescend. Ramène chaque animal chez lui.': 'The water goes down. Take each animal home.',
  'L’ingénieur': 'The engineer',
  'Dessine ton propre viaduc, puis compare avec le vrai.':
    'Draw your own viaduct, then compare it with the real one.',
  'Ton viaduc a-t-il assez d’arches ? Change ton dessin.':
    'Does your viaduct have enough arches? Change your drawing.',
  'Construis ton viaduc avec des cubes, à côté du vrai.':
    'Build your viaduct with cubes, next to the real one.',
  'Le bateau passe': 'A boat goes by',
  'Lève le pont, fais passer un bateau, puis baisse-le.':
    'Lift the bridge, let a boat through, then lower it.',
  'Le train attend. Dis-lui « c’est à toi ! » quand le pont est baissé.':
    'The train is waiting. Say “your turn!” when the bridge is down.',
  'Un autre bateau arrive. Recommence tout seul.': 'Here comes another boat. Do it all by yourself.',
  'Le gardien du pont': 'The bridge keeper',
  'Un joueur garde le pont. Le train doit demander la permission.':
    'One player guards the bridge. The train has to ask for permission.',
  'Le gardien veut un mot de passe. Inventez-le ensemble.':
    'The keeper wants a password. Make one up together.',
  'Le gardien prend le train, et le conducteur garde le pont.':
    'The keeper takes the train, and the driver guards the bridge.',
  'À l’heure pile': 'Right on time',
  'Lève et baisse le pont sans jamais arrêter le train.':
    'Lift and lower the bridge without ever stopping the train.',
  'Le bateau passe un tour sur deux. Compte pour ne pas te tromper.':
    'The boat comes every other lap. Count so you don’t get it wrong.',
  'Fais passer trois bateaux à la suite sans ralentir.':
    'Let three boats through in a row without slowing down.',
  'Dessus, dessous': 'Over, under',
  'Dis « dessus » ou « dessous » à chaque passage au milieu.':
    'Say “over” or “under” each time the train crosses the middle.',
  'Le train est dessous. Cache-toi comme lui sous tes mains.':
    'The train is under. Hide like it does, beneath your hands.',
  'Il est dessus ! Mets-toi debout, le plus haut possible.': 'It’s over! Stand up as tall as you can.',
  'Le grand huit': 'The roller coaster',
  'Un passager courageux monte. Fais-lui faire trois tours.':
    'A brave passenger gets on. Take them round three times.',
  'Le passager raconte ce qu’il voit tout en haut.':
    'The passenger tells you what they can see from the very top.',
  'Il n’a plus peur ! Invite un ami pour le dernier tour.':
    'They’re not scared any more! Invite a friend for the last ride.',
  'Rendez-vous au pont': 'Meet at the bridge',
  'Fais passer deux trains au milieu au même moment, un en haut, un en bas.':
    'Get two trains to the middle at the same moment, one above, one below.',
  'Un train ralentit. Lequel doit attendre pour garder le rendez-vous ?':
    'One train slows down. Which one has to wait so they still meet?',
  'Réussissez trois rendez-vous de suite.': 'Make three meetings in a row.',
  'Droite, gauche': 'Right, left',
  'Montre avec la main de quel côté le train tourne.': 'Point to the side the train is turning.',
  'Tourne sur toi-même avec le train. Attention, la tête tourne !':
    'Spin around with the train. Careful, you’ll get dizzy!',
  'Le train s’arrête au milieu. Arrête-toi aussi.': 'The train stops in the middle. You stop too.',
  'Le cadeau': 'The present',
  'Le train emballe un cadeau : trois tours complets pour faire le nœud.':
    'The train wraps a present: three full laps to tie the bow.',
  'Écris ou dessine le nom de celui qui reçoit le cadeau.':
    'Write or draw the name of the person who gets the present.',
  'Livre le cadeau et regarde sa surprise !': 'Deliver the present and watch their surprise!',
  Priorité: 'Who goes first?',
  'Deux trains, un croisement. Inventez la règle qui évite le choc.':
    'Two trains, one crossing. Invent the rule that stops them from bumping.',
  'Ajoutez un signal que tout le monde peut voir.': 'Add a signal that everyone can see.',
  'Testez votre règle pendant dix tours. Faut-il la changer ?':
    'Test your rule for ten laps. Does it need changing?',
  'Une crêpe !': 'A pancake!',
  'Pose une crêpe de dînette ou un cube dans la petite boucle. Le train le livre dans la grande.':
    'Put a toy pancake or a cube in the small loop. The train delivers it to the big one.',
  'Miam ! Fais semblant de manger la crêpe.': 'Yum! Pretend to eat the pancake.',
  'Encore une ! Donne-la à quelqu’un que tu aimes.': 'One more! Give it to someone you love.',
  'Le chef': 'The chef',
  'Commande une crêpe avec trois ingrédients. Le train va tout chercher.':
    'Order a pancake with three toppings. The train fetches everything.',
  'Le client a changé d’avis : enlève un ingrédient.':
    'The customer changed their mind: take one topping away.',
  'La crêpe est prête. Fais-la sauter trois fois, puis sers-la.':
    'The pancake is ready. Flip it three times, then serve it.',
  'Petite ou grande ?': 'Small or big?',
  'Devine quelle boucle prend le plus de temps, puis chronomètre.':
    'Guess which loop takes longer, then time them.',
  'Combien de petites boucles fais-tu pendant une grande ?':
    'How many small loops can you do during one big one?',
  'Vérifie avec deux trains qui partent en même temps.': 'Check with two trains that leave at the same time.',
  'Dodo les locos': 'Sleepy engines',
  'Range une locomotive au bout d’une voie et souhaite-lui bonne nuit.':
    'Park an engine at the end of a track and wish it good night.',
  'Mets-lui une couverture. Un mouchoir, c’est parfait.': 'Give it a blanket. A tissue is perfect.',
  'C’est le matin. Réveille-la avec un « tchou tchou » !': 'It’s morning. Wake it up with a “choo choo!”',
  'Le mécanicien': 'The mechanic',
  'Une locomotive est en panne. Remorque-la jusqu’au dépôt.':
    'An engine has broken down. Tow it to the depot.',
  'Trouve la panne : tape, écoute et tourne les roues.': 'Find the fault: tap, listen and turn the wheels.',
  'C’est réparé ! Fais un tour d’essai, puis ramène le mécanicien.':
    'All fixed! Do a test lap, then bring the mechanic back.',
  'Tout ranger': 'Tidy them all',
  'Deux trains, deux voies. Range chacun au bon endroit en cinq coups.':
    'Two trains, two tracks. Park each one in the right place in five moves.',
  'Un troisième train arrive. Combien de coups faut-il maintenant ?':
    'A third train arrives. How many moves do you need now?',
  'Sors-les dans l’ordre inverse, sans en coincer un seul.':
    'Take them out in reverse order without getting any stuck.',
  'La grue travaille': 'The crane at work',
  'Prends un cube avec la grue et pose-le sur le wagon.':
    'Pick up a cube with the crane and put it on the wagon.',
  'Le wagon est chargé. Emmène le cube faire un tour.': 'The wagon is loaded. Take the cube for a ride.',
  'Repose le cube avec la grue. Bravo, grutier !':
    'Put the cube down with the crane. Well done, crane driver!',
  'Le bateau attend': 'The boat is waiting',
  'Charge trois wagons avant que le bateau parte. Compte jusqu’à trente.':
    'Load three wagons before the boat leaves. Count to thirty.',
  'Une vague secoue le bateau ! Remets un cube tombé.': 'A wave rocks the boat! Put back a cube that fell.',
  'Le bateau s’en va. Fais la corne et un signe de la main.':
    'The boat is leaving. Sound the horn and wave goodbye.',
  'Le bon conteneur': 'The right container',
  'Trie les cubes par couleur : une grue pour chaque couleur.':
    'Sort the cubes by colour: one crane for each colour.',
  'Un conteneur est abîmé. Mets-le de côté et annonce sa couleur.':
    'A container is damaged. Set it aside and call out its colour.',
  'Dessine le plan du bateau : où va chaque couleur ?':
    'Draw the plan of the boat: where does each colour go?',
  'Pin-pon !': 'Nee-naw!',
  'Fais la sirène et sors le train de la caserne.':
    'Sound the siren and drive the train out of the fire station.',
  'Arrose le feu avec un tuyau pour de faux. Pschhh !': 'Spray the fire with a pretend hose. Pshhh!',
  'Le feu est éteint. Le train rentre à la caserne.':
    'The fire is out. The train goes back to the fire station.',
  'Au feu !': 'Fire!',
  'Un joueur montre où est le feu. Prends le chemin le plus court.':
    'One player shows where the fire is. Take the shortest way.',
  'Il y a quelqu’un à sauver. Fais-le monter dans le train.':
    'Someone needs saving. Help them onto the train.',
  'Deuxième alerte ! L’autre joueur conduit cette fois.': 'Second alarm! The other player drives this time.',
  'Le chronomètre': 'The stopwatch',
  'Mesure un tour avec le raccourci et un sans. Combien de secondes gagnées ?':
    'Time one lap with the shortcut and one without. How many seconds do you save?',
  'Le raccourci est fermé. Prépare un autre plan avec l’équipe.':
    'The shortcut is closed. Make another plan with your team.',
  'Trois alertes à la suite : essayez de battre votre temps à chaque fois.':
    'Three alarms in a row: try to beat your time every time.',
  'Pousse-toi !': 'Move over!',
  'Le petit train se range pour laisser passer le grand.':
    'The little train pulls aside to let the big one pass.',
  'Le grand est passé. Le petit dit merci et repart.':
    'The big one has gone by. The little one says thank you and sets off.',
  'C’est au grand de se ranger. Chacun son tour !': 'Now the big one pulls aside. Everyone gets a turn!',
  'Deux conducteurs': 'Two drivers',
  'Partez en sens contraire et croisez-vous sans vous toucher.':
    'Set off in opposite directions and pass each other without touching.',
  'Dites-vous bonjour en vous croisant. Qui s’arrête, qui passe ?':
    'Say hello as you pass. Who stops, who goes?',
  'Faites trois croisements de suite sans vous parler.':
    'Pass each other three times in a row without talking.',
  'Le plan du chef': 'The boss’s plan',
  'Fais doubler le train lent deux fois en un seul tour.': 'Overtake the slow train twice in a single lap.',
  'Le train lent transporte un verre vide. Il ne doit pas tomber.':
    'The slow train is carrying an empty cup. It mustn’t fall.',
  'Écris le plan en trois lignes pour un autre conducteur.':
    'Write the plan in three lines for another driver.',
  'Fais monter une figurine sur chaque quai.': 'Help a figure onto the train at each platform.',
  'Un voyageur a oublié son doudou ! Rends-le-lui.': 'A passenger forgot their cuddly toy! Give it back.',
  'Le train est plein. Dis « attention au départ ! »': 'The train is full. Say “stand clear, we’re off!”',
  'Voie un, deux ou trois ?': 'Track one, two or three?',
  'Le chef annonce une voie. Règle les aiguillages avant le train.':
    'The stationmaster calls a track. Set the switches before the train gets there.',
  'Une voie est en travaux. Le chef n’en a plus que deux.':
    'One track is being repaired. The stationmaster only has two left.',
  'Le chef annonce deux voies à la suite. Souviens-t’en !':
    'The stationmaster calls two tracks in a row. Remember them!',
  'L’heure de pointe': 'Rush hour',
  'Trois trains, trois voies. Fais-les tous partir sans collision.':
    'Three trains, three tracks. Get them all going without a crash.',
  'Un train doit partir en premier. Change l’ordre des départs.':
    'One train must leave first. Change the order of departures.',
  'Dessine le tableau de la gare avec les trois départs.':
    'Draw the station board with all three departures.',
  'Le village': 'The village',
  'Pose des maisons dans la vallée et dis bonjour au passage.':
    'Put some houses in the valley and say hello as you go by.',
  'Un habitant veut faire un tour. Ouvre-lui la porte du train.':
    'Someone from the village wants a ride. Open the train door for them.',
  'Il rentre à la maison. Dis bonne nuit au village.': 'They’re going home. Say good night to the village.',
  'Le train du haut': 'The train up top',
  'Un train attend en bas que l’autre ait fini le viaduc.':
    'One train waits below until the other has crossed the viaduct.',
  'C’est au train du bas de monter. L’autre attend à son tour.':
    'Now the lower train climbs up. The other one waits its turn.',
  'Les deux trains se retrouvent au village. Faites la fête !':
    'Both trains meet in the village. Have a party!',
  'La carte': 'The map',
  'Dessine la vallée vue du ciel, avec la rivière et les deux voies.':
    'Draw the valley from the sky, with the river and both tracks.',
  'Ajoute sur ta carte un endroit secret.': 'Add a secret place to your map.',
  'Donne ta carte à quelqu’un. Trouve-t-il le secret ?':
    'Give your map to someone. Can they find the secret?',
  'Bon voyage': 'Have a good trip',
  'Choisis un pays pour chaque virage et dis bonjour.': 'Choose a country for each bend and say hello.',
  'Goûte un plat du pays pour de faux. C’est bon ?':
    'Pretend to taste some food from that country. Is it good?',
  'On rentre à la maison. Fais un gros câlin.': 'We’re going home. Give someone a big hug.',
  'Les bagages': 'The luggage',
  'Prépare trois wagons : habits, goûter et doudou. N’oublie rien !':
    'Get three wagons ready: clothes, snack and cuddly toy. Don’t forget anything!',
  'La douane ! Ouvre les wagons et dis ce qu’il y a dedans.':
    'Customs! Open the wagons and say what’s inside.',
  'Bien arrivé. Défais les bagages : qu’as-tu rapporté ?': 'You’ve arrived. Unpack: what did you bring back?',
  'Quatre-vingts secondes': 'Eighty seconds',
  'Fais le tour du monde en moins de quatre-vingts secondes, pont compris.':
    'Go around the world in under eighty seconds, bridge included.',
  'Une tempête ferme le pont pendant dix secondes. Garde ton calme !':
    'A storm closes the bridge for ten seconds. Keep calm!',
  'Note ton temps et le nom de trois pays traversés.':
    'Write down your time and the names of three countries you crossed.',
  'Tout le bac !': 'The whole box!',
  'Cherche les rails de la même forme et tends-les à celui qui construit.':
    'Find rails of the same shape and hand them to the builder.',
  'Trouve le plus grand rail. Et le plus petit ?': 'Find the longest rail. And the shortest?',
  'Le circuit est fini. Lance le train tout seul !':
    'The track is finished. Start the train all by yourself!',
  'Chef de chantier': 'Site manager',
  'Un joueur lit le plan, l’autre pose. Changez de rôle à chaque virage.':
    'One player reads the plan, the other lays the track. Swap at every bend.',
  'Il manque une pièce ! Décris-la sans dire son nom.':
    'A piece is missing! Describe it without saying its name.',
  'Le dernier rail se pose à deux. Un, deux, trois !': 'Lay the last rail together. One, two, three!',
  'Sans se tromper': 'No mistakes',
  'Montez tout le circuit en moins de vingt minutes.': 'Build the whole track in under twenty minutes.',
  'Une erreur ? Cherchez-la sans tout démonter.': 'Something wrong? Find it without taking everything apart.',
  'Chacun cite le rail le plus difficile à poser et dit pourquoi.':
    'Everyone names the hardest rail to place and says why.',
  'Il est passé où ?': 'Where did it go?',
  'Suis le train du doigt sans le perdre.': 'Follow the train with your finger without losing it.',
  'Il tourne, il tourne ! Fais tourner ton doigt avec lui.':
    'Round and round it goes! Spin your finger with it.',
  'Le voilà sorti. Dis « trouvé ! »': 'Here it comes. Say “found you!”',
  'La sortie': 'The way out',
  'Cache un jeton dans un couloir. Le train doit le retrouver.':
    'Hide a token in a corridor. The train has to find it.',
  'Un monstre gentil bloque un couloir. Fais-le rire pour passer.':
    'A friendly monster is blocking a corridor. Make it laugh to get past.',
  'Cache le trésor pour le joueur suivant.': 'Hide the treasure for the next player.',
  'Le plan secret': 'The secret plan',
  'Dessine le labyrinthe de mémoire, puis compare avec le vrai.':
    'Draw the maze from memory, then compare it with the real one.',
  'Guide le train avec seulement « gauche », « droite » et « stop ».':
    'Guide the train using only “left”, “right” and “stop”.',
  'Dessine un raccourci. Quels rails faudrait-il pour le construire ?':
    'Draw a shortcut. Which rails would you need to build it?',
  'Bonjour le roi': 'Hello, your majesty',
  'Pose le roi au milieu et salue-le à chaque tour.': 'Put the king in the middle and bow to him every lap.',
  'Le roi a faim. Apporte-lui son goûter en train.': 'The king is hungry. Bring him a snack by train.',
  'Le roi danse ! Danse avec lui.': 'The king is dancing! Dance with him.',
  'La garde': 'The guards',
  'Mets un garde à chaque coin. Le train leur apporte à manger.':
    'Put a guard in each corner. The train brings them food.',
  'Un garde dort. Réveille-le avec le klaxon.': 'A guard is asleep. Wake them with the horn.',
  'Changez les gardes de coin, sans quitter le château des yeux.':
    'Move the guards to new corners without taking your eyes off the castle.',
  'L’assaut': 'Storm the castle',
  'Fais entrer trois wagons au château sans que le garde te voie bouger.':
    'Get three wagons into the castle without the guard seeing you move.',
  'Le garde peut se retourner quand il veut. Si tu bouges, tu recules.':
    'The guard can turn round at any time. If you move, you go back.',
  'Le château est pris ! Signez la paix et choisissez un nouveau roi.':
    'The castle is yours! Make peace and choose a new king.',
  'Les quatre maisons': 'The four houses',
  'Pose un doudou au bout de chaque branche et rends-lui visite.':
    'Put a cuddly toy at the end of each arm and pay it a visit.',
  'Un doudou s’ennuie. Emmène-le chez son ami.': 'A cuddly toy is bored. Take it to its friend’s house.',
  'Tous ensemble ! Fais un câlin à chaque doudou.': 'All together! Hug every cuddly toy.',
  'Le grand facteur': 'The great postman',
  'Livre une lettre de couleur dans chaque branche.': 'Deliver a coloured letter to each arm.',
  'Deux lettres sont tombées. Retrouve la branche de chacune.':
    'Two letters fell out. Work out which arm each one belongs to.',
  'La dernière lettre est pour toi. Qui te l’a écrite ?': 'The last letter is for you. Who wrote it?',
  'Course en équipe': 'Team race',
  'Chacun garde une branche et relance le train dès qu’il arrive.':
    'Everyone guards an arm and sends the train on as soon as it arrives.',
  'Un relais doit se passer sans parler.': 'One handover has to happen without talking.',
  'Comptez les secondes d’un tour et gagnez-en deux au suivant.':
    'Count the seconds for one lap and shave two off the next.',
  'Au fil de l’eau': 'Down the river',
  'Fais nager un poisson à côté du train, d’un bout à l’autre.':
    'Swim a fish along beside the train, from one end to the other.',
  'Le poisson saute hors de l’eau. Saute avec lui !': 'The fish jumps out of the water. Jump with it!',
  'Le poisson est arrivé à la mer. Dis-lui au revoir.': 'The fish has reached the sea. Say goodbye.',
  'Les escales': 'Ports of call',
  'Choisis quatre villes au bord du fleuve et annonce-les.':
    'Choose four towns along the river and call them out.',
  'À une escale, un passager monte avec un drôle de bagage. Qu’est-ce que c’est ?':
    'At one stop, a passenger gets on with some funny luggage. What is it?',
  'Terminus ! Redis les quatre villes dans l’ordre.': 'End of the line! Say the four towns again in order.',
  'Le grand voyage': 'The long journey',
  'Estime la longueur du circuit en pas, puis mesure-la avec un mètre.':
    'Guess how many steps long the track is, then measure it with a tape.',
  'Combien de longueurs de train faut-il pour faire tout le tour ?':
    'How many train lengths does it take to go all the way round?',
  'Compare tes trois mesures. Laquelle est la plus précise ?':
    'Compare your three measurements. Which is the most precise?',
  'Coucou, au revoir': 'Hello, goodbye',
  'Dis coucou quand le train arrive et au revoir quand il repart.':
    'Say hello when the train comes and goodbye when it leaves.',
  'Le train fait un grand huit. Dessine-le avec ton doigt.':
    'The train makes a big figure eight. Draw it with your finger.',
  'Il revient encore ! Tape dans tes mains.': 'It’s back again! Clap your hands.',
  'Le carrefour': 'The crossroads',
  'Un joueur règle la circulation au milieu avec les mains.':
    'One player directs the traffic in the middle with their hands.',
  'Un piéton veut traverser. Arrête les trains.': 'Someone wants to cross on foot. Stop the trains.',
  'Échangez : le conducteur règle la circulation.': 'Swap: the driver directs the traffic.',
  'Trois trains': 'Three trains',
  'Fais rouler trois trains sans jamais en arrêter un au croisement.':
    'Run three trains without ever stopping one at the crossing.',
  'Un train change de sens. Préparez-vous avant de le lancer.':
    'One train changes direction. Get ready before you start it.',
  'Tenez dix tours. Si ça touche, on repart de zéro.':
    'Keep going for ten laps. If they touch, start again from zero.',
  'Ouh là là !': 'Whoa!',
  'Lève les bras à chaque descente.': 'Put your arms up on every descent.',
  'On remonte. Dis « hop, hop, hop ! »': 'Up we go again. Say “hop, hop, hop!”',
  'Tout en bas ! Assieds-toi par terre.': 'All the way down! Sit on the floor.',
  'Compte les bosses': 'Count the humps',
  'Combien de montées en un tour ? Et en trois tours ?': 'How many climbs in one lap? And in three laps?',
  'Fais monter un passager et imite son cri à chaque bosse.':
    'Take a passenger and copy their shriek at every hump.',
  'Combien de descentes en tout ? Compte avec lui.': 'How many descents altogether? Count with them.',
  'Le poids lourd': 'Heavy load',
  'Charge le train au maximum. Passe-t-il les quatre bosses ?':
    'Load the train to the max. Can it get over all four humps?',
  'Enlève un cube à la fois. Combien en porte-t-il sans glisser ?':
    'Take off one cube at a time. How many can it carry without slipping?',
  'Trouve la bosse la plus difficile et dis pourquoi.': 'Find the hardest hump and say why.',
  'Dans les nuages': 'In the clouds',
  'Pose du coton sous les ponts et traverse les nuages.':
    'Put cotton wool under the bridges and drive through the clouds.',
  'Il pleut ! Fais la pluie avec tes doigts.': 'It’s raining! Make the rain with your fingers.',
  'Le soleil revient. Souris au train.': 'The sun is back. Smile at the train.',
  'Le contrôleur': 'The ticket inspector',
  'Vérifie les billets avant chaque montée.': 'Check the tickets before each climb.',
  'Un voyageur a perdu son billet. Aide-le à le retrouver.':
    'A passenger has lost their ticket. Help them find it.',
  'Tout le monde a son billet. Le contrôleur dit « bon voyage ! »':
    'Everyone has a ticket. The inspector says “have a good trip!”',
  'Pont solide': 'A strong bridge',
  'Trouve la pile la plus utile. Que se passe-t-il si on la déplace ?':
    'Find the most useful pillar. What happens if you move it?',
  'Charge le train de trois cubes. Le pont tient-il encore ?':
    'Load the train with three cubes. Does the bridge still hold?',
  'Explique à quelqu’un comment placer les piles.': 'Explain to someone how to place the pillars.',
  'Par ici !': 'This way!',
  'Montre du doigt la voie que le train va prendre.': 'Point to the track the train is going to take.',
  'Le train s’est trompé ! Ramène-le sur la bonne voie.':
    'The train went the wrong way! Bring it back to the right track.',
  'Chaque train a sa place. Dis-leur bonne nuit.': 'Every train has its place. Say good night to them.',
  'Chaque chose à sa voie': 'A track for everything',
  'Une couleur de wagon par voie. Range-les toutes.': 'One wagon colour per track. Park them all.',
  'Un wagon perdu arrive, d’une autre couleur. Où va-t-il ?':
    'A lost wagon turns up, in another colour. Where does it go?',
  'Forme un train avec un wagon de chaque voie.': 'Make a train with one wagon from each track.',
  'Le grand horaire': 'The big timetable',
  'Écris l’heure de départ de trois trains et fais-les partir à temps.':
    'Write the departure times of three trains and get them off on time.',
  'Une voie ferme. Change l’horaire sans annuler de train.':
    'A track closes. Change the timetable without cancelling a train.',
  'Donne ton horaire à un autre chef. Arrive-t-il à le suivre ?':
    'Give your timetable to another stationmaster. Can they follow it?',
  'Le sable coule': 'The sand runs down',
  'Suis le train du doigt : il part d’un côté et revient de l’autre.':
    'Follow the train with your finger: it leaves on one side and comes back on the other.',
  'Le train est au milieu. Dis « top ! »': 'The train is in the middle. Say “now!”',
  'Retourne-toi, comme le sablier, et regarde de l’autre côté.':
    'Turn round, like the hourglass, and look the other way.',
  'Une minute pile': 'Exactly one minute',
  'Lance le train et ferme les yeux. Dis « stop » quand il a fait trois tours.':
    'Start the train and close your eyes. Say “stop” when it has done three laps.',
  'Recommence avec cinq tours. Écoute bien les rails !':
    'Try again with five laps. Listen carefully to the rails!',
  'À toi de lancer. L’autre ferme les yeux.': 'Your turn to start it. The other player closes their eyes.',
  'Pas en même temps': 'Not at the same time',
  'Deux trains, un seul passage au milieu. Lequel ralentit ?':
    'Two trains, one way through the middle. Which one slows down?',
  'Faites passer les trains un par un : gauche, droite, gauche, droite.':
    'Let the trains through one by one: left, right, left, right.',
  'Trouvez la vitesse qui évite tout arrêt. Tenez cinq tours.':
    'Find the speed that avoids any stops. Keep it up for five laps.',
  'La coiffeuse': 'The hairdresser',
  'Dis « croisé ! » chaque fois que le train passe sur une double courbe.':
    'Say “crossed!” every time the train goes over a double curve.',
  'Croise les bras, puis ouvre-les comme la tresse.': 'Cross your arms, then open them like the braid.',
  'La tresse est finie. Comme elle est belle !': 'The braid is done. Isn’t it lovely!',
  'Le ruban': 'The ribbon',
  'Le train livre un ruban à chaque bout de la tresse, puis revient au milieu.':
    'The train delivers a ribbon to each end of the braid, then comes back to the middle.',
  'Le ruban s’est emmêlé ! Fais un tour à l’envers pour le défaire.':
    'The ribbon is in a tangle! Do a lap backwards to undo it.',
  'Attache le ruban au dernier wagon et fais un tour d’honneur.':
    'Tie the ribbon to the last wagon and do a victory lap.',
  'Combien de fois ?': 'How many times?',
  'Combien de croisements en un tour ? Compte, puis vérifie avec le doigt.':
    'How many crossings in one lap? Count, then check with your finger.',
  'Essaie aussi dans l’autre sens. Trouves-tu le même nombre ?':
    'Try the other way too. Do you get the same number?',
  'Dessine la tresse sans lever ton crayon.': 'Draw the braid without lifting your pencil.',
  'Par le milieu': 'Through the middle',
  'Pose un doudou au milieu du circuit et va le chercher en train.':
    'Put a cuddly toy in the middle of the track and fetch it by train.',
  'Le doudou est monté. Ramène-le en faisant le grand tour.':
    'The cuddly toy is on board. Bring it back the long way round.',
  'Il est arrivé. Fais-lui un gros câlin.': 'It has arrived. Give it a big hug.',
  'Lequel est le plus court ?': 'Which is shorter?',
  'Un joueur fait le grand tour, l’autre prend le raccourci. Qui arrive en premier ?':
    'One player goes all the way round, the other takes the shortcut. Who gets there first?',
  'Celui du grand tour part en avance. Combien de secondes lui faut-il ?':
    'The long way gets a head start. How many seconds does it need?',
  'Échangez les chemins et refaites la course.': 'Swap routes and race again.',
  'Le bon virage': 'The right turn',
  'Devine de quel côté le train tourne en sortant du raccourci, puis essaie.':
    'Guess which way the train turns after the shortcut, then try it.',
  'Fais le même trajet en marche arrière. Où arrives-tu ?':
    'Do the same trip in reverse. Where do you end up?',
  'Dessine le circuit avec des flèches pour montrer les chemins possibles.':
    'Draw the track with arrows to show the possible routes.',
  'Bonne nuit, le train': 'Good night, train',
  'Pousse la locomotive jusqu’au dépôt et ferme la porte tout doucement.':
    'Push the engine to the depot and close the door very gently.',
  'Toc, toc, toc ! Frappe à la porte. Qui dort là ?': 'Knock, knock, knock! Who’s sleeping in there?',
  'La porte s’ouvre. La locomotive sort, toute contente.':
    'The door opens. Out comes the engine, very happy.',
  'Le bon garage': 'The right garage',
  'Donne une place à chaque train. Le chef dit lequel doit rentrer.':
    'Give each train a place. The boss says which one goes in.',
  'Un train refuse de dormir. Raconte-lui une petite histoire.':
    'A train doesn’t want to sleep. Tell it a little story.',
  'Ils dorment tous. Éteins la lumière du dépôt : clic !':
    'They’re all asleep. Switch off the depot light: click!',
  'Marche arrière': 'In reverse',
  'Fais entrer tout le train au dépôt en reculant, sans perdre un wagon.':
    'Back the whole train into the depot without losing a wagon.',
  'Recommence en guidant le conducteur à la voix.': 'Do it again, guiding the driver with your voice.',
  'Ressors et range le train en moins de trente secondes.':
    'Take the train out and park it again in under thirty seconds.',
  'Le coffre': 'The chest',
  'Cache un trésor entre les deux voies. Le train s’arrête pour le prendre.':
    'Hide a treasure between the two tracks. The train stops to pick it up.',
  'Ouvre le coffre. Qu’est-ce qu’il y a dedans ?': 'Open the chest. What’s inside?',
  'Le train emporte le trésor à la maison. Hourra !': 'The train takes the treasure home. Hooray!',
  'Les pirates': 'The pirates',
  'Un joueur garde l’île. L’autre passe par la voie qu’il ne regarde pas.':
    'One player guards the island. The other sneaks past on the track they aren’t watching.',
  'Le pirate a entendu un bruit ! Arrête le train.': 'The pirate heard a noise! Stop the train.',
  'Le pirate veut devenir ton ami. Partagez le trésor.':
    'The pirate wants to be your friend. Share the treasure.',
  'La carte au trésor': 'The treasure map',
  'Dessine l’île et ses deux voies, puis marque d’une croix ta cachette.':
    'Draw the island and its two tracks, then mark your hiding place with an X.',
  'Écris trois indices pour aller jusqu’à la croix.': 'Write three clues that lead to the X.',
  'Donne la carte à un autre joueur et regarde-le chercher.':
    'Give the map to another player and watch them search.',
  'Bonjour, au revoir': 'Hello, goodbye',
  'Dis bonjour au premier quai et au revoir au second.':
    'Say hello at the first platform and goodbye at the second.',
  'Une figurine attend. Fais-la monter au premier quai.':
    'A figure is waiting. Let them on at the first platform.',
  'Elle descend au second quai. Bonne journée !': 'They get off at the second platform. Have a nice day!',
  'Quai un ou quai deux ?': 'Platform one or two?',
  'Le chef annonce un quai. Le conducteur prend la bonne voie.':
    'The stationmaster calls a platform. The driver takes the right track.',
  'Le chef change d’avis au dernier moment. Arrête-toi à temps !':
    'The stationmaster changes their mind at the last moment. Stop in time!',
  'Échangez : le conducteur devient chef.': 'Swap: the driver becomes the stationmaster.',
  'La correspondance': 'The connection',
  'Deux trains arrivent ensemble. Échange leurs passagers avant le départ.':
    'Two trains arrive together. Swap their passengers before they leave.',
  'Un voyageur s’est trompé de train. Comment le ramener ?':
    'A passenger got on the wrong train. How will you bring them back?',
  'Refaites l’échange en moins de vingt secondes.': 'Do the swap again in under twenty seconds.',
  'Elle ondule': 'It wriggles',
  'Bouge comme une chenille quand le train passe dans les petits virages.':
    'Move like a caterpillar when the train goes through the little bends.',
  'La chenille s’arrête pour manger. Croque, croque !': 'The caterpillar stops to eat. Munch, munch!',
  'Elle devient papillon. Vole avec tes bras !': 'It turns into a butterfly. Fly with your arms!',
  'La feuille à croquer': 'A leaf to munch',
  'Dépose une feuille à chaque creux. La chenille les mange une par une.':
    'Put a leaf in each hollow. The caterpillar eats them one by one.',
  'La chenille a trop mangé. Elle avance tout doucement.':
    'The caterpillar ate too much. It crawls along very slowly.',
  'Elle s’endort. Invente les couleurs de son papillon.':
    'It falls asleep. Invent the colours of its butterfly.',
  'Demi ou entière ?': 'Half or whole?',
  'Trouve combien de demi-courbes font la même chose qu’une grande courbe.':
    'Find how many half curves do the same job as a large curve.',
  'Cherche les deux creux les plus éloignés. Combien de rails les séparent ?':
    'Find the two hollows furthest apart. How many rails are between them?',
  'Remplace une grande courbe par des demi-courbes et vérifie.':
    'Replace a large curve with half curves and check.',
  'Tout là-haut': 'Way up there',
  'Dis « coucou » aux bateaux quand le train passe sur le pont.':
    'Say “hello” to the boats when the train crosses the bridge.',
  'Un bateau répond. Fais « pouet ! »': 'A boat answers. Go “honk!”',
  'Le train est de l’autre côté. Applaudis !': 'The train is on the other side. Clap!',
  'Le vent souffle': 'The wind blows',
  'Souffle sur le train pendant la traversée. Il doit rester sur le pont.':
    'Blow on the train as it crosses. It has to stay on the bridge.',
  'Une tempête ! Soufflez à deux. Faut-il ralentir ?': 'A storm! Blow together. Should the train slow down?',
  'Le vent se calme. Pose un drapeau de l’autre côté du pont.':
    'The wind drops. Put a flag on the far side of the bridge.',
  'Le poids du train': 'How heavy is the train?',
  'Ajoute un cube à chaque passage. Le pont tient-il avec dix cubes ?':
    'Add a cube each time you cross. Does the bridge hold with ten cubes?',
  'Mets tous les cubes sur un seul wagon. Le train monte-t-il encore ?':
    'Put all the cubes on a single wagon. Can the train still climb?',
  'Dessine le pont et montre où il porte le plus de poids.':
    'Draw the bridge and show where it carries the most weight.',
  'Tiens-toi bien': 'Hold on tight',
  'Donne la main à un doudou pendant le virage en hauteur.':
    'Hold a cuddly toy’s hand through the high bend.',
  'Ouf, c’est passé ! Souffle un grand coup.': 'Phew, made it! Take a big breath out.',
  'Le doudou est très fier. Dis-lui bravo.': 'The cuddly toy is very proud. Tell it well done.',
  'Le photographe': 'The photographer',
  'Trouve le meilleur endroit pour voir le train de face dans le virage.':
    'Find the best spot to see the train head-on in the bend.',
  'Le train ralentit pour la photo. Dis « souriez ! »': 'The train slows down for the photo. Say “smile!”',
  'Dessine ta photo ou fais semblant de la montrer à tout le monde.':
    'Draw your photo, or pretend to show it to everyone.',
  'Au ralenti': 'Slow motion',
  'Fais passer un wagon chargé là-haut sans toucher les barrières.':
    'Take a loaded wagon up there without touching the barriers.',
  'Recommence avec un chargement plus haut. Qu’est-ce qui change ?':
    'Try again with a taller load. What changes?',
  'Écris la vitesse conseillée sur un petit panneau.': 'Write the recommended speed on a little sign.',
  'La grande tour': 'The big tower',
  'Montre la tour du doigt chaque fois que le train passe devant.':
    'Point at the tower every time the train goes past.',
  'Elle brille ! Ouvre et ferme tes mains comme des étoiles.':
    'It’s sparkling! Open and close your hands like stars.',
  'C’est l’heure du goûter. Donne un croissant pour de faux à la tour.':
    'Snack time. Give the tower a pretend croissant.',
  'Le bateau-mouche': 'The river boat',
  'Fais passer un bateau sous le pont en même temps que le train dessus.':
    'Send a boat under the bridge while the train goes over.',
  'Les voyageurs du bateau saluent ceux du train. Fais les deux voix.':
    'The boat passengers greet the train passengers. Do both voices.',
  'Tout le monde descend au pied de la tour. Dites « ouistiti ! »':
    'Everybody off at the foot of the tower. Say “cheese!”',
  'Le guide': 'The tour guide',
  'Invente trois choses à raconter aux voyageurs pendant le tour.':
    'Make up three things to tell the passengers on the way round.',
  'Un voyageur pose une question difficile. Trouve une réponse !':
    'A passenger asks a hard question. Find an answer!',
  'Dessine la carte postale de ton dimanche.': 'Draw a postcard of your Sunday.',
  'Grrr !': 'Grrr!',
  'Fais le cri du dinosaure quand le train arrive près de lui.':
    'Roar like a dinosaur when the train gets near it.',
  'Il a faim. Donne-lui des feuilles pour de faux.': 'It’s hungry. Give it some pretend leaves.',
  'Il est ton ami. Fais-lui une caresse.': 'It’s your friend. Give it a stroke.',
  'Le volcan se réveille': 'The volcano wakes up',
  'Sauve trois animaux en train avant la fin du compte à rebours.':
    'Save three animals by train before the countdown ends.',
  'La fumée arrive ! Choisis le chemin le plus sûr.': 'Here comes the smoke! Choose the safest way.',
  'Le volcan se rendort. Ramène les animaux chez eux.':
    'The volcano goes back to sleep. Take the animals home.',
  'Le pont s’écroule': 'The bridge is falling',
  'Le pont est fermé. Trouve comment faire traverser les passagers.':
    'The bridge is closed. Find a way to get the passengers across.',
  'Un dinosaure veut aider. Que peut-il porter ou tirer ?':
    'A dinosaur wants to help. What can it carry or pull?',
  'Le pont est réparé. Teste-le avec un wagon, puis avec tout le train.':
    'The bridge is mended. Test it with one wagon, then with the whole train.',
  'Charge et roule': 'Load and go',
  'Pose un cube sur le wagon au quai, puis dépose-le près de la grue.':
    'Put a cube on the wagon at the loading bay, then drop it off near the crane.',
  'Encore un cube ! Il voyage avec son copain.': 'One more cube! It’s travelling with its friend.',
  'Le quai est vide. Bon travail !': 'The loading bay is empty. Good work!',
  'La commande': 'The order',
  'Le client veut deux cubes rouges et un bleu. Prépare son train.':
    'The customer wants two red cubes and a blue one. Get their train ready.',
  'Un deuxième client veut la même chose, mais à l’envers.':
    'A second customer wants the same thing, but the other way round.',
  'Livre les deux trains et demande aux clients de vérifier.':
    'Deliver both trains and ask the customers to check.',
  'Livraison à l’heure': 'Delivered on time',
  'Charge au quai pendant que l’autre train passe. Personne ne doit attendre.':
    'Load at the bay while the other train goes by. Nobody should have to wait.',
  'Une livraison urgente arrive. Change l’ordre sans bloquer la voie.':
    'An urgent delivery comes in. Change the order without blocking the track.',
  'Compte les cubes livrés en cinq tours. Peux-tu faire mieux ?':
    'Count the cubes delivered in five laps. Can you do better?',
  'Imite la corne du bateau quand le train passe le pont.':
    'Do the ship’s horn when the train crosses the bridge.',
  'Le bateau bouge sur les vagues. Balance-toi comme lui.': 'The boat rocks on the waves. Sway like it does.',
  'Le bateau s’en va. Fais un grand au revoir.': 'The boat is leaving. Give it a big wave.',
  Embarquement: 'Boarding',
  'Le train amène les voyageurs au ferry. Fais-les monter un par un.':
    'The train brings the passengers to the ferry. Help them on one by one.',
  'Une voiture veut monter aussi. Trouve-lui une place.': 'A car wants to get on too. Find it a space.',
  'Le ferry arrive sur une île. Qui habite là ?': 'The ferry reaches an island. Who lives there?',
  'La marée': 'The tide',
  'Le ferry part dans cinq tours. Combien de voyageurs peux-tu lui amener ?':
    'The ferry leaves in five laps. How many passengers can you bring it?',
  'Un voyageur est en retard. Le ferry l’attend-il ? Votez !':
    'A passenger is late. Should the ferry wait? Take a vote!',
  'Dessine le ferry et la place de chaque voyageur.': 'Draw the ferry and where each passenger sits.',
  'Décollage !': 'Lift-off!',
  'Compte cinq, quatre, trois, deux, un, puis fais décoller la fusée.':
    'Count five, four, three, two, one, then launch the rocket.',
  'On flotte ! Bouge tout doucement les bras.': 'We’re floating! Move your arms very slowly.',
  'La fusée revient sur Terre. Atterris assis sur le tapis.':
    'The rocket comes back to Earth. Land sitting on the rug.',
  'Le ravitaillement': 'Supplies',
  'Apporte de l’eau, à manger et un doudou aux astronautes.':
    'Bring the astronauts water, food and a cuddly toy.',
  'Un astronaute a perdu sa botte dans l’espace. Retrouve-la !':
    'An astronaut lost a boot in space. Find it!',
  'La base est prête. Invente le nom de ta planète.': 'The base is ready. Invent a name for your planet.',
  'Sans un mot': 'Not a word',
  'Dans l’espace, on n’entend rien. Guide le conducteur seulement par gestes.':
    'In space you can’t hear a thing. Guide the driver using only gestures.',
  'Un nouveau geste veut dire « danger ». Choisissez-le ensemble.':
    'A new gesture means “danger”. Choose it together.',
  'Refaites le trajet avec les rôles échangés, toujours sans un mot.':
    'Do the trip again with the roles swapped, still without a word.',
  'L’avion s’envole': 'The plane takes off',
  'Écarte les bras comme un avion quand le train passe devant lui.':
    'Stretch out your arms like a plane when the train goes past it.',
  'L’avion se pose. Plie les bras et roule doucement.': 'The plane lands. Fold your arms and roll gently.',
  'Les voyageurs sont arrivés. Dis-leur bonjour !': 'The passengers have arrived. Say hello to them!',
  'Les valises': 'The suitcases',
  'Gare la voiture au parking, puis amène les valises à l’avion en train.':
    'Park the car in the car park, then take the suitcases to the plane by train.',
  'Une valise s’est perdue. Décris-la et retrouve-la.': 'A suitcase is lost. Describe it and find it.',
  'L’avion est plein. Fais l’annonce du commandant de bord.':
    'The plane is full. Make the captain’s announcement.',
  'La navette': 'The shuttle',
  'Un train attend sur la voie du milieu. Fais-le partir juste après le premier.':
    'A train is waiting on the middle track. Send it off right after the first one.',
  'L’avion est en avance. Prépare la navette deux fois plus vite.':
    'The plane is early. Get the shuttle ready twice as fast.',
  'Écris l’horaire de trois navettes et respecte-le.':
    'Write the timetable for three shuttles and stick to it.',
  'Pont ou tunnel ?': 'Bridge or tunnel?',
  'Dis « pont » ou « tunnel » avant que le train y arrive.':
    'Say “bridge” or “tunnel” before the train gets there.',
  'C’est un tunnel ! Fais l’écho : « ouh, ouh ! »': 'It’s a tunnel! Do the echo: “ooh, ooh!”',
  'La traversée est finie. Dis bravo au train.': 'The crossing is over. Tell the train well done.',
  'Les explorateurs': 'The explorers',
  'Trouve un trésor au pont levant, un au viaduc et un dans le tunnel.':
    'Find a treasure at the lifting bridge, one at the viaduct and one in the tunnel.',
  'Le pont levant est bloqué. Lève-le et baisse-le pour le réparer.':
    'The lifting bridge is stuck. Raise and lower it to fix it.',
  'Réunis les trois trésors et raconte où tu les as trouvés.':
    'Gather the three treasures and tell us where you found them.',
  'Le carnet de voyage': 'The travel journal',
  'Note ou dessine cinq choses vues pendant la traversée.':
    'Write or draw five things you saw on the crossing.',
  'Interroge un voyageur : quel endroit a-t-il préféré ?':
    'Interview a passenger: which place did they like best?',
  'Donne un titre à ton carnet et lis-le à voix haute.': 'Give your journal a title and read it aloud.',
  'Bonjour la ville': 'Hello, town',
  'Fais le tour des immeubles et dis bonjour à chaque habitant.':
    'Go round the buildings and say hello to everyone who lives there.',
  'Un immeuble s’endort. Passe devant lui sans faire de bruit.':
    'A building is falling asleep. Go past without a sound.',
  'Tout le monde se réveille ! Crie « bonjour la ville ! »': 'Everybody wakes up! Shout “hello, town!”',
  'Pompiers en route': 'Firefighters on the way',
  'Le camion doit traverser au passage à niveau. Le train le laisse passer.':
    'The truck has to cross at the level crossing. The train lets it through.',
  'Le feu est éteint. Le train ramène les pompiers chez eux.':
    'The fire is out. The train takes the firefighters home.',
  'Les habitants disent merci. Applaudissez les pompiers !':
    'The people say thank you. Clap for the firefighters!',
  'Heure de pointe': 'Rush hour',
  'Un train prend la petite voie pendant que l’autre passe sur le pont. Sans choc !':
    'One train takes the side track while the other crosses the bridge. No bumping!',
  'Échangez les voies : celui du pont passe par la petite voie.':
    'Swap tracks: the one on the bridge takes the side track.',
  'Faites trois tours chacun, puis arrêtez-vous au même moment.':
    'Do three laps each, then stop at the same moment.',
  'Attention travaux': 'Roadworks ahead',
  'Arrête le train avant les cônes. Il repart quand tu dis « travaux finis ».':
    'Stop the train before the cones. It sets off when you say “all done”.',
  'Aide les ouvriers : pousse le train tout doucement entre les cônes.':
    'Help the workers: push the train gently between the cones.',
  'La route est réparée. Fais un grand tour pour fêter ça !':
    'The road is mended. Do a big lap to celebrate!',
  'La grue au travail': 'The crane at work',
  'Charge un gravat avec la grue et livre-le de l’autre côté du circuit.':
    'Load some rubble with the crane and deliver it to the other side of the track.',
  'Encore deux gravats ! Empile-les sur le même wagon.':
    'Two more loads of rubble! Stack them on the same wagon.',
  'Le chantier est fini. Ramène les ouvriers à la maison.': 'The work is finished. Take the workers home.',
  'Déviation !': 'Diversion!',
  'La voie du haut est fermée. Fais passer le train par la voie du milieu.':
    'The top track is closed. Send the train along the middle track.',
  'La voie du haut rouvre. Alterne : un tour en haut, un tour au milieu.':
    'The top track is open again. Take turns: one lap up top, one in the middle.',
  'Écris ou dessine le panneau qui prévient les conducteurs.':
    'Write or draw the sign that warns the drivers.',
  'Prochain arrêt': 'Next stop',
  'Arrête le train devant la gare et fais monter une figurine.':
    'Stop the train at the station and let a figure get on.',
  'La figurine veut descendre. Arrête le train au même endroit.':
    'The figure wants to get off. Stop the train in the same place.',
  'Au revoir ! Fais un signe de la main et repars.': 'Goodbye! Wave and set off again.',
  'Le passage à niveau': 'The level crossing',
  'Un joueur roule en camion, l’autre en train. Qui doit attendre ?':
    'One player drives a truck, the other a train. Who has to wait?',
  'Échangez : celui qui roulait en camion conduit le train.':
    'Swap: whoever drove the truck now drives the train.',
  'Le camion livre un paquet au train. Rendez-vous au passage à niveau !':
    'The truck has a parcel for the train. Meet at the level crossing!',
  'Le tableau des départs': 'The departure board',
  'Écris trois horaires et fais partir le train à la bonne minute.':
    'Write down three times and get the train to leave at the right minute.',
  'Le train a du retard ! Annonce-le aux voyageurs comme dans une vraie gare.':
    'The train is late! Tell the passengers, like in a real station.',
  'Rattrape le retard : trouve où aller plus vite sans dérailler.':
    'Make up the lost time: find where to go faster without derailing.',
  'Plus vite, plus doux': 'Faster, slower',
  'Fais rouler le train vite dans les lignes droites et doucement dans les virages.':
    'Drive the train fast on the straights and gently round the bends.',
  'Maintenant, roule tout doucement, comme un escargot.': 'Now go very slowly, like a snail.',
  'Le train est fatigué. Arrête-le et dis-lui bravo.': 'The train is tired. Stop it and say well done.',
  'Chaque tour est un pays. Invente ce que voient les voyageurs.':
    'Every lap is a country. Make up what the passengers see.',
  'Dans un pays, tout le monde parle une drôle de langue. Dis bonjour aux gens !':
    'In one country, everyone speaks a funny language. Say hello to the people!',
  'Retour à la maison. Raconte ton pays préféré.': 'Back home. Tell us about your favourite country.',
  'Livraison express': 'Express delivery',
  'Déplace trois gravats de la grue à la gare en cinq tours.':
    'Move three loads of rubble from the crane to the station in five laps.',
  'Le client a changé d’avis : ramène un gravat à la grue.':
    'The customer changed their mind: take one load back to the crane.',
  'Refais la livraison en quatre tours. Trouve ce qui fait gagner du temps.':
    'Do the delivery again in four laps. Find what saves time.',
  'Dodo le wagon': 'Sleepy wagon',
  'Gare un wagon sur la petite voie et souhaite-lui bonne nuit.':
    'Park a wagon on the side track and wish it good night.',
  'Chut, il dort. Fais un tour sans bruit.': 'Shh, it’s asleep. Do a lap without a sound.',
  'C’est le matin ! Réveille le wagon et emmène-le en promenade.':
    'It’s morning! Wake the wagon and take it for a ride.',
  'Laisse passer': 'Let it pass',
  'Le train lent se range sur la petite voie pour laisser passer le rapide.':
    'The slow train waits on the side track to let the fast one go by.',
  'Le rapide est passé. Le train lent peut repartir.': 'The fast one has gone. The slow train can set off.',
  'Échangez les rôles : cette fois, c’est le rapide qui attend.': 'Swap roles: this time the fast one waits.',
  'Casse-tête de cheminot': 'Shunting puzzle',
  'Remets les wagons dans l’ordre en utilisant seulement la petite voie.':
    'Put the wagons back in order using only the side track.',
  'Un wagon de plus arrive. Trouve où le glisser.': 'One more wagon arrives. Find where it fits.',
  'Mélange les wagons et donne le casse-tête à quelqu’un d’autre.':
    'Mix up the wagons and give the puzzle to someone else.',
  'Le bon wagon': 'The right wagon',
  'Pose un cube sur le train. Arrive-t-il au bout du tour sans tomber ?':
    'Put a cube on the train. Does it get round without falling off?',
  'Ajoute un deuxième cube. On roule encore plus doucement !': 'Add a second cube. Go even more gently!',
  'Le train est arrivé. Décharge les cubes et fais une tour.':
    'The train has arrived. Unload the cubes and build a tower.',
  'Feu rouge au croisement': 'Traffic light at the crossing',
  'Un joueur est le feu. Le train ne passe que quand il dit « vert ».':
    'One player is the light. The train only goes when they say “green”.',
  'Le feu est en panne ! Le conducteur regarde des deux côtés avant de passer.':
    'The light is broken! The driver looks both ways before going.',
  'Échangez : le conducteur devient le feu.': 'Swap: the driver becomes the light.',
  'Deux trains, zéro choc': 'Two trains, no bumps',
  'Lancez deux trains en même temps et réglez leur allure au croisement.':
    'Start two trains together and set their speed for the crossing.',
  'Un train part à l’envers. Où faut-il ralentir maintenant ?':
    'One train goes the other way. Where do you need to slow down now?',
  'Réussissez cinq tours de suite sans vous arrêter.': 'Do five laps in a row without stopping.',
  'Coucou sous le pont': 'Peekaboo under the bridge',
  'Fais passer une petite voiture sous le pont quand le train roule dessus.':
    'Drive a little car under the bridge while the train goes over.',
  'À toi de passer sous le pont avec ta main. Coucou !':
    'Your turn to go under the bridge with your hand. Peekaboo!',
  'Le train descend la rampe. Dis « youpi ! » avec lui.':
    'The train comes down the ramp. Say “yippee!” with it.',
  'Alerte à la rivière': 'River rescue',
  'Une figurine est tombée à l’eau. Le train doit la ramener à l’arbre.':
    'A figure fell in the water. The train has to take them back to the tree.',
  'La figurine a froid. Apporte-lui une couverture en train.':
    'The figure is cold. Bring them a blanket by train.',
  'Elle va mieux. Emmène-la tout en haut pour voir la rivière.':
    'They feel better. Take them right to the top to see the river.',
  'Pont limité': 'Weight limit',
  'Combien de cubes le train peut-il porter en haut de la rampe ?':
    'How many cubes can the train carry to the top of the ramp?',
  'Essaie avec les cubes devant, puis derrière. Qu’est-ce qui change ?':
    'Try with the cubes at the front, then at the back. What changes?',
  'Écris le panneau du pont : « pas plus de … cubes ».': 'Write the bridge sign: “no more than … cubes”.',
  'Tout le monde descend': 'Everybody off',
  'Arrête le train devant la gare et dis le nom de l’arrêt.':
    'Stop the train at the station and say the name of the stop.',
  'De nouveaux voyageurs montent. Compte-les avec ton doigt.':
    'New passengers get on. Count them with your finger.',
  'Le chef siffle : tuuut ! Le train repart.':
    'The stationmaster blows the whistle: wheee! Off goes the train.',
  'La voie de garage': 'The siding',
  'Gare un wagon sur la voie du bas, puis reviens le chercher.':
    'Park a wagon on the bottom track, then come back for it.',
  'Le wagon est content. Accroche-le et emmène-le à la gare.':
    'The wagon is happy. Hook it up and take it to the station.',
  'Cette fois, gare la locomotive et laisse le wagon devant la gare.':
    'This time, park the engine and leave the wagon at the station.',
  'Le chef de gare': 'The stationmaster',
  'Un joueur annonce la voie, l’autre change l’aiguillage à temps.':
    'One player calls the track, the other changes the switch in time.',
  'Le chef parle avec des gestes. Plus un mot !': 'The stationmaster uses gestures. Not another word!',
  'Trois bonnes voies de suite et le conducteur devient chef.':
    'Three right tracks in a row and the driver becomes the stationmaster.',
  'Compte les pétales': 'Count the petals',
  'Compte chaque pétale à voix haute quand le train l’a dépassé.':
    'Count each petal out loud when the train has passed it.',
  'Une abeille se pose ! Fais « bzzz » pendant tout un tour.': 'A bee has landed! Go “bzzz” for a whole lap.',
  'La fleur s’endort. Arrête le train au bord d’un pétale.':
    'The flower falls asleep. Stop the train at the edge of a petal.',
  'Le train du marché': 'The market train',
  'Pose un aliment de dînette dans chaque pétale. Le train ramasse tout.':
    'Put some toy food in each petal. The train picks it all up.',
  'Un client a faim. Demande-lui ce qu’il veut et livre-le.':
    'A customer is hungry. Ask what they want and deliver it.',
  'Le marché ferme. Prépare un repas avec ce qui reste.':
    'The market is closing. Make a meal with what’s left.',
  'À reculons': 'Backwards',
  'Fais le tour complet en marche arrière, sans dérailler.': 'Do a full lap in reverse without derailing.',
  'Recommence avec un cube sur le dernier wagon.': 'Try again with a cube on the last wagon.',
  'Trouve le pétale le plus difficile et explique pourquoi.': 'Find the hardest petal and explain why.',
  'Il est où ?': 'Where is it?',
  'Le train entre dans le tunnel. Crie son nom quand il ressort.':
    'The train goes into the tunnel. Shout its name when it comes out.',
  'Le train se cache dans le tunnel. Compte : un, deux, trois !':
    'The train is hiding in the tunnel. Count: one, two, three!',
  'Il sort ! Fais-lui un câlin.': 'Here it comes! Give it a hug.',
  'Passager secret': 'Secret passenger',
  'Cache une figurine dans le tunnel. L’autre devine qui c’est.':
    'Hide a figure in the tunnel. The other player guesses who it is.',
  'Trop facile ? Donne trois indices, un par tour.': 'Too easy? Give three clues, one per lap.',
  'Le passager se montre. Fais-lui faire un tour d’honneur.':
    'The passenger appears. Take them on a victory lap.',
  'Contre la montre': 'Against the clock',
  'Trois tours en comptant à voix haute. Peux-tu battre ton score ?':
    'Three laps, counting out loud. Can you beat your score?',
  'Fais deviner ton temps à quelqu’un avant de repartir.':
    'Get someone to guess your time before you go again.',
  'Fais trois tours très lents. Combien de secondes en plus ?':
    'Do three very slow laps. How many extra seconds?',
  'Le tour du propriétaire': 'The grand tour',
  'Suis la voie avec ton doigt, puis lance le train pour l’inauguration.':
    'Follow the track with your finger, then start the train for the grand opening.',
  'Ton train a un nom. Lequel ? Dis-le-lui à l’oreille.':
    'Your train has a name. What is it? Whisper it in its ear.',
  'C’est toi qui l’as construit ! Applaudis très fort.': 'You built this! Clap really loudly.',
  'Baptise les lieux': 'Name the places',
  'Donne un nom à trois endroits du circuit et annonce chaque arrêt.':
    'Name three places on the track and call out each stop.',
  'Un voyageur s’est perdu. Aide-le à trouver le bon arrêt.':
    'A passenger is lost. Help them find the right stop.',
  'Fais visiter ton circuit à quelqu’un, arrêt par arrêt.': 'Show someone round your track, stop by stop.',
  'Ingénieur en chef': 'Chief engineer',
  'Change un seul rail de place. Le circuit se referme-t-il encore ?':
    'Move just one rail. Does the track still close up?',
  'Ajoute ou enlève un rail. Qu’est-ce que ça change pour le train ?':
    'Add or remove a rail. What does it change for the train?',
  'Donne un défi à un autre constructeur avec les mêmes pièces.':
    'Set another builder a challenge with the same pieces.',
} satisfies Dictionnaire;
