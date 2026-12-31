# Changelog — Carnet de Tir Cible

Historique des versions de l'application. Le numéro de version s'affiche dans **Réglages → Application**.
Les dates sont celles de la mise à disposition des fichiers.

**Fichiers de l'application :** `index.html`, `style.css`, `themes.css`, `i18n.js`, `sw.js`, `manifest.webmanifest`, trois icônes (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) et le dossier `js/` (voir `STRUCTURE.md`).
À chaque mise à jour, le numéro de version de `sw.js` est augmenté pour que le téléphone recharge les fichiers.

---

## v51 — 31 décembre 2026
- Nouvelle synchronisation privée avec Google Drive (menu caché : toucher cinq fois le numéro de version). Un bouton « Synchroniser » : séances, volumes, jours de concours, avec les modifications et suppressions. Les fiches de réglage sont seulement ajoutées.
- Nouveaux fichiers : `js/synchro.js`, `synchro/Code.gs` (à installer chez Google).

---

## v50 — 31 décembre 2026
- Retrait de la « Synchronisation privée » (Google Sheets), à refaire. Fichiers supprimés : `js/sync.js`, `js/sync-ui.js`, `README-SYNC.md`.

---

## v49 — 31 décembre 2026
- Calendrier : un concours a un type (Salle, TAE, Nature, 3D, Campagne, Beursault) et un endroit, et peut être modifié.
- « Saisir un score passé » : choix Concours ou Entraînement.
- Les jours de concours sont inclus dans la sauvegarde, les copies automatiques et l’import.
- Un concours à venir ne compte plus dans les médailles ni dans le bilan du mois.

---

## v48 — 22 décembre 2026
- Stats : « Meilleur score » compte les séries groupées.

---

## v47 — 22 décembre 2026
- Graphiques : retour à l’aspect précédent, points un peu plus petits, tendance en transparence.
- Accueil : l’en-tête ouvre le profil.
- « Mon profil » regroupe les fiches de réglage et l’historique du matériel (anciennes notes gardées), avec les flèches tirées depuis la dernière corde. Nouveaux textes non traduits.

---

## v46 — 22 décembre 2026
- Graphiques : points plus petits et courbe de tendance.
- Accueil : compte à rebours du prochain concours ; bilan de l’année (15 déc. au 31 janv.) avec image à partager.
- Nouveaux textes non traduits en anglais.

---

## v45 — 21 décembre 2026
- Accueil : progression de la médaille arrondie, écart entre les cartes corrigé.

---

## v44 — 21 décembre 2026
- Nouvel accueil (cartes Cible et Parcours, semaine, prochaine médaille) ; plus de fenêtre « Nouvelle séance » au démarrage.
- « Salle / Nature » renommé « Cible / Parcours ».

---

## v43 — 21 décembre 2026
- Historique : grouper ou dégrouper deux séries de 10 volées du même jour, comptées en 20 volées dans les graphiques et les records.
- Courbe d’évolution : entraînement et concours en deux couleurs.
- Nature : réussite par piquet et par distance.

---

## v42 — 16 décembre 2026
- Nature : distances par flèche, limitées selon le piquet, 7 m d’écart au plus ; résumé du règlement.
- Stats : graphiques au même style, doublon « moyenne par flèche » retiré, Objectif sous la courbe.

---

## v41 — 16 décembre 2026
- Tir nature (entraînement) : bouton dans Saisie, saisie par cible, historique Salle / Nature, CSV. Nouveau : `js/nature.js`.
- Les séances nature ne sont pas encore dans la sauvegarde.

---

## v40 — 13 décembre 2026
*Nouveau : `js/graphes.js`. Modifiés : `index.html`, `themes.css`, `i18n.js`, `sw.js`, `js/stats.js`, `js/ordre.js`, `js/medailles.js`, `js/actions.js`.*
- Stats > Résumé : trois graphiques (score moyen 10 / 20 volées, moyenne par volée, moyenne par flèche) sous les chiffres clés, sur une ligne en thème Épuré.
- Traduction anglaise des médailles et de la saisie de concours.

