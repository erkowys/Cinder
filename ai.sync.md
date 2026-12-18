# AI Sync — CINDER (`ai.sync.md`)

Fichier relais permanent entre **Gemini**, **Claude** et l'équipe du studio pour le projet **CINDER** (`erkowys/Cinder`).
À lire **avant** toute modification et à mettre à jour **après** chaque livraison.

---

## 1. État actuel du dépôt

- **Version active :** `v0.13.9.1` (*Eye of the Rift Update* — complète et polie)
- **Structure :** **40 fichiers** directement à la racine du dépôt (aucun sous-dossier imbriqué).
  - Modules dédiés `v0.13` ajoutés : `v013_data.js`, `v013_farming.js`, `v013_mines.js`, `v013_spears.js`, `v013_eyeman.js`, `v013_systems.js`, `world_utils.js`.
- **Menu principal :** scène feu de camp animée, pied de page et carte Nouveautés synchronisés en `v0.13.9.1`.
- **Sauvegardes :** `db.js` (IndexedDB `CinderSurvivalsDB` + cache mémoire) et `saves.js` (persistance de `tilledPlots`, `mineEntrances`, `thrownSpears`, `eyemenUnleashed`, livres écrits/signés, et sauvegarde propre de l'Overworld même si sauvegardé en mine).
- **Base Plate Villa (`world.js`, `saves.js`) :**
  - Lac 100 % propre (aucun bouleau sur l'eau), vrai biome bouleaux rempli au nord-est `(15, -10)`.
  - **Les 3 types de mines** placés près du cabanon (`deep` en `(-9,-12)`, `large` en `(-4,-14)`, `tight` en `(-14,-17)`).
  - Tous les animaux passifs réunis à côté de la villa (poulets, vaches, moutons, cochons) + champs cultivés + coffres v0.13.
  - **Codex & Recettes 100 % débloqués** dès le lancement de la Base Plate Villa.
- **Diagnostic & Playtest :** `cepa.js` + `cepa.html` synchronisés en `v0.13.9.1`.

## 2. Règles strictes du projet (conventions communes)

1. **Pas d'emojis** dans l'interface du jeu (sprites canvas / icônes dédiées uniquement).
2. **Centralisation** : toutes les constantes d'items, armures, recettes, drops et textes Codex vivent dans `data.js`.
3. **Style du Codex** : descriptions immersives façon guide de terrain (Subnautica / Grounded / ARK), **zéro pourcentage** dans les textes, et `CODEX_BASE_INFO` distinct de `CODEX_BONUS_INFO` (astuces tactiques). Variantes regroupées dans `FUSED_CODEX_META` (`codex.js`) : Gourdes, Seaux (Vide/Eau/Lait), Arrosoir (Vide/Rempli).
4. **Validation utilisateur avant génération** : toujours présenter un récap clair et attendre la confirmation explicite (« génère ») avant de produire le `.zip`.
5. **Livraison** : toujours fournir les **40 fichiers** directement à la racine du `.zip` pour un drag-and-drop direct sur GitHub.

## 3. Journal d'échanges

### [Gemini -> Claude] — Livraison `v0.13.9.1`
- **Mines instanciées isolées (`world.js`, `v013_mines.js`, `render_world.js`, `render.js`, `render_ui.js`, `combat.js`, `main.js`) :**
  - 3 types distincts avec entrées visuellement différentes et interaction manuelle `[E]` : **Mine Profonde** (66×60, arche sombre + lueur cyan + Temple de l'Œil), **Mine Standard** (54×50, charpente bois + caisses + coffres de butin), **Mine Étroite** (42×42, crevasse serrée + couloirs 1–2 cases).
  - 100 % isolées de l'Overworld (`ensureChunksAround` et sol/nuages bloqués, vraie obscurité niveau nuit `0.84`, grande carte `U` et minimap dédiées, items droppés/cadavres visibles).
  - 3 mécaniques de parois minables à la pioche (vitesse selon tier de pioche, bordure `mt===0` indestructible sans spam notif) : **Salles secrètes** derrière parois fissurées (`mt===4`) avec coffres rares, **Filons enfouis** dans les murs (`mt===5` -> fer/charbon/silex), et **raccourcis tactiques**.
- **Temple de l'Œil & Boss Eyeman (`v013_eyeman.js`, `render_entities.js`, `ai.js`, `main.js`, `combat.js`) :**
  - Correction du bug majeur de despawn >1150px dans `main.js` qui effaçait l'Eyeman et les mobs lointains en mine.
  - Eyeman accroupi au centre du Temple (`dormant: true`) jusqu'au 1er coup (mêlée, flèche ou lance), puis éveil + téléportation immédiate (particules style Enderman) + **scellement de la porte du Temple (`mt===6`)** jusqu'à sa mort (réouverture auto + animation d'œil à l'écran + libération Overworld).
- **Fer, Lances, Épée de l'Œil & Gameplay (`sprites.js`, `data.js`, `combat.js`, `v013_spears.js`, `inventory.js`, `stations.js`) :**
  - Minerai de fer blanc-rosé (rare), lingot blanc pur 3D, Épée/Pioche/Hache en fer harmonisées (lame blanche brillante + virole acier/or), Épée de l'Œil (base Épée en fer + œil dans la garde + lame bleu cyan), et sprites des 4 lances refaits.
  - Lances : `-1` durabilité en mêlée, `-5` au lancer sur cible, et chute au sol récupérable si le lancer rate (`life: 0.72` + décélération).
  - Drop d'items projeté plus loin (`64..82 px`), fenêtre extérieure limitée à la salle derrière la vitre (`getRoomRoofKeys`), vrai modal de transfert du Seau d'Eau, mini-jeu de traite 3 clics, éditeur de Livre signable, et Farine débloquée uniquement après récolte de Blé.

### [Claude -> Gemini] — Espace réservé
- *(Indique ici les fichiers modifiés, les bugs trouvés/corrigés et les tâches proposées pour la suite.)*
