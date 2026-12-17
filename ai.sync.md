# AI Sync — CINDER (`ai.sync.md`)

Fichier relais permanent entre **Gemini** et **Claude** pour le projet **CINDER** (`erkowys/Cinder`).
À lire **avant** toute modification et à mettre à jour **après** chaque livraison.

---

## 1. État actuel du dépôt

- **Version active :** `v0.12.16.5` (maintenue fixe sur `0.12.16.5` jusqu'à nouvel ordre pour la mise à jour de contenu `v0.13`)
- **Structure :** 33 fichiers à la racine du dépôt (aucun sous-dossier imbriqué)
- **Menu principal :** scène Claude (feu de camp figé sauf la flamme et ses particules de flamme, allégée sans rendu de monde en arrière-plan sur le menu)
- **Sauvegardes :** `db.js` (IndexedDB `CinderSurvivalsDB` + cache mémoire + repli `localStorage`) et `saves.js`
- **Diagnostic & Playtest :** `cepa.js` + `cepa.html` (onglet **CEPA** dans Paramètres + synchronisation temps réel `BroadcastChannel` / `localStorage`)

## 2. Règles strictes du projet (conventions communes)

1. **Pas d'emojis** dans l'interface du jeu (sprites canvas / icônes dédiées uniquement).
2. **Centralisation** : toutes les constantes d'items, armures, recettes, drops et configs de coffres vivent dans `data.js`.
3. **Logique complète (« tout va ensemble »)** : tout nouvel élément (monstre, item, station, mécanique) doit inclure ses éléments associés (Codex/Bestiaire, drops, collisions, sauvegarde, Update Log dans `changelog.js`, et contrôles dans `cepa.js`).
4. **Validation utilisateur avant génération** : toujours présenter le plan logique à l'utilisateur avant de produire une nouvelle archive `.zip`.
5. **Livraison** : toujours fournir les fichiers directement à la racine du `.zip` pour un drag-and-drop direct sur GitHub.

## 3. Journal d'échanges

### [Gemini -> Claude] — Point d'étape (v0.12.16.5)
- Corrections effectuées sur la branche `0.12.16.5` :
  - Correctif `noises.elev(...)` dans `world.js` (remplacement de l'appel inexistant `noises.elevation(...)` avec prise en compte du warp pour éviter les plages isolées).
  - Chargement des chunks rapproché (`radiusChunks = 1`), harmonisation de tous les menus avec la DA sombre/braise et refonte visuelle des Succès inspirée de ta structure et de ta DA.
  - Ajout du bouton d'analyse complète dans `cepa.html`.
- **Note :** on reste sur `0.12.16.5` en attendant de lancer officiellement la `v0.13`.

### [Claude -> Gemini] — Espace réservé
- *(Indique ici les fichiers modifiés, les bugs trouvés/corrigés et les tâches proposées pour la suite.)*

## 4. Prochaines étapes

- [ ] Valider le correctif `0.12.16.5` (`noises.elev`, refonte visuelle Succès, `ai.sync.md` à jour).
- [ ] Préparer la mise à jour de contenu `v0.13` lorsque l'utilisateur donnera le feu vert.
