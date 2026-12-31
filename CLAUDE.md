# Sainte-Ode en 3D — consignes pour Claude Code

Carte 3D interactive de la commune de Sainte-Ode (province de Luxembourg, Belgique), créée par
Nicolas Dermine (NDdigitalconnect, rattaché à l'EPN de Sainte-Ode).
Site : https://lepoint2023-hue.github.io/Sainte-3D/ (GitHub Pages, branche principale).

## Règles de travail avec Nicolas
- Répondre en **français**, court et concret. Nombres belges : « septante », « nonante ».
- Il travaille souvent depuis son téléphone : résumer le résultat, pas les étapes.
- **Sa voix enregistrée pour TOUS les textes parlés**, dans les 4 langues. La voix du téléphone
  (speechSynthesis) n'est qu'un secours : chaque nouveau texte parlé doit être ajouté au kit de voix.
- Rigueur historique : ne jamais inventer un combat, une unité, une date ou une destruction.
  Si c'est incertain, le dire dans le texte (« selon une source locale », « aurait »).
  Tous les villages n'ont pas connu de combats : distinguer passage, occupation, combats.
- Le texte parle de « la commune de Sainte-Ode » : il n'y a **pas de village** de Sainte-Ode.
- Pas de prix en ligne. Mail public : nddigitalconnect@gmail.com (jamais l'adresse personnelle).
- Saint-Hubert (dépôt séparé) est en pause.

## Structure du projet
- `index.html` : toute l'application (three.js r128 + OrbitControls, un seul gros `<script>`).
- `tillet.json` : terrain, routes, bâtiments, grille (`grid` : x0 -8250, y0 -5925, pas 25 m).
  Coordonnées locales en mètres : x = est, y = nord, origine lat 50.0095 / lon 5.53
  (x = Δlon·71540, y = Δlat·110574). En three.js : position (x, Y(x,y), -y).
- `lieux.json` : points d'intérêt (villages, patrimoine…). `tours_stops.js` / `VSTOPS` dans
  index.html : haltes des circuits (dont le circuit de guerre).
- `i18n.json` : traductions `{"t": {"texte FR": ["EN", "NL", "DE"]}}`. La clé est le texte
  français exact (apostrophes typographiques ’ comprises). Fonction `t()` dans index.html.
- `voix/` : voix de Nicolas. `voix/<id>.mp3` (FR) et `voix/en|nl|de/<id>.mp3`.
  `voix/index.json` = liste des id disponibles par langue.
- `clips/` : petites vidéos de reconstitution (voir plus bas).
- `hd/` : dalles photo aérienne HD. `sw.js` : service worker (cache).
- `tools/` : scripts de préparation (i18n, arbres, etc.).

## Les voix
- Dans la carte : `voxPlay(texte, fin)` calcule `VOXH(frSpeak(texte))` (FR) ou `VOXH(texte)`
  (autres langues) et joue le mp3 s'il existe ; sinon `ttsSay` (voix du téléphone).
  `VOXH` = hash FNV-1a 32 bits du texte, en base 36.
- Kit de génération sur le PC : `%USERPROFILE%\Desktop\Voix_carte3D`
  - `textes_sainte-ode.json` (FR) et `textes_sainte-ode_en|nl|de.json` :
    entrées `{id, kind, ref, texte}`. `id` = hash du texte **tel que la carte le calcule** ;
    `texte` = version à prononcer (nombres en lettres ; en anglais/allemand, dates en ordinaux).
  - `generer_voix.py` (Chatterbox, voix clonée `ma_voix.wav`) : génère seulement les mp3
    manquants dans `voix\sainte-ode\` (`\en`, `\nl`, `\de`). Options : `--langue en|nl|de`,
    `--mot <mot>` pour régénérer les textes qui contiennent ce mot.
  - `prononciation.txt` : remplacements FR (Barracuda = Barakouda, Patton = Patone,
    Libin = Libain, Glider = Glaïdeur, Airborne Medical Company = compagnie médicale aéroportée…).
  - Fichiers `NN_*.bat` : un par lot de voix (le dernier : `36_refaire_nl_bataille.bat`).
  Avec Claude Code sur le PC, on peut lancer `generer_voix.py` directement (venv du dossier).
- Pour ajouter des voix à la carte :
  1. vérifier chaque mp3 (durée / nombre de caractères entre 40 et 115 ms par caractère,
     sinon la voix a déraillé : la régénérer) ;
  2. copier dans `voix/` (ou `voix/<langue>/`) ;
  3. ajouter les id dans `voix/index.json` ;
  4. changer le paramètre `?v=` de `voix/index.json` dans index.html (cache).
- Une voix refaite garde le même id : ajouter son id dans la table `VOXV` de `voxPlay`
  (paramètre `?v=2`) pour éviter l'ancienne version en cache.

## La carte animée de la bataille (`fmStart`)
- `FMS` : les étapes du récit `{d: date, x: texte, z: zone, c: [x, y, distance, élévation],
  v: [lieux montrés], a: [flèches], u: [unités FMU(...)], fx: [explosions], vid: 'clip'}`.
- `FMZ` : zones allemandes (ligne de front `F`, points de fermeture `C`) ; `FMN()` pour les
  zones fermées vers le nord (interpolées entre étapes).
- `FMPX` : lieux hors de la liste des villages (Bastogne, Saint-Hubert, Barrière Hinck…).
- Unités : chars, fantassins, camions et canons, avec une pastille (bleue étoile = américains,
  grise croix = allemands). Couleurs : Allemands gris, Américains bleu, front rouge.
- Chaque étape : voix, puis vidéo en grand écran s'il y en a une (`filmShow`), puis étape suivante sans attente
  (`fmGo`). Boutons précédent, pause, suivant ; clavier : flèches, espace, Échap.
- `vid: 'nom'` passe `clips/nom.mp4` en grand écran après la voix. Titres, galerie (« Découverte ») et vignettes
  `clips/nom.webp` : liste `FILMS`.
  Clips faits : offensive, hinck, pilonnage, menil, barracuda, houmont, tillet, panthers, reconstruction (orban manque)
  (créés par Nicolas avec ComfyUI + LTX-2.5 ; prompts dans
  `Voix_carte3D\reconstitutions\LISEZMOI_reconstitutions.txt`). Les recompresser en H.264
  1280×720, sans son, moins de 8 Mo.
- Sources principales du tracé : chronologie de la bataille (US Army), rapport du 346th Infantry
  (janvier 1945), histoires de la 87th, 17th Airborne, 11th Armored, 761st Tank Battalion.

## Légèreté (à préserver)
- Au démarrage : environ 4,3 Mo. Les images de personnages passent par `lazyTex()` (chargées quand on les
  voit, ou à l'ouverture du menu « Déplacement ») ; `ortho.jpg` par `orthoGet()` (menu « Affichage »).
- Images de `img/` en WebP sans perte. `forest.png`, `ligneux.png` et `canopy.png` contiennent des données :
  ne pas les convertir.
- Ombres recalculées 5 fois par seconde (`shadowStep`), pas à chaque image.
- `sw.js` : un fichier en cache n'est revérifié qu'une fois par jour.

## Le château Orban (`orbanBuild`)
- Démoli en 1946 : affiché seulement aux arrêts `*_orban` des circuits et à son étape de la carte animée.
- Forme d'après une carte postale (vers 1925). Emplacement (-1335, 6913) d'après la carte du Dépôt de la
  Guerre 1865-1880, avec des traces au relief LiDAR. Orientation, profondeur et dépendances : estimées.

## Films montés (45 à 52 s chacun)
- Demande validée : montage de cinéma en plusieurs plans, les deux camps, grand froid, violence et sang
  visibles (visages, morts, neige tachée), mais pas de gros plan sur des corps déchiquetés : des enfants
  utilisent la carte. Un avertissement s'affiche avant l'animation et dans la galerie : le garder.
- Le visage du sergent Shoup n'est jamais montré ; au camp médical, les infirmiers ne ripostent pas ;
  l'équipage des Black Panthers est noir ; la cave de Ménil est une vieille voûte sans fenêtre.
- Scripts dans `Desktop/Voix_carte3D/reconstitutions/` : `films.py` (textes des plans, fabrique les flux
  `reco_films_*.json`), `outils_films.py` (`img` et `vid` : planches de contrôle ; `film nom` : montage ;
  listes `M` = ordre des plans, `DU` = coupes), `poser.py` (copie dans `clips/` et vignette).
- Dans un texte d'image, ne jamais écrire « sans fenêtre » : le mot fait apparaître une fenêtre.
  Décrire plutôt « fermé de tous côtés par la roche ». Les plans vus de dos donnent les meilleurs résultats.
- Regarder chaque plan image par image : les fins de plan dérapent souvent, les couper.
- Son : `son.py film...` remet le son d'origine des plans sur le montage (volumes équilibrés, passages doux),
  à relancer après chaque montage. Lecteur : `filmSon` (choix gardé), `filmPlay` (repart muet si refusé).
- Quand un clip change, augmenter son `?v=` (3 endroits). `sw.js` remplace alors l'ancienne version en cache.

## Vidéos longues (15 s)
- Flux `reco_long_*.json` : durée 15, environ 3 min 20 par vidéo. La caméra doit rester sur la scène de
  l'image de départ (lent rapprochement) : si elle s'en éloigne, l'IA invente des maisons et des corps faux.
- Scènes de guerre (`reco_guerre1.json`, `reco_guerre2.json`) : personnages vus de dos ou de loin, pas de sang,
  soldats et uniformes conformes aux textes. Infirmiers sans armes ; équipages du 761st Tank Battalion noirs.
- Chars : l'IA ne dessine pas un Sherman exact. Les vues de face, chenilles dans la neige, sont les plus fidèles.
- Montages (fondu de 0,5 s) : hinck = attaque + reddition ; tillet = village + sergent Shoup ;
  panthers = tir + vue de face. Changer le `?v=` des clips dans `filmUrl`, `filmGal` et `fmOffer` quand ils changent.

## Cadrage de la carte animée
- `fmFit()` place la caméra pour que tous les lieux de l'étape tiennent dans la zone libre (`fmRect()`), sur
  ordinateur comme sur téléphone. Réglages possibles par étape : `pts`, `near`, `el`, `ang`.
- Accès : carte dans « Découverte » (`fmOffer`), circuit de la guerre, fiches des lieux de mémoire.

## Textures
- Tout est dessiné par le code (aucune image à charger) : `wallTex`, `slates`, `plankTex`, `roadTex`, `flatTex`,
  avec le grain commun `grit()` ; toiles deux fois plus fines sur ordinateur (`hcv`).
- Sol : `addDetail` (herbe de près) ; feuillage : `leafMat` ; herbes hautes autour du promeneur : `tuftStep`.

## Avant chaque mise en ligne
1. Vérifier la syntaxe du script :
   extraire le plus grand bloc `<script>` d'index.html dans un fichier .js et lancer `node --check`.
2. Si un texte change : mettre à jour `i18n.json` (EN/NL/DE) et changer le `?v=` de `i18n.json`
   dans index.html ; ajouter les textes au kit de voix.
3. Tester dans le navigateur : circuits, fonds de carte (Plan, Photo, 1777, LiDAR, comparaison),
   carte animée, chasse LiDAR, mode nuit, langues, et un écran de téléphone en portrait.
4. Commit en français, puis `git push`.

## Générer des vidéos avec Tectonic (ComfyUI Desktop sur le PC)
- Modèles : `Z-Image Turbo` (image, 8 étapes, cfg 1) et `LTX-2.5` (image vers vidéo, sous-graphe
  « Image to Video (LTX-2.5) »). Dossier partagé : `%USERPROFILE%\AppData\Local\Comfy-Desktop\ComfyUI-Shared`
  (`input`, `output`, `models`). Workflows enregistrés : `%USERPROFILE%\Desktop\ComfyUI\ComfyUI\user\default\workflows`.
- Le serveur écoute sur 127.0.0.1:8188 mais refuse les requêtes qui ne viennent pas de l'application :
  écrire un fichier workflow .json dans le dossier des workflows, l'ouvrir dans Comfy Desktop
  (panneau « Flux de travail », bouton Rafraîchir) puis cliquer « Exécuter ».
- Dans un workflow .json, modifier `widgets_values` ET `widgets_values_named` (sinon l'application
  garde les anciennes valeurs).
- Workflows déjà prêts : `reco_images.json` (images), `reco_videos.json` (7 vidéos, 7 s, 1280×720,
  environ 3 minutes par vidéo). Images de départ : `input\reco_<nom>.png`.
- Ensuite : recompresser en H.264 sans son (`-crf 25`), 1280×720, dans `clips/<nom>.mp4`.

## En attente
- Clip du château Orban : attendre une photo d'époque (carte postale) comme image de départ.
- Photos de Dead Man's Ridge (caporal McNulty à la grotte de Brul, infirmiers et veau) : à recevoir.
- Château Orban : vérifier à quelle date il a servi de quartier général (la vallée de l'Ourthe
  n'est libérée que le 12 janvier 1945).
- L'artefact Claude de la carte est plein (512 fichiers) : les nouvelles voix et les clips ne sont
  que sur le site GitHub.

## Deux premières étapes de la carte animée
- `scn:'commune'` (limite, Ourthe, villages qui apparaissent) et `scn:'repos'` (bivouac américain puis village au crépuscule) : `fmScnStart` / `fmScn` / `FMB2`. Zones et ligne de front y sont masquées (rien n'a commencé). Caméra fixe par `cam`, seconde vue par `alt`.
- Le bivouac est une évocation (étiquette « Scène évoquée ») : aucun campement précis n'est attesté à cet endroit.

## Notes du 28 décembre 2026
- Cartes anciennes et LiDAR (`oldBox`) : toujours demander les images au serveur du SPW en EPSG:3857 avec la hauteur recalculée. En 4326, il agrandit l'emprise et l'image arrive écrasée (cartes décalées).
- `demeures.js` : monuments détaillés, dont `ode` (Maison d'Ode) et `cabane` (cabane, sauna, ruisseau, étangs du plan PICC). Fins de ligne Windows à garder. Changer `DEMV` à chaque modification. Feuillages : table `FEU` (bouleau, aulne, hêtre, chêne, saule, buis). La place du sauna, du ruisseau et des arbres est approchée (cachés sous les arbres sur la photo aérienne).
- Étang de Tillet et sa cinématique du banc : seulement sur le plan 3D (`lacOK()`), jamais sur la photo, le LiDAR ou les cartes anciennes.
- Quand le relief change (vue du ciel ou à pied), les monuments détaillés sont refaits : sinon un clocher reste en l'air.
- Explosions des films : jamais de gerbe en étoile. `gx.py` crée de vrais panaches irréguliers, `gx5.py` les incruste derrière les soldats, `gx6.py` anime. Un camion ou un char touché reste au sol, à sa place ; l'obus arrive dessus.

## Animations en volume et reportage (28 décembre 2026)
- `vivant.js` : personnages et animaux articulés (`VIV`, un seul objet par troupe) et scènes animées (`SCN` : promeneurs, animaux, meute de loups, camp scout, parc). Remplace les anciens modèles en boîtes. Changer son `?v=` à chaque modification.
- `guerre3d.js` : reportage en 3D du récit de guerre (`?reportage`). Chaque plan de `SEQ` commence à une phrase (`ph`, avec part de phrase possible). Le texte long est dans `FMS[..].xl`, une voix par texte. `CU` (place des plans dans les films) est écrit par le script `coupes.py`, jamais à la main.
- Vues du ciel du reportage : la ligne de front (rideau de feu, tirs, fumées, nuages) est dessinée par `frontInit` / `frontLigne` / `frontPas`. À garder dans chaque chapitre. Un front situé au bord du relief est ramené un peu à l'intérieur (`dedans`). Sur téléphone, la caméra recule (`cam`).
- Sol du parc : pavés et brins d'herbe ajoutés de près par `detailParc`. Aucun arbre à moins de 10 m d'un rail bas.

## Nouveau chantier (30 décembre 2026) : mémoire des deux guerres
- Dossier de Nicolas : « Dossier_historique_Sainte-Ode_1914-1945.docx » (à redemander).
- Plan validé en cours : courtes vidéos (15-20 s) avec sa voix, haltes aux monuments et tombes
  (Tillet, Rechrival, Amberloup, Magerotte) + zone du largage. Pas de reportage 1914-1918 complet
  (aucun fait local attesté pour l'instant).
- Vidéo 1 « Mongoose 2 » : Whitley Z9131 MA-Q du 161e Squadron, nuit du 24 au 25/9/1942, six
  conteneurs « selon un inventaire des missions » (seule source : compilation « History of WWII
  infiltrations ») au sud de Sainte-Ode ; chute à Sévigny-Waleppe ; Sgt Ronald Eden Franklin tué
  (vérifié CWGC, rangée 3 tombe 19 ; rafweb se trompe avec Coldicott, qui était au 61 Sqn).
  Texte voix : « Nuit du vingt-quatre au vingt-cinq septembre 1942. Un bombardier britannique du
  161e escadron, une unité secrète, survole la forêt au sud de Sainte-Ode. Selon un inventaire des
  missions, il largue six conteneurs destinés à la Résistance. Sur le chemin du retour, l'avion
  s'écrase en France. Le sergent Ronald Franklin y perd la vie. »
  Image : nuit, clair de lune, bimoteur Whitley vu de loin au-dessus de la forêt, six parachutes
  avec conteneurs cylindriques, aucun personnage.
- Autres vidéos prévues : occupation 1940-44 (réquisitions, scène générale) ; mai 1940 (Mignon,
  Lutgen, Meinguet — Meinguet mort d'un accident) ; août 1914 fort de Cognelée (Richelle, Hatert) ;
  déportés 1916-18 (monument d'Amberloup).
- À chercher : volumes Schmitz et Nieuwland (invasion 1914, provinces de Namur et Luxembourg,
  bel-memorial.org/books et archive.org) pour Amberloup, Tillet, Lavacherie.
- Piste 1914 à vérifier : la cavalerie française (corps Sordet) traverse l'Ardenne belge du 6 au
  15 août 1914 ; un historique de régiment la place à La Roche le 9 août 1914. Chercher si elle
  est passée par Amberloup/Tillet (historiques des régiments sur Gallica, JMO sur Mémoire des hommes).
  Le PDF tome VII de bel-memorial.org refuse WebFetch : passer par archive.org (documentspourser…).
- Résultat (30/12) : JMO du 23e Dragons (corps Sordet, ancestramil.fr) : un escadron envoyé sur
  Bastogne le 6 août 1914 (par Bouillon et Recogne), un autre en reconnaissance sur Saint-Hubert le
  13 août. Aucun nom de village de Sainte-Ode dans les 100 000 premiers caractères (lire la suite,
  offset 100000). Historique du 30e Dragons (Gallica) : routes Neufchâteau–Bastogne. Donc :
  patrouilles françaises AUTOUR de la commune, passage chez nous NON attesté.

## Haltes « mémoire 1940-1945 » (30 décembre 2026)
- Circuit de la guerre : `m_mai40`, `m_occup`, `m_mongoose`, `o_cloche` et `t_pont` ont leur film (`vid` dans `VSTOPS`, clips
  `m_*`, sans son) et leur scène 3D (`MEMB`, `memStep`, `memVue`), visible seulement à l'arrêt du circuit.
- Évocations signalées comme telles à l'écran : plaque « Hommage virtuel », texte de l'affiche illisible, « Zone approximative »,
  « emplacement à confirmer » pour le pont. Garder ces étiquettes. Pas de neige en mai 1940 ni en septembre 1942.
- Pont du tram : l'ancien tracé croise ici la Mâle-Racine, pas l'Ourthe occidentale (à 450 m). À vérifier sur le terrain.
- Hubert Lutgen : sa tombe est au cimetière de Houmont selon TracesOfWar (le dossier dit Tillet). À vérifier.
- Films (règles de Nicolas) : niveau film à gros budget, plusieurs plans bien montés (20 à 40 s). Boue et crasse sur les hommes et
  le matériel, tension, jamais plusieurs personnages avec le même geste. Une explosion projette terre, pierres et fumée sale, peu
  de flammes. Les tirs partent du bout du canon. Un pont détruit = tablier tombé, gravats, culée écroulée, jamais de tiges en
  figure géométrique ni de V.
- Films `m_*` refaits ainsi : `cinema.py` et `boue.py` (images), `corr*.py` (casques, lieu intact avant l'explosion : le modèle vidéo
  fait l'explosion mieux que le modèle d'image), `monter_cinema.py planche|film` (montage, étalonnage, grain, miniature).
- Outils (`Voix_carte3D/reconstitutions/`) : `memoire.py img|vid`, puis `whitley.py pose nom:durée` (coupe, compresse, vignette).
  L'IA dessine un Lancaster à la place du Whitley : la silhouette exacte est incrustée par `whitley.py`.
- Caméra d'une halte (`vue` dans `MEMB`) : `loin` = départ en vue d'ensemble puis zoom lent ; `puis` = recul en cours de voix (`p` = part de la voix, `eau:1` allume les cours d'eau).
  `VULOIN` = haltes vues de plus loin. Tentes et véhicules : `G3.objet(THREE,'tente'|'amb'|'gmc'|'jeep',longueur)` (guerre3d.js), chars à l'échelle .3 (`wpChar`).
  Sprimont : le pont est posé sur le Laval, rue d'Orreux ; la route actuelle est découpée par `clippingPlanes` (cloner toute matière partagée, sinon elle est découpée aussi).
- « Qu'est-ce que je vois ? » (bouton 👁, ne pas le déplacer) : portée 200 m / 500 m / 2 km / tout (`arR`), direction calculée avec les trois angles du téléphone (`arOri`),
  distance prise sur la carte (`arVise` : premier bâtiment, sinon le sol). Essai sans téléphone : simuler `deviceorientationabsolute` et la position.
- `livre-dor/worker.js` reconnaît la page promo (alerte ntfy) : à redéployer à la main sur Cloudflare après chaque changement.
- Voix : la durée ne suffit pas à repérer une phrase avalée. `Voix_carte3D/refaire_controle.py --langue xx id…` refait une voix
  phrase par phrase en la réécoutant (Whisper) et recommence les morceaux ratés.
