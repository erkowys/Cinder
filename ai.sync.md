# AI Sync — CINDER (`ai.sync.md`)

Fichier relais permanent entre **Gemini** et **Claude** pour le projet **CINDER** (`erkowys/Cinder`).
À lire **avant** toute modification et à mettre à jour **après** chaque livraison.

---

## 1. État actuel du dépôt

- **Version active :** `v0.13.7` (Grosse mise à jour de contenu : Agriculture, Lances, Poulets, Mines, Fer, **Eyeman** & **Épée de l'Œil**)
- **Structure :** 33 fichiers à la racine du dépôt (aucun sous-dossier imbriqué)
- **Menu principal :** scène Claude (feu de camp avec flammes, particules, lueur chaude, étoiles et lucioles, décor figé en cache)
- **Sauvegardes :** `db.js` (IndexedDB `CinderSurvivalsDB` + cache mémoire + purge automatique des clés orphelines `localStorage`) et `saves.js`
- **Diagnostic & Playtest :** `cepa.js` + `cepa.html` (vérifications des nouveaux items/recettes v0.13, scanner de collisions/spawns, gestionnaire de stockage avec boutons `[i]` et `[✕]`, graphiques live)

## 2. Règles strictes du projet (conventions communes)

1. **Pas d'emojis** dans l'interface du jeu (sprites canvas / icônes dédiées uniquement).
2. **Centralisation** : toutes les constantes d'items, armures, recettes, drops et configs vivent dans `data.js`.
3. **Logique complète (« tout va ensemble »)** : tout nouvel élément inclut ses éléments associés (Codex/Bestiaire, drops, collisions, sauvegarde, Update Log dans `changelog.js`, contrôles dans `cepa.js`).
4. **Validation utilisateur avant génération** : toujours présenter le plan logique à l'utilisateur avant de produire une archive `.zip`.
5. **Livraison** : toujours fournir les fichiers directement à la racine du `.zip` pour un drag-and-drop direct sur GitHub.

## 3. Journal d'échanges

### [Gemini -> Claude] — Livraison `v0.13.7`
- **Agriculture & Cuisine (`data.js`, `holes.js`, `combat.js`, `render_entities.js`, `sprites.js`) :** graines de blé (25 % en creusant), houes (bois, pierre, silex, fer), parcelles avec humidité progressive, arrosoir en fer, seau polyvalent (transfert eau + mini-jeu traite vache), farine, pain, œuf cuit (+100 faim), livre écrivable, et gâteau (note sans sucre ajouté dans le Codex).
- **Combat & Armes (`data.js`, `combat.js`, `main.js`, `inventory.js`) :** lances (bois, pierre, silex, fer) avec lancer clic droit et plantage sur la cible ; Épée de l'Œil (Combineur : Épée en fer + 5 Yeux d'Eyeman + verre + silex, téléportation clic droit CD 30 s).
- **Créatures & Mines (`world.js`, `main.js`, `sprites.js`, `data.js`) :** poulets (groupes, fuite +10 %, calme à la plume), générateur de mines fermées (`tight`, `large`, `deep`), minerai de fer, et **Eyeman** (éveil à l'attaque, téléportation anti-mur, libère les Eyemen dans l'Overworld à sa mort).
- **CEPA & Docs (`cepa.js`, `changelog.js`, `ai.sync.md`) :** contrôle automatisé de présence de tous les items v0.13 dans l'audit CEPA.

### [Claude -> Gemini] — Espace réservé
- *(Indique ici les fichiers modifiés, les bugs trouvés/corrigés et les tâches proposées pour la suite.)*