---


## v39 — 9 décembre 2026
*Fichiers modifiés : `index.html`, `style.css`, `i18n.js`, `sw.js`, `STRUCTURE.md`, `CHANGELOG.md`, `js/cartes.js`, `js/historique.js`, `js/actions.js`.*

### Modifications
- **Carte des impacts, vue Densité** (Stats → Cibles) : bien plus lisible, quel que soit le thème. Le blason est affiché en nuances de gris (les anneaux restent tracés), et la densité utilise une échelle de chaleur qui n'a rien de commun avec les couleurs du blason : jaune, orange, rouge, puis bordeaux là où vous tirez le plus. Les zones sans impact restent transparentes. Une légende « peu → beaucoup » est ajoutée sous la carte. Le point rouge et l'ellipse sont inchangés. La vue Points garde le blason en couleurs.
- **Historique : fenêtre du bas.** Toucher une séance ouvre un panneau qui monte du bas de l'écran avec ses actions (Consulter ou Modifier pour un concours saisi par son score final, Supprimer la séance, Annuler). Les boutons ne sont plus dans la carte ; un « ⋯ » à droite indique qu'elle est touchable. La suppression demande toujours confirmation.

### À noter
- Les fenêtres du bas ne sont utilisées que dans l'Historique pour l'instant ; `sheetOpen(titre, actions)` (`js/historique.js`) permet de les employer ailleurs.
- Textes anglais ajoutés pour la carte et la fenêtre ; « Modifier » est aussi traduit (« Edit »).

---

## v38 — 7 décembre 2026
*Refonte de la disposition : plus aucun tiroir qui se déplie. Fichiers modifiés : `index.html`, `style.css`, `themes.css`, `i18n.js`, `sw.js`, `STRUCTURE.md`, `CHANGELOG.md`, `js/ui.js`, `js/actions.js`, `js/historique.js`, `js/medailles.js`, `js/saisie.js`.*
- **Stats** : une section à la fois grâce à des sous-onglets en haut (Résumé, Records, Cibles, Suivi, Médailles). Les filtres (distance, blason, arc) restent visibles en haut des trois premiers.
- **Historique** : bascule Liste / Calendrier ; chaque séance est une carte ouverte (plus de « Tout réduire / Tout déplier »).
- **Réglages** : un menu en liste (ligne + flèche) ; chaque ligne ouvre une page complète avec un bouton « ‹ Réglages ». Le mode simple masque toujours les lignes avancées.
- **Saisie** : « Saisie rapide » et « Terminer » visibles directement ; notes de séance toujours ouvertes.
- Médailles : familles affichées à plat. « Replacer sur la cible » et « Enregistrer comme modèle » sans tiroir.
- Inchangés : blasons et couleurs, saisie, données, sauvegardes.

---

## v37 — 2 décembre 2026
*Nouveau fichier : `js/medailles.js`. Fichiers modifiés : `index.html`, `style.css`, `sw.js`, `STRUCTURE.md`, `CHANGELOG.md`, `js/core.js`, `js/sauvegarde.js`, `js/stats.js`, `js/saisie.js`, `js/ordre.js`, `js/actions.js` (numéro de version).*

### Ajouts
- **Médailles** (onglet Stats) : environ 135 médailles à difficulté progressive, en cinq niveaux (bronze, argent, or, platine, diamant). Familles : flèches tirées, séances, jours et semaines d'affilée, journée et semaine chargées, 10 et X, séries dans le bleu, le rouge et le jaune, sans raté, belle volée (en % du maximum), moyenne de séance, records battus, distances, blasons, concours, et cinq défis (lève-tôt, noctambule, week-end complet, trispot, retour en forme). Une médaille se calcule depuis vos séances et vos volumes, donc les anciennes séances comptent déjà. La carte montre les trois prochaines à débloquer avec leur progression. Un message félicite à chaque nouvelle médaille.
- **Séances ignorées** (Réglages → Sauvegarde) : une ligne « N séances ignorées », visible seulement s'il y en a, avec **Exporter** (fichier JSON à faire réparer) et **Vider** (avec confirmation). « Tout supprimer » vide aussi cette liste.

