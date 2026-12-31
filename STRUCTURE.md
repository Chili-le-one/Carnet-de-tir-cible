# Carnet de Tir Cible — où se trouve quoi

Aucun fichier n'a besoin d'être compilé : on met tout le dossier en ligne tel quel.

## Fichiers
| Fichier | Contenu | Taille |
|---|---|---|
| `index.html` | Structure des pages et des fenêtres (textes en français) | 27 Ko |
| `style.css` | Mise en page et saisie rapide | 20 Ko |
| `themes.css` | Couleurs des thèmes | 2 Ko |
| `i18n.js` | Traduction anglaise (dictionnaire) | 41 Ko |
| `sw.js` | Mode hors ligne et mises à jour | 2 Ko |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Installation sur l'écran d'accueil | |

## Dossier `js/` (la logique, un fichier par rôle)
| Fichier | Contenu | Taille |
|---|---|---|
| `core.js` | Constantes (dont `KEYS`), utilitaires, règles de score (dont règle de la flèche sur la ligne), volées d'essai, état, séances | 15 Ko |
| `saisie.js` | Saisie des flèches (essais, numéro de flèche), cible tactile, page Saisie, modification d'une flèche, nouvelle séance, modèles, saisie rapide | 21 Ko |
| `outils.js` | Notes de séance, écran allumé, minuteur, loupe | 9 Ko |
| `bilan.js` | Bilan de séance, aide au viseur, image partagée, impression | 14 Ko |
| `stats.js` | Onglet Stats : filtres, objectif, records, régularité, numéros de flèches, volume, bilan du mois, comparaison de périodes | 30 Ko |
| `cartes.js` | Onglet Stats : carte des impacts (densité en échelle de chaleur sur blason grisé, points), ellipse, cartographie par volée, comparaison de deux volées | 17 Ko |
| `medailles.js` | Médailles (~135, 5 niveaux) : `medalMetrics()`, `medalList()`, `medalCheck()` (félicitation unique), `renderMedals()` (carte de l'onglet Stats) | 11 Ko |
| `accueil.js` | Écran d'accueil : `renderHome()` (semaine, prochaine médaille) | 2 Ko |
| `historique.js` | Onglet Historique : liste, fenêtre du bas des actions (`sheetOpen()`, `histSheet()`), calendrier, volumes de flèches sans score (`volumes()`, `volAdd`, `volDel`, `mergeVolumes`) | 12 Ko |
| `concours.js` | Saisie d'un score de concours sans la cible : score final seul (`s.manual`) ou toutes les flèches au clavier | 7 Ko |
| `sauvegarde.js` | Rappel, export/import (séances + fiches + volumes), copies automatiques, partage | 12 Ko |
| `qr.js` | Générateur de QR code (hors ligne) et fenêtre « QR code de l'application » | 8 Ko |
| `reglages.js` | Réglages : profil, préférences, matériel | 3 Ko |
| `fiches.js` | Fiches de réglage par arc : variantes datées, choix à la nouvelle séance, fusion à l'import | 8 Ko |
| `ordre.js` | Version et ordre des blocs (mode Disposition) | 4 Ko |
| `actions.js` | Navigation entre onglets et table des boutons | 6 Ko |
| `ui.js` | Bouton « i » (explications `.hint` d'une carte), sous-onglets des Stats, pages des Réglages | 3 Ko |
| `events.js` | Écouteurs d'événements | 5 Ko |
| `main.js` | Démarrage | 2 Ko |
| `nature.js` | Tir nature (entraînement) : saisie et historique, clé `carnet_tir_nature`, chargé après `events.js` |

Les fichiers de `js/` sont des scripts classiques : ils partagent leurs variables et doivent rester dans l'ordre d'`index.html`.

## Pour une mise à jour
- **Numéro de version affiché** : `APP_VERSION` dans `js/actions.js`.
- **Après toute modification** : changer le numéro `carnet-tir-cible-vXX` dans `sw.js`, sinon le téléphone peut garder l'ancienne version.
- **Un nouveau texte à l'écran** : l'ajouter aussi dans `i18n.js` pour l'anglais.
- **Dans une demande, indiquer le ou les fichiers concernés** : seuls ceux-là sont relus et renvoyés.

## Historique des versions
- **v47 (22 déc. 2026)** : page « Mon profil » (`data-set="profil"`) avec fiches et changements (`variant.change` → `KEYS.gear`, `arrowsSince()` dans `js/reglages.js`).
- **v46 (22 déc. 2026)** : tendance (`rolling()` dans `js/stats.js`, `straight()` dans `js/graphes.js`) ; accueil : `renderContest()`, `renderYear()` dans `js/accueil.js`.
- **v40 (13 déc. 2026)** : `js/graphes.js` (`renderGraphs()`, carte `#graphs-card`) ; traductions médailles et concours.
- **v39 (9 déc. 2026)** : carte de densité plus visible et fenêtre du bas. Carte des impacts (`renderImpactMap`, `js/cartes.js`) : en vue Densité, `heatImage()` calcule la densité (noyau gaussien, `heatGrid()`) et la dessine dans un canvas (image PNG `data:` insérée dans le SVG) avec l'échelle `HEAT_STOPS` (jaune, orange, rouge, bordeaux ; transparent sans impact) ; `grayFace()` grise le blason ; les anneaux sont retracés par-dessus ; légende `.dens-legend` générée par `heatLegend()`. Sans canvas, repli sur l'ancien rendu en taches floues. La vue Points est inchangée. Historique (`js/historique.js`) : la carte de séance porte `data-action="hist-sheet"` (plus de boutons dedans) ; `histSheet(id)` appelle `sheetOpen(titre, actions)`, qui remplit `#dlg-act` (`index.html`, classe `.actsheet`, éléments `#act-title` et `#act-list`) ; toucher un bouton ferme le panneau puis lance son action. Attention : les noms `sheet`, `#sheet-list` et `dlg-sheet` appartiennent déjà aux fiches de réglage, d'où le préfixe `act`. Fichiers modifiés : `index.html`, `style.css`, `i18n.js`, `sw.js`, `js/cartes.js`, `js/historique.js`, `js/actions.js`, `STRUCTURE.md`, `CHANGELOG.md`.
- **v38 (7 déc. 2026)** : plus de tiroirs. Stats : sous-onglets (`#stats-subs`, `statsSub()` dans `js/ui.js`) ; chaque bloc porte `data-grp` (resume, records, cibles, suivi, medailles) et reçoit `.sub-off` s'il n'est pas dans la section choisie. Historique : bascule Liste / Calendrier (`histView()` dans `js/historique.js`). Réglages : menu `#set-home` + pages `.set-sec[data-set]` (`setOpen()` dans `js/ui.js`, actions `set-open` et `set-back`). Les cartes repliables de Stats et leur code (`foldable`, `folded`) sont supprimés. Fichiers modifiés : `index.html`, `style.css`, `themes.css`, `i18n.js`, `sw.js`, `js/ui.js`, `js/actions.js`, `js/historique.js`, `js/medailles.js`, `js/saisie.js`, `STRUCTURE.md`, `CHANGELOG.md`.
- **v37 (2 déc. 2026)** : médailles. Nouvelle carte « Médailles » dans l'onglet Stats (`#medals-card`, `data-ord="medailles"`, hors filtres) : ~135 médailles en familles à paliers progressifs (flèches, séances, jours, semaines d'affilée, séries dans le bleu/rouge/jaune, volée à X %, moyenne de séance, records battus, distances, concours, défis…), niveaux bronze à diamant selon la place du palier. Elles ne sont jamais enregistrées : `js/medailles.js` les recalcule depuis les séances, les volumes et `KEYS.contests` (donc rétroactives). Seule la liste des médailles déjà annoncées est gardée (`carnet_tir_medailles_vues`) : toast « Nouvelle médaille » en fin de séance (`finishSession`) ou à l'ouverture des Stats ; au tout premier passage, un seul toast récapitulatif. Fichiers touchés : `js/medailles.js` (nouveau), `js/stats.js` (`renderMedals()` dans `renderStats`), `js/saisie.js` (`medalCheck()`), `js/ordre.js` (libellé), `index.html`, `style.css`, `sw.js`. Aussi en v37 : quarantaine des séances. `loadSessions()` et `loadUnfinished()` (`js/core.js`) ne perdent plus une séance rejetée par `isValidSession` ni un stockage JSON illisible : copie dans `KEYS.rejected` (`carnet_tir_rejetees`, 50 entrées au plus) via `quarantine()`, avec un message. Réglages > Sauvegarde : ligne « N séances ignorées » (visible seulement s'il y en a) avec Exporter (fichier JSON `{ app, rejected }`) et Vider (`renderRejected`, `exportRejected`, `clearRejected` dans `js/sauvegarde.js`, appelés par `renderCopies()` ; boutons liés par `onclick`, sans passer par la table d'actions). L'effacement total vide aussi cette liste. Le blason « 120 cm » devient 122 cm (taille réelle) : `fixTarget()` et `migrateTargets()` dans `js/core.js` convertissent séances, sauvegardes, copies, modèles et dernière configuration au chargement. Fichiers modifiés : `index.html`, `js/core.js`, `js/sauvegarde.js`, `js/actions.js` (APP_VERSION), `sw.js`, `STRUCTURE.md`, `CHANGELOG.md`.
- **v36 (28 nov. 2026)** : la mire de la cible (`renderPending`, `js/saisie.js`) montre, en plus de la croix, un cercle fin au diamètre réel de la flèche (`face().arrowU`, fiche de réglage) à la place de l'ancien cercle en pointillés ; la loupe affiche le même cercle à son échelle (`.lp-c`, `js/outils.js`, `style.css`). Sans diamètre de flèche, aucun cercle. Fichiers modifiés : `js/saisie.js`, `js/outils.js`, `style.css`, `js/actions.js`, `sw.js`.
- **v35 (13 nov. 2026)** : bandeau « Nouvelle version disponible » (`#update-banner`, affiché par `controllerchange` dans `main.js` si l'appli avait déjà un service worker ; recherche de mise à jour au retour au premier plan ; bouton `reload-app`). Nouvelles icônes des onglets (`tab-saisie`, `tab-stats`, `tab-histo`, `tab-reglages` dans `ICONS`, `core.js`). Stats : carte Objectif repliée par défaut, lignes repliables plus nettes. Traduction anglaise des textes des volumes, du mode simple, du bandeau et du thème Épuré (`i18n.js`). Fichiers modifiés : `index.html`, `themes.css`, `i18n.js`, `js/main.js`, `js/core.js`, `js/actions.js`, `sw.js`.
- **v34 (13 nov. 2026)** : refonte de l'aspect, étape 3 (inclut v32 et v33). Saisie : pastille « volées × flèches » (`#chip-ends`) à côté de la distance et de la cible. Réglages : mode simple par défaut ; les sections marquées `class="adv"` (Fiches de réglage, Journal du matériel, Modèles de séance, Disposition, Zone sensible) sont masquées jusqu'au bouton « Tout afficher » (`adv-toggle`, clé `carnet_tir_avances`). Fichiers modifiés : `index.html`, `themes.css`, `js/saisie.js`, `js/actions.js`, `sw.js`.
- **v33 (13 nov. 2026)** : refonte de l'aspect, étape 2 (thème « Épuré », inclut la v32). Stats : « Filtrer l'analyse » devient une carte dépliable (`<details>` dans `index.html`) ; chiffres clés sur 3 colonnes sans cadre. Historique : lignes plus compactes, pastilles sans fond. Fichiers modifiés : `themes.css`, `index.html`, `js/actions.js`, `sw.js`, `STRUCTURE.md`.
- **v32 (13 nov. 2026)** : refonte de l'aspect, étape 1. Nouveau thème « Épuré » (`themes.css`, `data-theme="epure"`) : fond uni, cartes sans cadre avec séparateur fin, une seule couleur d'accent, onglets simplifiés ; à choisir dans Réglages > Préférences (le thème par défaut reste « Carnet de terrain »). Saisie : « Saisie rapide » et « Terminer » regroupés dans `<details class="opts">` « Options ⋯ » (`index.html`). Fichiers modifiés : `themes.css`, `index.html`, `js/actions.js`, `sw.js`. Étape 2 à venir : Historique et Stats.
- **v31 (12 nov. 2026)** : volumes de flèches sans score (la v30, jamais installée, est incluse). Dans le calendrier de l'Historique, le jour choisi permet d'ajouter un nombre de flèches (1 à 5000) avec une note facultative, et de le retirer. Compté dans le calendrier, le bloc Volume d'entraînement des Stats et l'objectif de la semaine ; jamais dans les scores, moyennes ni records. Inclus dans l'export/import JSON, les copies automatiques et l'effacement total. Fichiers modifiés : `core.js`, `historique.js`, `stats.js`, `actions.js`, `sauvegarde.js`, `sw.js`. Textes anglais à ajouter dans `i18n.js` (non fait).
- **v29 (11 nov. 2026)** : refonte de l'interface. Bande du haut supprimée (« Nouvelle séance » dans l'onglet Saisie) ; bouton « i » pour les explications ; Stats en cartes repliables ; Historique avec séances et calendrier réductibles (« Tout réduire / Tout déplier ») ; Réglages en 9 sous-menus. Nouveau fichier `js/ui.js`.
- **v28** : cache `carnet-tir-cible-v28` (numéro affiché resté à v27). Contenu à compléter : je n'ai pas le détail de cette version.
- v24 à v27 : voir « Données ajoutées » plus bas.

## Interface (depuis v38)
- Une explication longue se marque `class="muted hint"` : elle est masquée et un bouton « i » apparaît à côté du titre de la carte (`ui.js`, automatique).
- Stats : sous-onglets ; pour placer un bloc dans une section, lui donner `data-grp="resume"` (ou `records`, `cibles`, `suivi`, `medailles` ; plusieurs possibles, séparés par une espace).
- Réglages : une ligne du menu `#set-home` (`data-action="set-open" data-s="…"`) par page `<div class="card set-sec" data-set="…">`. Les pages et lignes avancées portent `adv`.
- Historique : cartes de séance à plat, à toucher pour ouvrir la fenêtre du bas (`sheetOpen()`) ; le calendrier s'affiche avec la bascule Liste / Calendrier.

## Pour les tests (dossier `dev/`, ne pas mettre en ligne)
`dev/build_test.py` assemble une page de test, puis `node dev/<test>.js` (jsdom et fake-indexeddb à installer avec `npm i`).

## Données ajoutées en v43
- `s.group` : id de l’autre série de 10 volées. `groupsOf()` (core.js) calcule la séance virtuelle de 20 volées.

## Synchronisation (v51)
- `js/synchro.js` + `synchro/Code.gs`. Fusion à trois (appareil, Drive, dernière synchro) : empreintes dans `carnet_tir_synchro_base`. Adresse et clé dans `carnet_tir_synchro` (jamais sauvegardées ni publiées).

## Données ajoutées en v49
- `carnet_tir_concours` : `{ id, date, name, type, place }`, un par jour. Sauvegarde JSON : champ `contests` ; import par `mergeContests()` (historique.js), sans écraser.
- Un score passé classé « Entraînement » n'a pas de `s.contest`.

## Données ajoutées en v24
- `s.trial` : volées d'essai (à part de `s.ends`, donc jamais comptées) ; `config.trialEnds` = leur nombre. `currentEndIndex` est un rang global (essais d'abord).
- `a.n` : numéro de la flèche ; `config.trackNums` active le suivi.
- `s.setup` : copie de la variante de fiche liée à la séance ; `config.arrowMm` : diamètre des flèches (règle de la ligne, dans `face()` / `zoneAt()`).
- Fiches : clé `carnet_tir_fiches` (incluses dans l'export JSON et les copies automatiques ; chaque séance garde aussi sa copie).
- Volumes : clé `carnet_tir_volumes` = liste de `{ id, date: 'AAAA-MM-JJ', arrows, note }`. Hors de `app.sessions` : aucun effet sur `sessionStats()`, les scores ni les records. Lus partout par `volumes()` (historique.js).

## Données ajoutées en v25
- `config.arrowNums` : numéros de flèches utilisés pendant la séance (liste triée, ex. `[4, 8, 10]`) ; absent = tous les numéros de 1 à `quiverSize`. Dernière liste mémorisée sous la clé `carnet_tir_flechesjour`.

## Données ajoutées en v26
- Sauvegarde JSON : si des fiches existent, le fichier est un objet `{ app, sessions, sheets }` (sinon un simple tableau de séances, comme avant). L'import accepte les deux formats, et un objet ne contenant que `sheets`. Les copies automatiques (IndexedDB) ont un champ `sheets` en plus de `data`.
- Aucune nouvelle clé de stockage : le bilan du mois et la comparaison de périodes sont calculés à partir des séances.

## Données ajoutées en v27
- `s.contest = { name }` : séance saisie comme concours (fenêtre « Score de concours »). Le jour est aussi ajouté à `carnet_tir_concours` (étoile du calendrier).
- `s.manual = { total, tens, xs }` : concours saisi par son score final seul ; `s.ends` est alors vide et `sessionStats()` (core.js) lit ce total. Si les flèches sont saisies, la séance est une séance normale (`s.ends`).

## Données ajoutées en v37
- `carnet_tir_medailles_vues` : liste d'identifiants de médailles déjà annoncées (ex. `arrows-500`). Effacée par « Tout supprimer ». Perdre cette clé ne retire aucune médaille : elles se recalculent, seules les félicitations seraient redites.
- `carnet_tir_rejetees` : liste de `{ at, why, data }` (séances ou texte brut mis à l'abri). Jamais lue par les stats ni l'export normal.
