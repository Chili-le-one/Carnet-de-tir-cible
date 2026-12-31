# Synchronisation privée optionnelle — Carnet-de-tir-cible

Fichiers inclus dans cette archive :
- `js/sync.js` : gestion de la configuration locale (`localStorage`) et appels GET/POST vers Google Apps Script.
- `js/sync-ui.js` : panneau de réglages privé (URL + clé secrète + boutons Enregistrer / Récupérer / Envoyer / Effacer).
- `apps-script-sync.gs` : script Google Apps Script déployé sur la feuille **Mon Carnet de Tir** (onglet `Scores`).

Installation :
1. Copie `js/sync.js` et `js/sync-ui.js` dans le dossier `js/` de ton dépôt GitHub.
2. Sur ton PC et ton téléphone, ouvre les réglages de l'application et saisis ta clé secrète (`MonCarnet2026` ou ta clé choisie).
3. Les autres utilisateurs qui ne saisissent pas de clé restent en stockage 100 % local.