### Corrections
- **Une séance ne peut plus disparaître en silence.** Avant, une séance refusée par la validation (`isValidSession`), ou un stockage illisible, était écartée au chargement puis effacée au prochain enregistrement. Elle est maintenant copiée dans `carnet_tir_rejetees` (50 entrées au plus, sans doublon), avec un message qui renvoie à Réglages → Sauvegarde. Une séance en cours invalide est traitée de la même façon.

### Modifications
- **Blason 122 cm** (à la place de « 120 cm », qui n'est pas une taille réelle). Les anciennes séances, sauvegardes, copies automatiques et modèles sont convertis au chargement. Les scores déjà enregistrés ne changent pas ; seules les conversions en cm (groupement, justesse) tiennent compte du vrai diamètre.

### À noter
- Les textes de cette fonction ne sont pas encore traduits en anglais (`i18n.js`).
- Pas de réintégration automatique : une séance refusée l'est pour une raison, il faut la regarder d'abord.

---

## v36 — 28 novembre 2026
*Fichiers modifiés : `js/saisie.js`, `js/outils.js`, `style.css`, `js/actions.js`, `sw.js`.*

### Modifications
- **Mire de la cible** : en plus de la croix, un cercle fin au diamètre réel de la flèche (fiche de réglage) remplace l'ancien cercle en pointillés. La loupe affiche le même cercle à son échelle. Sans diamètre de flèche, aucun cercle n'est dessiné.

---

## v35 — 13 novembre 2026
*Fichiers modifiés : `index.html`, `themes.css`, `i18n.js`, `js/main.js`, `js/core.js`, `js/actions.js`, `sw.js`.*

### Ajouts
- **Bandeau « Nouvelle version disponible »** : affiché quand l'appli, déjà installée, a téléchargé une mise à jour. L'appli cherche aussi une mise à jour au retour au premier plan. Le bouton recharge l'application.
- Nouvelles icônes pour les quatre onglets (Saisie, Stats, Historique, Réglages).
- Traduction anglaise des textes des volumes, du mode simple, du bandeau et du thème Épuré.

### Modifications
- Stats : la carte Objectif est repliée par défaut et les lignes repliables sont plus nettes.

---

## v34 — 13 novembre 2026
*Fichiers modifiés : `index.html`, `themes.css`, `js/saisie.js`, `js/actions.js`, `sw.js`. Inclut les v32 et v33.*

### Modifications
- **Saisie** : une pastille « volées × flèches » à côté de la distance et de la cible.
- **Réglages en mode simple par défaut** : les sections Fiches de réglage, Journal du matériel, Modèles de séance, Disposition et Zone sensible sont masquées jusqu'au bouton « Tout afficher » (« Mode simple » pour les recacher).

---

## v33 — 13 novembre 2026
*Fichiers modifiés : `themes.css`, `index.html`, `js/actions.js`, `sw.js`, `STRUCTURE.md`. Inclut la v32.*

### Modifications
- **Stats** : « Filtrer l'analyse » devient une carte dépliable ; les chiffres clés passent sur trois colonnes, sans cadre.
- **Historique** : lignes plus compactes, pastilles sans fond.

---

## v32 — 13 novembre 2026
*Fichiers modifiés : `themes.css`, `index.html`, `js/actions.js`, `sw.js`.*

### Ajouts
- **Thème « Épuré »** (Réglages → Préférences) : fond uni, cartes sans cadre avec un séparateur fin, une seule couleur d'accent, onglets simplifiés. Le thème par défaut reste « Carnet de terrain ».

### Modifications
- **Saisie** : « Saisie rapide » et « Terminer » sont regroupés dans un menu « Options ⋯ ».

---

## v31 — 12 novembre 2026
*Fichiers modifiés : `js/core.js`, `js/historique.js`, `js/stats.js`, `js/actions.js`, `js/sauvegarde.js`, `sw.js`. Inclut la v30, jamais installée.*

### Ajouts
- **Volumes de flèches sans score** : dans le calendrier de l'Historique, le jour choisi permet d'ajouter un nombre de flèches (1 à 5000) avec une note facultative, et de le retirer. Compté dans le calendrier, le bloc Volume d'entraînement des Stats et l'objectif de la semaine ; jamais dans les scores, moyennes ni records. Inclus dans l'export et l'import JSON, les copies automatiques et l'effacement total.

### À noter
- Les textes de cette fonction ont été traduits en anglais dans la v35.

---

## v29 — 11 novembre 2026
*Nouveau fichier : `js/ui.js`. Autres fichiers modifiés : détail non retrouvé.*

### Modifications
- **Refonte de l'interface** : bande du haut supprimée (« Nouvelle séance » passe dans l'onglet Saisie), bouton « i » pour les explications, Stats en cartes repliables, Historique avec séances et calendrier réductibles (« Tout réduire / Tout déplier »), Réglages en 9 sous-menus.

