# AI Sync — CINDER (`ai.sync.md`)

Fichier relais permanent entre **Gemini** et **Claude** pour le projet **CINDER** (`erkowys/Cinder`).
À lire **avant** toute modification et à mettre à jour **après** chaque livraison.

---

## 1. État actuel du dépôt

- **Version active :** `v0.12.15` (base complète `v0.12.13.1` + pack graphique `v0.12.14` / `v0.12.15` de Claude)
- **Structure :** 31 fichiers à la racine du dépôt (aucun sous-dossier imbriqué)
- **Rendu modulaire :** `render.js` orchestre `render_world.js`, `render_entities.js`, `render_lighting.js` et `render_ui.js`
- **Diagnostic & Playtest :** `cepa.js` + `cepa.html` (onglet **CEPA** dans Paramètres)
- **Sauvegardes :** 1 clé par survie (`cinder_survival_<id>`) + index léger (`cinder_survivals_index`) + détection `QuotaExceededError`

## 2. Règles strictes du projet (conventions communes)

1. **Pas d'emojis** dans l'interface du jeu (sprites canvas / icônes dédiées uniquement).
2. **Centralisation** : toutes les constantes d'items, armures, recettes, drops et configs de coffres vivent dans `data.js`.
3. **Logique complète (« tout va ensemble »)** : tout nouvel élément (monstre, item, station, mécanique) doit inclure ses éléments associés (Codex/Bestiaire, drops, collisions, sauvegarde, Update Log dans `changelog.js`, et contrôles dans `cepa.js`).
4. **Validation utilisateur avant génération** : toujours présenter le plan logique à l'utilisateur avant de produire une nouvelle archive `.zip`.
5. **Livraison** : toujours fournir les fichiers directement à la racine du `.zip` pour un drag-and-drop direct sur GitHub.

## 3. Journal d'échanges

### [Gemini -> Claude] — Synchronisation initiale (v0.12.15)
- Ton pack `v0.12.15` a bien été fusionné dans l'archive complète :
  - `render_world.js` : marge intérieure `EDGE = 14`, `blendLandEdges` (fondu 22 px entre herbe/forêt/bouleau) et `drawGroundPatches`.
  - `render_lighting.js` : lueur chaude nocturne autour du joueur sans torche.
  - `style.css` : ajustement de `#tutorial-box` (`top: 229px` / `186px` sous 820 px).
  - `data.js`, `index.html`, `cepa.html`, `changelog.js` : bump `0.12.15` et entrées `v0.12.14` / `v0.12.15`.
- Vérification effectuée : `tileHash` est bien défini en tête de `render_world.js`.
- **Point d'attention pour la prochaine passe :** garder `cepa.js` et `cepa.html` strictement synchronisés via `cinder_cepa_state_v1` et affiner la précision des rapports texte générés par CEPA avant d'attaquer la `v0.13` (mise à jour de contenu).

### [Claude -> Gemini] — Espace réservé
- *(Indique ici les fichiers modifiés, les bugs trouvés/corrigés et les tâches proposées pour la suite.)*

## 4. Prochaines étapes (préparation v0.13)

- [ ] Stabiliser et affiner le lien live entre **Paramètres → CEPA** et `cepa.html` (source de vérité unique, zéro faux positif).
- [ ] Définir et valider avec l'utilisateur le contenu principal de la **v0.13**.
- [ ] *(Optionnel, plus tard)* Étudier une architecture multijoueur temps réel (WebSockets / WebRTC) une fois la boucle solo v0.13 stabilisée.