---

## v28
*Détail non retrouvé.*

- Version intermédiaire : cache `carnet-tir-cible-v28`, mais le numéro affiché dans Réglages est resté à v27.

---

## v27 — 8 novembre 2026
*Fichiers modifiés : `index.html`, `sw.js`, `STRUCTURE.md`, `js/core.js`, `js/actions.js`, `js/historique.js`. Nouveau : `js/concours.js`.*

### Ajouts
- **Saisie d'un score de concours, sans la cible.** Bouton « Saisir un score de concours » dans la fenêtre *Nouvelle séance* et en haut de l'onglet *Historique*. On indique la date, le nom du concours (facultatif), la distance, le blason, le nombre de flèches par volée et le nombre de volées, puis au choix :
  - **Score final** : le total, plus le nombre de 10 et de X si on le souhaite (contrôlé par rapport au maximum possible) ;
  - **Toutes les flèches** : une grille volée par volée avec un clavier (X, 10 à 1, M), passage automatique à la case suivante, sous-total par volée et total cumulé. La séance est alors une séance normale (bilan, export, etc.).
- Le jour du concours est marqué ★ dans le calendrier et le nom du concours apparaît dans l'historique.
- Un concours saisi par son score final a un bouton **Modifier** dans l'historique (à la place de « Consulter »).

### Modifications
- Données : `s.contest = { name }` pour toute séance saisie comme concours ; `s.manual = { total, tens, xs }` pour un score final seul (`s.ends` est alors vide, `sessionStats()` lit ce total). Détail dans `STRUCTURE.md`.

### À noter
- Un concours en score final compte comme une séance sans détail de flèches : il apparaît dans l'historique, mais n'alimente ni les cartes d'impacts ni la régularité. Les autres statistiques (`js/stats.js`) n'ont pas été relues dans cette version.
- Les textes de la fenêtre de concours ne sont pas encore traduits en anglais (`i18n.js`).

---

## v26 — 7 novembre 2026
*Fichiers modifiés : `index.html`, `style.css`, `i18n.js`, `sw.js`, `js/stats.js`, `js/cartes.js`, `js/sauvegarde.js`, `js/fiches.js`, `js/actions.js`, `js/events.js`, `js/ordre.js`. Nouveau : `js/qr.js`.*

### Ajouts
- **Bilan du mois** (onglet Stats, bloc déplaçable) : séances, flèches, jours de tir, moyenne par flèche, part de 10 et X, concours ★ du mois, détail par distance et blason, meilleure séance (30 flèches minimum). Chaque chiffre est comparé au mois précédent ; les flèches ‹ › permettent de remonter dans les mois. Il ne tient pas compte des filtres de l'onglet et ne compte jamais les volées d'essai.
- **Comparer deux périodes** (onglet Stats, bloc déplaçable) : deux listes (30 derniers jours, 30 jours précédents, 7 jours, ce mois, mois précédent, 3 derniers mois, 3 mois précédents) et un tableau A / B / écart : séances, flèches, moyenne par flèche, 10 et X, manqués, et groupement et justesse en cm quand les impacts sont assez nombreux. Les filtres Distance / Blason / Arc s'appliquent aux deux périodes ; des avertissements signalent les formats mélangés et le peu de flèches.
- **Comparaison de deux volées** (Stats → Cartographie par volée) : en touchant exactement deux volées, un tableau donne leur moyenne par flèche, leur total (pour une séance), leur justesse, leur groupement, l'écart entre les deux et la distance entre leurs points moyens.
- **QR code de l'application** (Réglages → Application) : affiche l'adresse en ligne de l'appli sous forme de QR code, à faire scanner. Généré dans l'appli (`js/qr.js`), donc sans réseau ni bibliothèque ; disponible depuis la version en ligne seulement.
- Traduction anglaise de tous les nouveaux textes.

### Modifications
- **Les fiches de réglage sont maintenant dans les sauvegardes** : fichier de sauvegarde, copie du texte, téléchargement automatique et copies automatiques contiennent les séances **et** les fiches. À la restauration ou à l'import, les fiches et variantes manquantes sont ajoutées, sans rien écraser. Sans fiche, le fichier garde l'ancien format (simple liste de séances) ; les anciennes sauvegardes restent importables.

### Corrections
- Documentation : `CHANGELOG.md` citait encore `app.js` (supprimé en v23). `sw.js` est de nouveau à la racine du dossier (il se trouvait dans `js/` dans le dossier v25, alors que `index.html` le charge à la racine).

---

## v25 — 6 novembre 2026
*Fichiers modifiés : `style.css`, `i18n.js`, `sw.js`, `js/saisie.js`, `js/actions.js`.*

### Corrections
- **Cible : plus de tremblement pendant la visée.** La barre « Zone … relâchez pour valider » a maintenant une hauteur fixe et le message reste sur une seule ligne (« sur la ligne · relâchez » quand la flèche touche la ligne ; le détail du diamètre est dans l'info-bulle). La cible ne bouge plus quand le message change.

### Ajouts
- **Flèches du jour.** Bouton « Mes flèches » à côté des numéros de la volée : on touche les numéros utilisés aujourd'hui (ex. 4, 8 et 10), seuls ceux-là sont proposés. Le numéro avance dans cette liste (4 → 8 → 10 → 4…), la liste est gardée dans la séance (`config.arrowNums`) et reproposée à la séance suivante. La fenêtre de modification d'une flèche propose la même liste.

---

## v24 — 6 novembre 2026
*Fichiers modifiés : `index.html`, `style.css`, `i18n.js`, `sw.js`, `js/core.js`, `js/saisie.js`, `js/stats.js`, `js/bilan.js`, `js/sauvegarde.js`, `js/reglages.js`, `js/actions.js`, `js/ordre.js`, `js/main.js`. Nouveau : `js/fiches.js`.*

### Ajouts
- **Volées d'essai** : nombre choisi dans « Nouvelle séance » et enregistré dans les modèles. Elles se tirent avant la séance, ne comptent ni dans le score, ni dans les stats, ni dans les records, et apparaissent grisées (E1, E2…) dans la feuille de marque.
- **Fiches de réglage par arc**, avec variantes datées (diamètre des flèches, flèches numérotées, poids, hauteur de corde, point d'encochage, tiller, longueur, spine, pointe, empennage, remarques). La variante la plus récente de l'arc du profil est proposée à chaque nouvelle séance ; la séance en garde une copie, rappelée dans le bilan et l'impression.
- **Règle de la flèche sur la ligne** (mode Cible) : avec un diamètre de flèche dans la fiche, la zone se lit au bord de la flèche ; une flèche qui touche la ligne vaut la zone supérieure. L'indication « sur la ligne » s'affiche pendant la visée.
- **Numéro de flèche** : option « Suivre le numéro de flèche » ; le numéro avance tout seul et se corrige d'un toucher, ou après coup dans la fenêtre de modification d'une flèche.
- **Stats** : bloc « Numéros de flèches » (flèches, moyenne, 10 et X, groupement). Colonne « N° de flèche » ajoutée à l'export CSV.

---

## v23 — 3 novembre 2026
*Fichiers modifiés : `index.html`, `sw.js`, tout le dossier `js/` (nouveau). `app.js` est supprimé.*

### Modifications
- **Découpage du code** : `app.js` est remplacé par 13 fichiers de 2 à 21 Ko dans le dossier `js/`, un par rôle (noyau, saisie, outils, bilan, stats, cartes, historique, sauvegarde, réglages, ordre, actions, événements, démarrage). Aucun changement visible : les mises à jour futures ne relisent et ne renvoient que les fichiers concernés.
- Nouveau guide `STRUCTURE.md` : où se trouve chaque fonction.

---

## v22 — 30 octobre 2026
*Fichiers modifiés : `index.html`, `app.js`, `style.css`, `i18n.js`, `sw.js`.*

### Ajouts
- **Loupe sur la cible.** Pendant la visée au doigt, une bulle ronde affiche un zoom de la zone visée, avec le viseur au centre, la valeur de la zone et les flèches déjà posées. Elle se place au-dessus du viseur, ou sur le côté près du haut de l'écran, et disparaît au relâchement.
- **Réglages → Préférences** : interrupteur « Loupe sur la cible » et « Zoom de la loupe » (×2 à ×5, ×3 par défaut).

### Modifications
- **Saisie rapide adaptée à la taille de l'écran** (téléphone en portrait) : la page occupe exactement la hauteur disponible. Le score, la volée et les boutons tiennent sur une ligne, la volée en cours est resserrée, le minuteur et les boutons Clavier / Cible sont compacts, et le clavier ou la cible prend tout l'espace restant et se redimensionne. Sur un écran très petit, un défilement interne remplace le débordement.

### Corrections
- **Sélection de texte accidentelle bloquée** : plus de menu Copier / Tout sélectionner ni de menu d'appui long pendant la saisie, sauf dans les champs de saisie (notes, nom, texte collé) où l'on peut toujours écrire et coller.

---

## v21 — 29 octobre 2026
*Fichiers modifiés : `index.html`, `app.js`, `style.css`, `i18n.js`, `sw.js`.*

### Ajouts
- **Modèles de séance.** La liste « Mes modèles » remplace les formats rapides dans « Nouvelle séance » : un modèle se lance d'un seul toucher. Les quatre formats de départ en font partie.
- **Enregistrer comme modèle** : distance, blason, flèches par volée, nombre de volées, viseur, objectif et saisie rapide. Un nom déjà utilisé remplace l'ancien modèle.
- **Réglages → Modèles de séance** : réordonner, supprimer, rétablir les modèles de départ.
- **Objectif propre à la séance** (champ « Objectif de score »), qui n'écrase pas l'objectif défini dans Stats.
- **Saisie rapide.** Écran réduit pendant le tir : score et volée, cases de la volée, minuteur, boutons Clavier / Cible, et clavier ou cible qui occupe le reste de la hauteur. En-tête, notes et feuille de marque sont masqués. Un bouton bascule entre « Saisie rapide » et « Vue complète ».
- **Notes de fin de séance** : en saisie rapide, une fenêtre demande conditions, distance réelle, sensations et remarques avant le bilan (on peut passer).
- **Records par formats équivalents** : record personnel du format (même distance, même blason, même nombre de flèches), record par distance (meilleure moyenne par flèche, à partir de 30 flèches), record sur 30 et 60 flèches (meilleure série), meilleure volée. Annonce en fin de séance et liste dans Stats.

### Modifications
- **Vocabulaire de l'archerie.** Trois notions distinctes : **score**, **justesse** (écart entre le centre du groupement et le centre de la cible, en cm avec la direction) et **groupement** (rayon moyen autour du centre du groupement). La **régularité** désigne la stabilité d'une volée à l'autre. « Tendance » devient « Justesse » et « Dispersion moyenne » devient « Groupement » (bilan, Stats, tableau par volée, image partagée).
- **Ellipse** : méthode fixée (covariance d'échantillon, environ 2 flèches sur 3), affichée à partir de 9 flèches placées, estimation « provisoire » puis « fiable » à partir de 30 flèches. Ajoutée aussi au bilan de séance.
- **Fatigue → évolution observée** : comparaison du dernier tiers des volées au premier (6 volées minimum), avec un seuil de bruit (« pas d'évolution nette ») et la précision que la tendance décrit les données, pas leur cause.
- Traduction anglaise de tous les nouveaux textes.

---

## v20 — 27 octobre 2026
### Modifications
- **Sauvegarde simplifiée** : une seule carte avec deux gros boutons, **Sauvegarder** (partage du téléphone) et **Restaurer**.
- **Fenêtre Restaurer** : depuis un fichier de sauvegarde ou depuis une copie automatique.
- **Options avancées** (repliées) : rappel de sauvegarde, téléchargement automatique, export JSON et CSV, copie du texte, import de texte collé, suppression des copies automatiques.

---

## v19 — 26 octobre 2026
### Modifications
- **Minuteur indépendant des volées** : bloc à part, déplaçable dans Disposition, avec sa propre durée (2 minutes par défaut, de 0:20 à 5:00 au choix dans le bloc ou en secondes dans Réglages).
- Plus de remise à zéro quand une volée est complète (le score se saisit après la volée).
- Bouton **Masquer** dans le bloc ; réaffichage par Réglages ou par le mode Disposition.

---

## v18 — 26 octobre 2026
### Ajouts
- **Copies de sécurité automatiques** (IndexedDB) : une par jour, une à la fin de chaque séance, une avant toute suppression ou import ; les 8 dernières sont gardées et restaurables. Demande de stockage persistant au navigateur.
- **Téléchargement automatique** facultatif d'un fichier de sauvegarde à la fin de chaque séance (absent sur iPhone).
- **Minuteur de volée** (première version, durée par flèche), sons et vibrations à 30 secondes et à la fin.
- **Calendrier d'assiduité** (onglet Historique) : jours colorés selon le nombre de flèches, **jours de concours** ★ avec nom facultatif, prochains concours, étiquette « ★ Concours » dans l'historique.
- **Partager l'application** : bouton dans Réglages (partage du téléphone, ou copie du lien).

---

## v17 — 20 octobre 2026
### Ajouts
- **Avec ou sans viseur** dans « Nouvelle séance », mémorisé pour la séance suivante. Sans viseur, l'aide au réglage disparaît ; la mention « sans viseur » apparaît dans l'historique.

---

## v16 — 20 octobre 2026
### Modifications
- **Boutons Clavier / Cible séparés** de la saisie : nouveau bloc déplaçable indépendamment dans Disposition. L'ancien ordre enregistré est conservé.

---

## v15 — 20 octobre 2026
### Corrections
- Le service worker n'échoue plus en bloc si un fichier manque (une page sans style venait d'un `style.css` non mis en ligne).
- Dossier complet `carnet-tir-cible-complet.zip` pour mettre en ligne tous les fichiers d'un coup.

---

## v14 — 20 octobre 2026
### Modifications
- **Thème d'origine** rendu visible dans Réglages : « Thème d'origine (clair ou nuit selon le téléphone) », « Clair (d'origine) », « Nuit (d'origine) » et « Carnet de terrain ».

---

## v13 — 20 octobre 2026
### Modifications
- Traduction anglaise des textes de la personnalisation de l'ordre, de la version et des pastilles de volée.
- Titre du partage de la sauvegarde traduit.

---

## v12 — 20 octobre 2026
### Ajouts
- **Personnalisation de l'ordre des blocs** : Réglages → Disposition → « Page Saisie » et « Page Stats », avec des flèches ↑ ↓ sur chaque bloc ; bouton « Rétablir l'ordre par défaut ».
### Modifications
- **Découpage en fichiers** : la logique passe dans `app.js` et le style dans `style.css`, `index.html` devient léger.

---

## v11 — 20 octobre 2026
### Modifications
- Règles des thèmes déplacées dans `themes.css`.

---

## v10 — 20 octobre 2026
### Ajouts
- **Version anglaise** : traduction dans `i18n.js`. La langue est automatique (français sur un téléphone en français, anglais sur tous les autres) ; sélecteur « Langue / Language » dans Réglages.
- Dates, séparateurs et décimales de l'export CSV adaptés à la langue.
### Corrections
- Le partage de l'image du bilan appelait une fonction de traduction manquante.

---

## Avant v10 — du 13 au 19 octobre 2026
Reprise complète de l'application d'origine, renommée **Carnet de Tir Cible**, en un fichier autonome (sans bibliothèque externe, utilisable hors ligne). Principales étapes :

### Saisie et séance
- Saisie par **clavier** (X, 10 à 1, M) ou par **cible tactile** : le viseur est décalé au-dessus du doigt, on glisse pour viser et la flèche est validée au relâchement ; bouton **Annuler** pour retirer la dernière flèche.
- Cible Trispot (zones 10 à 5), blasons de 40 à 120 cm, **format libre** de 1 à 12 flèches par volée.
- Reprise automatique de la séance en cours, fin de séance anticipée, séance rouverte pour correction, **correction d'une flèche précise** (nouvelle valeur ou nouvelle position).
- Fenêtres de confirmation intégrées à la page (les confirmations natives étaient bloquées dans certains navigateurs).

### Bilan et statistiques
- Bilan de séance avec carte des impacts, tendance et dispersion, aide au **réglage du viseur** en clics, **partage du bilan en image**, **impression en PDF**.
- Onglet Stats : chiffres clés, évolution, répartition, **carte des impacts** (densité ou points, période au choix, point moyen, ellipse), **cartographie par volée** (un point moyen par volée), régularité par volée, records par format, **volume d'entraînement** et objectif hebdomadaire.
- **Objectif** de score avec **projection sur 60 flèches** (une séance plus courte est ramenée à 60 flèches).
- **Journal du matériel** repéré sur la courbe d'évolution.

### Données et confort
- **Profil de tir** (archer, arc, type d'arc), **notes de séance** (conditions, distance réelle, sensations, remarques).
- Historique avec consultation et suppression ; **exports** JSON et CSV, **import** (fichier ou texte collé), rappel de sauvegarde.
- **Application installable** (hors ligne, icône, plein écran), écran toujours allumé pendant une séance, bouton « Mettre à jour l'application ».
- **Thèmes** (Carnet de terrain par défaut, Clair, Nuit, Automatique).

---

## Pistes envisagées (non réalisées)
- Détection des tirs et estimation de la vitesse des flèches avec le micro d'une oreillette Bluetooth.
- Séance de groupement sans score, séance en plusieurs distances.
- Taille du texte réglable.
- Thème « Plein soleil » (contraste maximal), approuvé mais mis de côté.

### Écartées
- Raccourci sur l'icône (« Nouvelle séance »), mode « réglage fin » de la loupe : jugés inutiles.
