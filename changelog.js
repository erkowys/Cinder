// ==================== HISTORIQUE DES MISES A JOUR (EXTERNALISE DE index.html) ====================
export const CHANGELOG = [
  {
    versionHtml: 'v0.13.9.1 &mdash; 3 Mines, Temple Scelle, Salles Secretes &amp; Audit Bugs',
    itemsHtml: [
      "3 types de mines sur la Base Plate avec 3 entrees distinctes (Profonde a lueur bleue, Standard a charpente bois, Etroite en crevasse) et generation beaucoup plus grande, aleatoire et difficile.",
      "Temple de l Oeil : correction du bug de despawn en mine, Eyeman accroupi jusqu au 1er coup, teleportation immediate et porte du Temple scellee jusqu a sa defaite.",
      "3 mecaniques de parois minables : salles secretes derriere parois fissurees (coffres rares), filons de minerais enfouis dans la roche et raccourcis tactiques.",
      "Corrections bugs : items droppes & cadavres visibles dans les mines, lances ratees qui tombent au sol recuperables, et vraies infos bonus distinctes dans tout le Codex v0.13."
    ]
  },
  {
    versionHtml: 'v0.13.9 &mdash; Sprites Fer/Lances/Oeil, Temple des Yeux, Carte Mine &amp; Codex Refait',
    itemsHtml: [
      "Sprites entierement retravailles : toutes les Lances (Bois/Pierre/Silex/Fer), Pioche en Fer & Hache en Fer alignees sur la DA blanche eclatante de l Epee en Fer, et Epee de l Oeil avec l Oeil d Eyeman dans la garde et lame bleu cyan.",
      "Mines : mine profonde agrandie avec vrai Temple des Yeux au plus profond, seed unique par entree, carte complete (touche U) fonctionnelle dans les mines, vitesse de cassage selon la pioche, et silence sur les murs indestructibles.",
      "Gameplay : items jetes projetes beaucoup plus loin, regard par fenetre exterieure limite a la piece derriere la vitre, durabilite des lances (-1 melee / -5 au lancer sur cible), et Farine debloquee uniquement apres recolte de Ble.",
      "Codex v0.13 reecrit en vrai guide de terrain sans pourcentages, avec les 3 Seaux regroupes sur une page et l Arrosoir multi-etats."
    ]
  },
  {
    versionHtml: 'v0.13.8 &mdash; Mines Isolees, Parois Minables &amp; Fer Blanc-Rose/Blanc',
    itemsHtml: [
      "Mines 100% isolees de l Overworld : plus aucun chunk, arbre, buisson ou nuage de surface dans la mine, et vraie obscurite souterraine (niveau nuit).",
      "Parois de mine cassables a la pioche (+1 Pierre par bloc casse) avec bordure exterieure indestructible pour delimiter la grotte.",
      "Densite des minerais dans les mines reduite et equilibree, et arche d entree de mine agrandie (~38% plus imposante).",
      "Fer refait : minerai blanc-rose, lingot blanc pur brillant, et Epee en Fer a longue lame blanche + garde renforcee bien distincte de l Epee en Pierre."
    ]
  },
  {
    versionHtml: 'v0.13.7 &mdash; Entree de Mine Arche Rocheuse [E] &amp; Refonte Complete du Fer',
    itemsHtml: [
      "Entree de mine refaite : vrai massif rocheux en arche facon ARK avec poutres en bois, gravats, lanterne et lueur cyan pour les mines profondes. Interaction manuelle avec la touche [E] pour entrer et sortir.",
      "Refonte complete du Fer : minerai brut (rocher + item) en vraies couleurs brun-rouille / ocre-orange d oxyde de fer naturel, lingot 3D biseaute en acier brillant, et vrais sprites distincts pour le Casque, le Plastron et les Jambieres en fer.",
      "Codex : ajout de la fiche et du sprite Filon de Fer (entity_iron_ore_rock)."
    ]
  },
  {
    versionHtml: 'v0.13.6 &mdash; Base Plate Villa Propre, Codex 100% Debloque &amp; Menu v0.13.6',
    itemsHtml: [
      "Base Plate Villa : lac 100% propre (fini les bouleaux dans l eau), vrai biome bouleaux rempli au nord-est (15, -10), entree de mine profonde juste a cote du cabanon (-10, -12), et tous les animaux passifs reunis (poulets, cochons, vaches, moutons) a cote de la villa.",
      "Correction critique dans createBasePlateRecord() : tilledPlots et mineEntrances sont maintenant bien conserves a la generation de la Base Plate.",
      "Base Plate Villa : tout le Codex (creatures, nature, equipement) et toutes les recettes sont desormais 100% debloques des le lancement.",
      "Menu principal mis a jour en v0.13.6 (pied de page, carte Nouveautes Eye of the Rift et badge CEPA)."
    ]
  },
  {
    versionHtml: 'v0.13.5 &mdash; Eye of the Rift Complete (Sprites, Mines, Seau, Traite, Livre &amp; Fenetres)',
    itemsHtml: [
      "Eyeman : silhouette sombre + grand oeil cyan brillant, particules de teleportation style Enderman, animation d oeil a l ecran a sa mort, et spawn Overworld persistant une fois libere.",
      "Poulets : vrai sprite de poulet avec picorage anime, et restent calmes quand frappes avec une plume.",
      "Mines instanciees 100% jouables : suppression du crash doublon, spawn naturel en survie, rendu de grotte dedie, collisions rocheuses, mobs proteges du soleil et minimap de mine dediee + repere sortie.",
      "Minerai de fer (surface rare + mines) et armure en fer avec vrai rendu metallique (joueur + mannequin).",
      "Seau d eau : vraie fenetre modale de transfert vers arrosoir/gourdes ; traite des vaches avec barre visuelle 3 clics de plus en plus rapide ; editeur/lecteur de Livre signable.",
      "Fenetres : regarder l interieur d une maison depuis l exterieur en s approchant d une vitre ; Base Plate Villa purgee de tout bouleau dans l eau."
    ]
  },
  {
    versionHtml: 'v0.13.4 &mdash; Refactorisation 40 Fichiers &amp; Audit Complet Combat/Lance/Fer/Lait',
    itemsHtml: [
      "Refactoring modulaire en 40 fichiers : separation des systemes v0.13 en modules legers (v013_data.js, v013_farming.js, v013_spears.js, v013_mines.js, v013_eyeman.js, world_utils.js).",
      "Correction critique sur les armes : iron_sword, eye_sword et toutes les lances ont maintenant .power/.dmg/.toolType coherents (plus de NaN/10 degats).",
      "iron_pick corrige en toolType: 'pick' et mining de iron_ore_rock + drops iron_ore fonctionnels.",
      "Traite des vaches (3 clics droit avec seau vide) fonctionnelle et donne un seau de lait.",
      "Mort de l'Eyeman geree directement dans handleMobDeath (Oeil d'Eyeman + succes + liberation Overworld).",
      "Sauvegardes anciennes initialisees automatiquement avec tilledPlots, mineEntrances et thrownSpears."
    ]
  },
  {
    versionHtml: 'v0.13.4 &mdash; Module v0.13_systems.js &amp; Corrections Combat/Drops/Nourriture',
    itemsHtml: [
      "Seau : ne blesse plus les animaux/vaches lors d une attaque au clic gauche (guide vers le clic droit pour traire).",
      "Drops Poulet & Eyeman : viande, plume (40%) et oeuf (5%) sur le poulet ; fiche Codex & succes sur l Eyeman.",
      "Consommables : clic droit fonctionnel pour manger (pain, gateau, oeufs, viandes) et boire (lait).",
      "Architecture : logique v0.13 isolee dans v0.13_systems.js pour garder main.js propre et modulaire."
    ]
  },
  {
    versionHtml: 'v0.13.3 &mdash; Eye of the Rift Update (Polish &amp; Cartographie)',
    itemsHtml: [
      "Titre du menu principal mis a jour en EYE OF THE RIFT UPDATE.",
      "Minimap : toutes les mines sont affichees et les poulets apparaissent avec des ronds bleus.",
      "Base Plate Villa : poulets places juste a cote des champs, grotte/mine profonde placee exactement entre la cabane en bois et le biome bouleaux, et champs en carre simple avec plusieurs traits paralleles.",
      "Lance : vraie animation d estoc droit vers l avant avec portee etendue (tenue a deux mains).",
      "Arrosoir : sprites distincts vide/rempli + arrosage simplifie + descriptions Codex completes pour tous les nouveaux items et creatures v0.13."
    ]
  },
  {
    versionHtml: 'v0.13.2 &mdash; Base Plate Villa, Plages Pures &amp; Fondu Naturel',
    itemsHtml: [
      "Generation de plages corrigee : plus de tuiles de sable isolees en pleine plaine/foret, uniquement au bord reel de l'eau avec fondu progressif dans render_world.js.",
      "Base Plate Villa renouvelee : nouvelle villa avec fenetres, parcelles cultivees + passerelle en bois, entree de mine profonde a cote du cabanon, tous les animaux reunis (poulets, vaches, moutons, cochons), tous les nouveaux items v0.13 (hors Epee de l'Oeil), et tous les crafts & entree Codex debloques."
    ]
  },
  {
    versionHtml: 'v0.13.2 &mdash; Base Plate Poulets/Mine, Lances &amp; Sillons de Houe',
    itemsHtml: [
      "Lance : tombee au sol uniquement a la mort de la cible au bon format { item: { id, count } }, donc desormais 100% ramassable.",
      "Base Plate regeneree automatiquement (bump v0.13.2) : squad de poulets hors villa + entree de mine profonde avec teleportation automatique en s approchant.",
      "Champ de houe : rendu ameliore avec 4 sillons/rangees paralleles style Minecraft et progression visuelle d humidite."
    ]
  },
  {
    versionHtml: 'v0.13.1 &mdash; Patch Correctifs Lances, Houe, Plages, Poulets &amp; Base Plate',
    itemsHtml: [
      "Lances : rendues AU-DESSUS des animaux/monstres pour etre bien visibles quand elles sont plantees, et ne despawnent plus hors champ de vision (tombent toujours au sol a la mort de la cible).",
      "Houe (bois, pierre, silex, fer) : sprite refait en vraie houe en equerre (style Minecraft).",
      "Deblocage automatique des recettes en recuperant un item dans un coffre (ex : dague en silex).",
      "Plages : largeur variable (petites, grandes et larges) toujours liees a l eau, jamais isolees en foret.",
      "Base Plate mise a jour avec une squad de poulets, une entree de mine profonde et les nouveaux items v0.13 (lance en fer, houe en fer, graines de ble, Epee de l Oeil) + nouvelle suite 7 dans CEPA."
    ]
  },
  {
    versionHtml: 'v0.13.0 &mdash; Agriculture, Lances, Poulets, Mines &amp; Eyeman',
    itemsHtml: [
      "Graines de ble (25% en creusant), houes (bois, pierre, silex, fer), parcelles cultivees avec progression d humidite, arrosoir en fer et seau polyvalent (transfert gourde/arrosoir + traite des vaches en 3 clics).",
      "Farine, pain nutritif (soin eleve, 0 eau), oeuf cuit (+100 faim), livre inscriptible/signable avec plume, et gateau (sans sucre ajoute, note dans le Codex).",
      "Lances (bois, pierre, silex, fer) : attaque au clic gauche et lancer au clic droit (restent plantees sur la cible jusqu a sa mort puis tombent au sol).",
      "Poulets en groupes (vitesse +10% en fuite, reaction calme a la plume) ; mines fermees (serrees, grandes, profondes) avec minerai de fer et Eyeman (teleportation anti-mur, libere les Eyemen dans l Overworld a sa mort) + Epee de l Oeil (CD 30s) au Combineur."
    ]
  },
  {
    versionHtml: 'v0.12.16.5 &mdash; Dernier rééquilibrage avant v0.13',
    itemsHtml: [
      "Chargement des chunks rapproche (rayon passe de 2 a 1 chunk autour du joueur) pour des chargements beaucoup plus rapides et legers.",
      "Generation logique des plages (world.js) : le sable ne se genere desormais qu au bord reel de l eau (plus aucune parcelle de plage isolee au milieu d une foret).",
      "Harmonisation complete de tous les menus (Pause, Game Over, Inventaire, Four, Fonderie, Purificateur, Coffre, Cadavre, Bestiaire, Controles, Carte) avec la DA sombre/braise de Claude.",
      "Nouveau bouton Analyse profonde (Monde/Bugs) dans cepa.html : genere et copie un bilan complet (sable isole, animaux/mobs coinces, erreurs console et coherence des recettes)."
    ]
  },
  {
    versionHtml: 'v0.12.16.4 &mdash; Hotfix Clic Droit &amp; Caméra CEPA',
    itemsHtml: [
      "Correction de screenToWorld() dans state.js : prise en compte de la taille reelle du canvas/ecran et du zoom courant (utile lorsque cepa.html est ouvert ou que la camera est deplacee).",
      "Stabilisation du test souris CEPA dans cepa.js : centrage de la camera sur le joueur sandbox avec zoom 1 pour verifier le clic droit de pose de maniere fiable."
    ]
  },
  {
    versionHtml: 'v0.12.16.3 &mdash; Stockage IndexedDB pour les Mondes &amp; Liaison CEPA',
    itemsHtml: [
      "Nouveau module db.js (IndexedDB CinderSurvivalsDB) : les mondes sauvegardes sont stockes dans la base IndexedDB du navigateur (grande capacite disque, bien superieure a la limite de ~5 Mo du localStorage) avec migration automatique des anciennes sauvegardes et repli localStorage.",
      "Liaison avec CEPA (cepa.js &amp; cepa.html) : affichage en direct de l espace utilise dans IndexedDB, dans localStorage et du quota estime du navigateur via navigator.storage.estimate()."
    ]
  },
  {
    versionHtml: 'v0.12.16.2 &mdash; Menu Claude Figé &amp; Léger + CEPA Temps Réel',
    itemsHtml: [
      "Menu principal allege : tout le decor (ciel, lune, montagnes, sapins, etoiles, sol, pierres, buches et lucioles) est fige en cache ; seules la flamme du feu de camp et ses particules montantes restent animees, et le rendu du monde en fond est mis en pause sur le menu pour eviter la latence.",
      "Synchronisation temps reel Jeu <-> CEPA : le jeu diffuse en continu son etat (mode, survie, position, vitaux, objet tenu, erreurs console) via BroadcastChannel et localStorage vers cepa.html et l onglet CEPA."
    ]
  },
  {
    versionHtml: 'v0.12.16.1 &mdash; Hotfix Menu Claude &amp; Modales',
    itemsHtml: [
      "Scene du feu de camp de Claude retablie : fond de #main-menu rendu transparent et empilement z-index corrige pour afficher montagnes, lune, sapins, feu, braises et lucioles.",
      "Correction ouverture des modales (Mes survies, Nouvelle survie, Succes, Parametres, Update log) : passage de .modal-overlay en z-index 60 au-dessus du menu.",
      "Harmonisation visuelle des modales avec la DA sombre/braise de Claude (Chakra Petch, bordures fines dorees, coins coupes).",
      "Bouton Relancer de CEPA dans Parametres reconnecte a runCepaDiagnostics() et scene du menu lancee correctement au demarrage."
    ]
  },
  {
    versionHtml: 'v0.12.16 &mdash; Nouveau menu principal (design Claude)',
    itemsHtml: [
      "Integration exacte du menu principal de Claude : scene animee du feu de camp la nuit (etoiles, montagnes, sapins, braises et lucioles), logo SVG et boutons verticaux.",
      "Bouton Continuer connecte a la derniere survie sauvegardee, bouton Nouvelle survie direct et navigation clavier (fleches haut/bas)."
    ]
  },
  {
    versionHtml: 'v0.12.15 &mdash; Graphismes HD : transitions douces, sol vivant &amp; lueur chaude',
    itemsHtml: [
      "Transitions de terrain douces : fondu progressif entre l herbe, la foret et les bouleaux (fini les bords carres entre biomes).",
      "Sol plus vivant : grandes taches de lumiere et d ombre douces qui cassent la repetition des tuiles, et taches de texture par tuile plus discretes.",
      "Nuit : petite braise chaude autour du joueur (la lumiere de base n etait que verte). La Torche garde son halo habituel."
    ]
  },
  {
    versionHtml: 'v0.12.14 &mdash; Textures sans coutures &amp; Tutoriel sous la minimap',
    itemsHtml: [
      "Sol plus propre : les taches de texture de l herbe, du sable et du bouleau ne sont plus coupees net sur les bords des tuiles. Le quadrillage carre visible a l ecran, surtout la nuit, disparait.",
      "Interface : le cadre Objectif du tutoriel ne cache plus les coordonnees (X, Y) sous la minimap sur les ecrans de plus de 820 px."
    ]
  },
  {
    versionHtml: 'v0.12.13.1 &mdash; Hotfix SyntaxError in cepa.js',
    itemsHtml: [
      "Correctif SyntaxError (Invalid or unexpected token) dans cepa.js : remplacement d un saut de ligne brut dans lines.join() par l echappement \\n."
    ]
  },
  {
    versionHtml: 'v0.12.13 &mdash; CEPA Bug Analyzer, Canteen Codex Fusion &amp; Logic Fixes',
    itemsHtml: [
      "Nouveau systeme CEPA (cepa.js + cepa.html + onglet CEPA dans Parametres) : playtest bot autonome, graphique FPS temps reel, moniteur memoire localStorage, audit universel des donnees, scanner de collisions/spawns, capteur console et generateur de rapport IA pret a copier.",
      "Marteau &amp; constructions naturelles : interdiction de reparer ou fortifier les structures naturelles (cabanons abandonnes) ; remontee de la barre de cout de reparation (#cost-prompt) au-dessus de la barre rapide agrandie.",
      "Spawn des animaux corrige : verification des collisions avec les arbres, rochers et structures lors de l apparition des troupeaux de vaches, moutons et cochons (plus degagement automatique sur les sauvegardes existantes).",
      "Gourde Purificatrice en main en temps reel : affichage dynamique de ses deux doses (pure, salee ou vide) directement dans la main du joueur.",
      "Bestiaire &amp; Etabli ameliores : fusion des variantes de la Gourde en Cuir et de la Grande Gourde en Cuir en 1 fiche chacune avec leurs 3 sprites d etats cote a cote, et ajout d un mini pop-up d apercu au survol des recettes dans l etabli."
    ]
  },
  {
    versionHtml: 'v0.12.12 &mdash; Mouse Controls Restore, World Loading Screen &amp; Live Synced Diagnostics',
    itemsHtml: [
      "Restauration complete des controles souris dans input.js : Clic Gauche (attaquer / recolter / tirer), Clic Droit (boire / manger / poser etabli & murs / dormir + blocage du menu contextuel navigateur) et Molette (changement de slot barre rapide).",
      "Ecran de chargement lors de la reinitialisation d une survie : progression visuelle etape par etape (~1.8s) avant le lancement du nouveau monde.",
      "Tests diagnostiques synchronises et reels (tests.js &amp; test-cinder.html) : execution progressive avec spinner visible a chaque relance, verification reelle des clics souris gauche/droit, et synchronisation en direct entre Parametres et test-cinder.html."
    ]
  },
  {
    versionHtml: 'v0.12.11 &mdash; Chest Drop Physics, Cabin Chest Restore &amp; Console Test Guard',
    itemsHtml: [
      "Correctifs critiques dans combat.js : restauration des imports manquants (getTileAtGrid et closeTreasureMapModal) qui provoquaient une erreur console lors de l apercu de construction ou de la carte.",
      "Casse des coffres corrigee : casser un coffre (ou le demonter sac plein) ne pose plus de cadavre au sol, rend +1 Bois et ejecte tous les objets du coffre au sol avec la meme animation de flottement et despawn a 10s que les items jetes.",
      "Restauration unique et soignee des coffres de cabane abandonnee : sur les survies existantes, supprime le cadavre accidentel pose sur le plancher de la cabane et remet le coffre a sa place une seule fois (marqueur cabinChestFixV01211), sans jamais reinitialiser les coffres sur les nouveaux mondes.",
      "Suite de tests renforcee (tests.js &amp; test-cinder.html) : capture directe des erreurs de la console du jeu (console.error, erreurs runtime, 404) et simulation reelle de la casse de coffre, de la construction et du rendu."
    ]
  },
  {
    versionHtml: 'v0.12.10.1 &mdash; Hotfix SyntaxError &amp; Favicon',
    itemsHtml: [
      "Correctif SyntaxError au demarrage : suppression de la double declaration de 'darkness' dans render_world.js.",
      "Correctif erreur console 404 sur favicon.ico : ajout d une icone SVG embarquee dans index.html et test-cinder.html."
    ]
  },
  {
    versionHtml: 'v0.12.10 &mdash; Modular Architecture, Safe Saves &amp; Survival Rebalance',
    itemsHtml: [
      'Sauvegardes securisees et decoupees : chaque survie est desormais stockee dans sa propre cle (cinder_survival_&lt;id&gt;) avec un index leger, sans reecrire toutes les parties toutes les 10s. Detection reelle des erreurs de quota (QuotaExceededError) avec bandeau d alerte visible et export immediat en .json.',
      'Decoupage modulaire des gros fichiers : extraction des trous (holes.js), des tresors (treasure.js), du journal de versions (changelog.js), du mode tactile charge a la demande (touch.js) et separation du moteur de rendu en 4 modules (render_world.js, render_entities.js, render_lighting.js, render_ui.js).',
      'Centralisation des durabilites : creation de normalizeItemDurability() dans inventory.js relie directement a data.js (suppression du 300 ecrit en dur).',
      'Equilibrage Survie exigeante : reduction totale de l armure en cuir ajustee a 32% (Casque 7%, Plastron 15%, Jambieres 10%) avec durabilites conservees (100/150/125), et coffres au tresor reequilibres (4 a 5 lots aleatoires + outil/arme en bouleau entre 60% et 85% de durabilite).',
      'Suite de tests automatiques evolutive (tests.js + test-cinder.html) : verification reelle des nouveautes au demarrage, consultable en direct dans Parametres ou via test-cinder.html.',
    ]
  },
  {
    versionHtml: 'v0.12.9.4 &mdash; Exterior Door Orientation Fix',
    itemsHtml: [
      "Correctif orientation des portes vues de l'exterieur : la facade exterieure sous le toit respecte desormais strictement la rotation reelle de la porte (droite/gauche ou haut/bas) au lieu de basculer par defaut vers le bas.",
    ]
  },
  {
    versionHtml: 'v0.12.9.3 &mdash; Hole Memory &amp; Tile-by-Tile AI Pathfinding Fix',
    itemsHtml: [
      "Correctif definitif des trous (Terre &amp; Sable) : reboucher un trou vide ne supprime plus sa memoire ; recreuser sur la meme case redonne toujours exactement la meme variante (profond, caillouteux/coquillages ou normal) a l'infini, sans jamais faire reapparaitre de recompenses naturelles.",
      'Refonte de l\'IA "Remise en question" avec vrai Pathfinding case par case (BFS) : les Zombies et Squelettes bloques sur un mur tracent un chemin case par case pour contourner l\'obstacle et trouver votre entree ou votre porte ; les Vaches, Moutons et Cochons tracent un chemin case par case vers la case atteignable la plus eloignee de vous en contournant murs, arbres et rochers.',
    ]
  },
  {
    versionHtml: 'v0.12.9.2 &mdash; Item Drop, Quick Chest Transfer &amp; Hole Persistence',
    itemsHtml: [
      "Drop d'items (style Minecraft) : glissez un objet hors de l'inventaire ou appuyez sur A (D-Pad Droite manette / bouton JETER mobile) pour jeter l'objet tenu au sol. Les objets flottent et disparaissent automatiquement apres 10 secondes.",
      "Transfert rapide Coffre &harr; Inventaire : Clic Molette (PC), bouton Y (Manette) ou Double-Tap (Mobile) sur un objet pour l'envoyer instantanement dans le coffre ou le ramener dans votre sac.",
      'Persistance exacte des trous (Terre &amp; Sable) : reboucher puis recreuser au meme endroit redonne toujours exactement la meme variante de trou indefiniment, sans jamais faire reapparaitre les recompenses naturelles.',
      "Mapping complet Clavier, Manette (D-Pad Gauche : Carte du Monde, D-Pad Droite : Jeter) et Mobile (bouton JETER en jeu et dans l'inventaire).",
    ]
  },
  {
    versionHtml: 'v0.12.9.1 &mdash; AI Rethink, Craft Discovery &amp; Regrowth Patch',
    itemsHtml: [
      'Equilibrage nocturne : cap strict a 4 Squelettes maximum simultanes (taux reduit), laissant les Zombies mener la pression de la nuit.',
      'Nouvel etat IA "Remise en question" (rethink) : chaque seconde, toutes les creatures (animaux et monstres) detectent si elles foncent dans un mur ou un cul-de-sac et choisissent un itineraire de sortie degage.',
      "Decouverte progressive des crafts + Notifications bleues : les recettes se debloquent uniquement apres avoir recolte leurs materiaux, avec notification bleue dediee (craft de base limite a l'Etabli et au set en bois).",
      "Nouvelle UI de craft style ARK / Minecraft : grille visuelle d'icones + panneau d'apercu detaille avec ingredients et bouton Fabriquer, et barre rapide agrandie de +50%.",
      'Anti-farm infini des trous (2 etats : fouille / non fouille), repousse naturelle des arbres et buissons a baies (50% de chance de laisser une pousse, hors Grand Bouleau), sprite Epee en Pierre Bouleau bien distinct, et orientation realiste de la Torche en main.',
    ]
  },
  {
    versionHtml: 'v0.12.9 &mdash; Complete Survival Encyclopedia',
    itemsHtml: [
      "Encyclopedie complete du Bestiaire (86 fiches detaillees) : chaque creature, ressource, nourriture, outil, arme, armure, gourde, station et construction dispose desormais de vraies Observations de terrain (plusieurs phrases completes) et de Notes d'expedition totalement distinctes (astuces cachees, synergies et comportements), sans aucun doublon.",
      'Confort de lecture ameliore dans le Bestiaire (interligne aere et defilement fluide pour les fiches longues).',
    ]
  },
  {
    versionHtml: 'v0.12.8 &mdash; Field Journal, Window Raycast &amp; Physics Patch',
    itemsHtml: [
      "Bestiaire refait (carnet de terrain immersif) : statistiques affichees discretement sous le sprite, vraies observations naturalistes et notes d'expedition sans langage technique, et descriptions d'etabli epurees.",
      "Correctif fenetres anti-X-Ray : vrai lancer de rayons depuis chaque Mur Vitre, bloque net par les murs et portes fermees (une fenetre entre deux pieces ne revele plus l'exterieur).",
      'Collisions murs corrigees : collision carre exacte sur les murs et portes pour glisser fluidement le long des parois en diagonale sans jamais bloquer.',
      'Spawn nocturne eparpille : distance minimale imposee entre chaque creature nocturne a son apparition (fini les groupes colles en armee).',
      "Nuit exterieure +30% plus sombre &amp; optimisation nocturne : obscurite plus angoissante dehors, calculs de lumiere optimises, retrait des reflets clignotants dans l'eau et compteur de FPS discret.",
    ]
  },
  {
    versionHtml: 'v0.12.7 &mdash; Off-Hand Torch, Atmosphere &amp; Polish Patch',
    itemsHtml: [
      'Main secondaire (Off-Hand) : nouveau 4e slot "Main Gauche" dans Equipement pour equiper une Torche ou Torche en Os et eclairer tout en attaquant.',
      'Fourneau corrige : memes barres visuelles animees (flamme verticale + progression de fusion) que le Four et le Purificateur.',
      "Constructions vs Structures naturelles : vos constructions et toute la villa de la Base Plate ne sont plus cassables a l'outil (uniquement demontables avec X). Seules les structures naturelles (cabanons) se cassent a l'outil/main pour donner 1 Bois ou 1 Pierre.",
      "Nuit &amp; Masque interieur corriges : nuit equilibree dehors, noir quasi total autour d'une maison fermee la nuit, et suppression complete de la micro-bordure claire autour des murs.",
      "3 ajouts Graphismes &amp; Immersion : panaches de fumee (feux/fours/fourneaux) et particules de biome (feuilles de bouleau, grains de sable sur les plages), ecume/scintillements et eclaboussures dans l'eau, et fenetres illuminees chaleureusement de l'exterieur la nuit.",
    ]
  },
  {
    versionHtml: 'v0.12.6 &mdash; Window Vision, Pitch-Black Night &amp; Structure Breaking',
    itemsHtml: [
      'Murs Vitres refaits (3D dedans / dehors) : conservent la vraie texture du Mur Bois ou Mur Pierre avec la fenetre incrustee, et ressortent en 3D avec rebord sur la facade exterieure vus de dehors.',
      'Champ de vision des fenetres en arc de cercle oriente : grand arc tres large de jour pour guetter loin dehors, et arc reduit la nuit.',
      "Nuit noire intense dehors : l'exterieur devient quasi totalement noir sans source de lumiere (torche, feu de camp, four/fourneau allume).",
      "Destruction de toutes les structures : toutes les constructions (naturelles ou posees) sont cassables a la hache, pioche ou main selon leur materiau, et ne rendent que 1 Bois (bois) ou 1 Pierre (pierre) lorsqu'elles sont detruites a l'outil.",
      "Base Plate mise a jour : Fourneau installe directement dans l'atelier de la villa (+ Sable et Verre dans le coffre de materiaux).",
    ]
  },
  {
    versionHtml: 'v0.12.5 &mdash; Fullscreen Map, Smelter &amp; Glass Update',
    itemsHtml: [
      'Grande Carte en vrai plein ecran (touche U) : vue bord a bord avec zoom, deplacement, icone tete de mort sur votre dernier cadavre (marqueur de lit retire) et systeme complet de marqueurs personnalises (nom, couleur et icone custom visibles sur la carte et la minimap).',
      "Correctif critique Tresors : sauvegarde complete des tresors et trous + verification directe des Cartes au Tresor du sac pour garantir l'apparition du Coffre au Tresor.",
      '3 variantes de squelettes (anciens cadavres) avec butin et durabilites aleatoires equilibres.',
      'Sable &amp; Plages : trous de sable visuels sur les plages, butin coherent (Sable au lieu de pierre/bois), et Tas de Sable naturels sur les plages recoltables uniquement a la Pelle.',
      'Nouvelle station &mdash; Fourneau (fusion de materiaux, hors nourriture) : fond le Sable en Verre en temps reel (pret pour de futurs materiaux).',
      "Murs Vitres (Bois &amp; Pierre) : murs avec fenetre qui laissent voir l'exterieur (meme la nuit) lorsque vous vous en approchez depuis l'interieur de votre maison.",
    ]
  },
  {
    versionHtml: 'v0.12.4 &mdash; Xaero Map, Relics &amp; Birch Giants Update',
    itemsHtml: [
      'Minimap &amp; Carte du Monde style Xaero (touche U) : biome dynamique en anglais (Birch Biome, Rock Biome, Forest, Plains, Beach, Ocean), coordonnees X/Y en direct, radar creatures et Grande Carte du Monde interactive (zoom, deplacement, recentrage) ouvrable a tout moment avec U, separee de la Carte au Tresor parchemin.',
      'Tresors &amp; Coffre au Tresor refaits : detection fiable (herbe &amp; sable, tolerance 2 cases), nouveau sprite de Coffre au Tresor dore dans son trou creuse, et animation de la Carte au Tresor qui se dechire quand le coffre est vide.',
      "Anciens cadavres distincts : nouveau sprite squelettique en haillons (bien different du joueur), trouvables rarement a l'air libre ou en creusant.",
      "Cabanons abandonnes corriges &amp; plus rares : 100% PV au spawn (zero barre de vie), aucun animal bloque dedans, plus rares, et impossible de les demonter avec X (il faut les casser a l'outil ou a la main).",
      'Grand Arbre de Bouleau (Big Birch Tree) : 320 PV, hache requise, donne 10 Bois de Bouleau, limite a 1 maximum par biome Birch.',
    ]
  },
  {
    versionHtml: 'v0.12.3 &mdash; Drag &amp; Drop &amp; UI Memory Patch',
    itemsHtml: [
      "Glisser-deposer (Drag &amp; Drop) style Minecraft : deplacez directement vos objets entre le sac, la barre rapide, les slots d'armure, les coffres, le Four et le Purificateur (le clic classique et Shift+Clic restent actifs).",
      "Memoire des interfaces par survie : l'inventaire, l'Etabli, le Combineur et le Bestiaire retiennent automatiquement votre dernier onglet ou categorie (sauvegarde par joueur).",
      "Correctif HUD Eau &amp; Armure : la barre d'oxygene se place desormais proprement a droite du logo bouclier sans jamais se chevaucher.",
    ]
  },
  {
    versionHtml: 'v0.12.2 &mdash; Armor Visuals, Birch Ultra &amp; Mobile Update',
    itemsHtml: [
      'Correctif outils en main : les pelles et outils renforces au bouleau sont desormais tenus bien droits.',
      'Armure visible en jeu : le Casque, le Plastron et les Jambieres en cuir apparaissent directement sur votre personnage en jeu quand vous les equipez.',
      'HUD Armure epure : affiche uniquement le logo bouclier, et precise le % exact de protection au survol de la souris.',
      "Inventaire refait : switch par fleches (&lsaquo; &rsaquo;) en haut entre Craft et Equipement, avec apercu realiste de votre personnage en T-shirt bleu et ses 3 slots d'armure.",
      '3 variantes visuelles de trous : trou normal, trou pierreux et trou profond (meme mecanique).',
      'Biome Bouleau en mode Ultra : nouvelle texture organique detaillee (herbe claire, taches de lumiere et feuilles de bouleau au sol).',
      "Compatibilite Mobile complete : stick virtuel 360&deg;, visee tactile et boutons d'action (detection automatique + option dans Parametres).",
    ]
  },
  {
    versionHtml: 'v0.12.1 &mdash; Relics &amp; UI Polish Patch',
    itemsHtml: [
      "Interface d'armure style Minecraft / ARK : apercu en direct de votre personnage equipe + 3 slots verticaux (Casque, Plastron, Jambieres) a cote dans l'inventaire.",
      "Carte au Tresor refaite (touche U) : croix rouge visible directement sur la minimap, touche U pour agrandir la carte sur l'ecran tout en pouvant marcher librement, et coffre au tresor qui sort visuellement de terre quand vous creusez.",
      'Trous &amp; pieges ameliores : les pierres et bouts de bois trouves en creusant apparaissent physiquement au fond du trou (Clic Droit ou E pour ramasser), et taper un mob piege ne le fait plus sortir du trou avant la fin de son timer.',
      'Base Plate : vrai biome Foret de Bouleaux (sol vert clair + bouleaux + cochons) ajoute juste a cote de la villa.',
      'Polish visuel : durabilite affichee entre parentheses au survol (ex. 55/100) et portes exterieures integrees proprement dans la facade sous le toit.',
    ]
  },
  {
    versionHtml: 'v0.12.0 &mdash; Birch &amp; Relics Update',
    itemsHtml: [
      'Nouveau biome &mdash; Foret de Bouleaux (Birch) : bouleaux blancs donnant du Bois de Bouleau et cochons sauvages.',
      'Nouvel animal &mdash; Le Cochon : donne des Cotelettes de Porc crues (+20 Faim), cuites au Four (+52 Faim, +24 Vie), avec fiche complete au Bestiaire.',
      '3 Pelles (Bois, Pierre, Silex) &amp; Creusage : creusez des trous qui piegent toutes les creatures (~10s) et le joueur (maintenir une direction pour grimper), cachez des items dedans (E), rebouchez avec la pelle (Clic Droit), et decouvrez parfois des ressources ou un ancien cadavre.',
      'Cabane Abandonnee &amp; Carte au Tresor : explorez les cabanes abandonnees (et celle a cote de la villa sur la Base Plate) pour trouver une Carte au Tresor style Minecraft, puis creusez a la croix rouge pour deterrer un coffre au tresor.',
      'Durabilite sur tous les outils + Renforcement au Bouleau (Combineur) : double la durabilite des outils en pierre (300) avec un manche blanc strie bouleau.',
      "Armures en Cuir (Casque, Plastron, Jambieres) : 3 slots d'armure dedies dans l'inventaire, indicateur de protection (%) dans le HUD, jusqu'a -45% de degats recus avec durabilite.",
      "QOL Craft : les recettes actuellement craftables s'affichent desormais toujours en priorite en haut dans l'Etabli, le Combineur et le craft a main nue.",
    ]
  },
  {
    versionHtml: 'v0.11.6 &mdash; Modular Refactor &amp; Feedback Patch',
    itemsHtml: [
      'Refactor interne : code decoupe en 12 modules ES propres (state, toasts, codex, keybinds, saves, inventory, crafting, tutorial, stations, ai, combat, input + main), aucun changement de format de sauvegarde.',
      'Ecran de mort securise : delai anti-clic accidentel de 1 seconde a la mort pour eviter de reapparaitre par reflexe en plein combat.',
      "Os plus fiables : les squelettes donnent desormais 1 a 2 Os (40% de chance d'en avoir 2), les zombies ont 25% de chance de donner 1 Os et les vaches 30% de chance de donner 1 Os.",
      "Moutons mieux repartis : presence garantie d'un couple de moutons a proximite du depart et meilleure repartition moutons/vaches dans les chunks.",
      "Four &amp; Purificateur plus clairs : message et son d'alerte si la case est occupee par un autre objet ou s'il manque du combustible.",
      "Notifications de succes affinees tout en haut de l'ecran pour rester tres visibles sans masquer le titre du Four ou des fenetres.",
    ]
  },
  {
    versionHtml: 'v0.11.5 &mdash; Universal Lock-On &amp; Drag-Build Patch',
    itemsHtml: [
      'Lock-On universel (toutes les creatures) : fonctionne desormais sur les monstres agressifs (reticule rouge) ET sur les animaux passifs comme les vaches et moutons (reticule vert/dore), avec legere priorite aux ennemis proches en combat.',
      "Construction continue (glisser-poser) : maintenez Clic Droit sur PC (ou LT / L2 a la manette) en deplacant le curseur pour tracer d'un seul trait des rangees de murs, sols ou toits.",
      "Compteur sur l'apercu de construction : le nombre exact d'elements restants dans votre sac s'affiche directement sur le carre d'apercu au sol (ex. x14).",
    ]
  },
  {
    versionHtml: 'v0.11.4 &mdash; Lock-On &amp; FPS Optimization Patch',
    itemsHtml: [
      "Verrouillage d'ennemi (Lock-On) : appuyez sur R3 (Clic Stick Droit) a la manette ou Ctrl sur PC (modifiable dans Commandes) pour activer/desactiver le verrouillage de la camera et de la visee sur la creature la plus proche.",
      'Optimisation FPS majeure (nuit &amp; exploration longue) : index spatial par case 100% invisible (zero changement sur les reactions et le pathfinding des mobs), mise en veille automatique des troupeaux hors champ de vision et nettoyage des monstres perdus trop loin.',
    ]
  },
  {
    versionHtml: 'v0.11.3 &mdash; Gamepad &amp; QOL Update',
    itemsHtml: [
      'Support Manette complet (Bluetooth &amp; filaire PC) : deplacement 360&deg; Stick Gauche, visee &amp; curseur virtuel Stick Droit, RT/R2 Taper, LT/L2 Poser/Utiliser, LB/RB Hotbar, A/Croix Interagir/Cliquer, X/Carre Sac/Etabli, Y/Triangle Tourner/Transfert rapide, B/Rond Demonter/Fermer, Fleches Haut/Bas Manger/Boire, Start Pause.',
      "Progression visible au-dessus des Fours &amp; Purificateurs : barre d'avancement en temps reel + pastille lumineuse quand une viande cuite ou une gourde douce est prete.",
      'Coffre : nouveau bouton "Trier le coffre" a cote de "Ranger les doublons".',
      'Apercu du rayon de lumiere : cercle discret indiquant la zone eclairee la nuit avant de poser un Feu de Camp ou une Torche en Os.',
      'Boussole Cadavre &amp; Lit amelioree : affiche desormais la distance exacte en metres (ex. STUFF 42m / LIT 18m).',
      "Consommation rapide : nouvelles touches modifiables Manger (F / Haut manette) et Boire (G / Bas manette) pour se nourrir ou boire de l'eau douce en priorite sans lacher son arme.",
    ]
  },
  {
    versionHtml: 'v0.11.2 &mdash; Clarity &amp; QOL Patch',
    itemsHtml: [
      "Sprites Eau Salee vs Eau Douce refaits : l'eau salee est desormais vert-grisatre trouble avec cristaux de sel blancs, tandis que l'eau pure brille d'un bleu vif.",
      'Gourde Purificatrice ultra lisible : 2 vraies doses rondes affichees en temps reel sur le sprite (sombre = vide, vert-gris + sel = salee, bleu vif = pure) et barre bleue de purification agrandie.',
      "Compteur de fleches sur l'Arc : le stock total de fleches s'affiche directement sur le slot de l'Arc (en rouge a 0).",
      'Coffre : nouveau bouton "Ranger les doublons" pour deposer en un clic tous les objets de votre sac deja presents dans le coffre.',
      'Marteau : affichage des PV exacts de la structure visee (ex. 310 / 440 PV) directement dans le carre jaune.',
      'Alertes sonores critiques discretes (battement de coeur si Vie/Faim/Soif basse, bulle critique si Oxygene bas) et repere Nord (N) + distance vers votre Lit sous la minimap.',
    ]
  },
  {
    versionHtml: 'v0.11.1 &mdash; Purifier &amp; Deep Water Patch',
    itemsHtml: [
      "Eau Salee &amp; Purificateur d'Eau (Etabli, ouvert avec E) : impossible de boire directement au lac ; remplir une gourde donne de l'eau salee (+45 Soif, -12 Faim). Le Purificateur d'Eau transforme tres vite (2,5s) vos gourdes salees en eau douce (+55 Soif, 0 malus) avec du Bois ou du Charbon.",
      "Nouvelle fusion au Combineur — Gourde Purificatrice : fusionnez 1 Gourde en Cuir + 1 Purificateur d'Eau + 5 Silex + 5 Charbon + 10 Pierre + 10 Bois + 10 Cuirs. Purifie automatiquement 1 dose d'eau salee toutes les 30s (barre bleue en haut du slot), meme dans votre sac !",
      "Pathfinding Eau profonde corrige : zombies et squelettes n'ont plus peur de vous poursuivre en eau profonde si c'est le seul chemin ou si vous y nagez ; vaches et moutons basculent franchement dans l'eau (meme profonde) s'ils sont coinces dans une impasse contre la rive.",
      "Equilibrage &amp; QOL : barre d'oxygene affichee uniquement dans l'eau et sans texte 15s, animaux et monstres plus frequents, et etape de construction d'abri retiree du tutoriel.",
    ]
  },
  {
    versionHtml: 'v0.11 &mdash; Tides &amp; Orchard Update',
    itemsHtml: [
      "Nage &amp; Profondeur d'eau : traversez l'eau claire (peu profonde, -30% vitesse, tete hors de l'eau) et l'eau bleu fonce (profonde, -50% vitesse, sous l'eau avec barre d'Oxygene de 15s sous les jauges principales).",
      "IA Eau universelle : les animaux (vaches, moutons et futurs animaux) ne foncent plus jamais dans l'eau et longent les rives pour fuir ; zombies et squelettes ne spawnent jamais dans l'eau et contournent toujours par la terre en priorite.",
      "Nouvelle variante rare — Grand Arbre a Pommes : donne +5 Bois ainsi que 1 Pomme (80%) ou 3 Pommes (20%) a l'abattage (Hache requise).",
      'Bestiaire plus authentique : les arbres, rochers, animaux et monstres ne se debloquent desormais que lorsque vous les cassez ou les tuez.',
    ]
  },
  {
    versionHtml: 'v0.10.4 &mdash; Room Vision &amp; AI Polish Patch',
    itemsHtml: [
      'Vision piece par piece &amp; effet maison close corrige : ouvrir une porte interieure ne coupe plus l assombrissement exterieur ; fermer la porte d une salle (ex. Salle des Coffres) isole cette salle et plonge le reste dans l ombre.',
      'Zoom interieur recalibre : entrer dans une maison ou une piece fermee cadre proprement tout l interieur, de jour comme de nuit.',
      'Pathfinding Vaches &amp; Moutons corrige : fuite coordonnee du troupeau avec vrai contournement des arbres, rochers et lacs (fini les animaux qui courent dans le mauvais sens).',
      'Squelettes reequilibres : ils reculent nettement moins vite et ralentissent en tirant, ce qui les rend rattrapables au corps a corps.',
      'Generation du monde plus propre : vraies plaines aerees, forets denses, zones rocheuses distinctes et poches de charbon plus rares que la pierre et le bois.',
      'Tutoriel plus visuel : mise en evidence du bouton Sac lors des etapes de craft.',
    ]
  },
  {
    versionHtml: 'v0.10.3 &mdash; Balance &amp; Comfort Update',
    itemsHtml: [
      "Cycle Jour/Nuit reequilibre (10 min) : 6 min 30 de jour, 42 s de crepuscule, 2 min de nuit et 48 s d'aube (horloge, ombres solaires et lumieres recalibrees).",
      'Faim et Soif ralenties : baisse de faim (~12 min) et de soif (~8 min 20) bien plus confortables tout en gardant la difficulte en cas de manque.',
      'Tutoriel de depart (5 objectifs) sous la minimap sur les nouvelles survies, avec bouton Passer et mise a jour automatique.',
      'Touches modifiables (Parametres / Pause &rarr; Commandes) : pre-reglages AZERTY / QWERTY, anti-conflit automatique et prompts dynamiques.',
      'Securisation des sauvegardes : export .json direct depuis Pause avec etat du dernier export, rappel intelligent configurable, et export/import global complet depuis Mes Survies.',
    ]
  },
  {
    versionHtml: 'v0.10.2 &mdash; Visual Overhaul',
    itemsHtml: [
      'Terrain &amp; Eau nouvelle generation : textures organiques pre-calculees (herbe nuancee, sous-bois, sable granule et humide, eau turquoise sur les bords et bleu profond au large, nenuphars fleuris).',
      "Ombres solaires dynamiques &amp; relief 2.5D : les ombres des arbres, rochers et batiments tournent et s'allongent selon l'heure du jour ; sols, murs et toits enrichis avec texture et epaisseur.",
      'Ambiance &amp; Vie naturelle : fumee legere au-dessus des feux de camp et fours allumes, feuilles/pollens portes par le vent le jour, lucioles avec halo la nuit, trainee lumineuse sur les fleches et cycle lumineux complet.',
      'Personnages &amp; Creatures plus vivants : animation de respiration/marche plus fluide et meilleurs contrastes.',
      'Interrupteur Graphismes : ULTRA / CLASSIQUE dans Parametres et Pause pour basculer a tout moment.',
    ]
  },
  {
    versionHtml: 'v0.10.1 &mdash; Grounded Codex &amp; Advancement Tree',
    itemsHtml: [
      'Refonte du Bestiaire (style Grounded) : fenetre beaucoup plus grande avec liste a gauche et fiche detaillee a droite (grand sprite, Informations de base + paragraphe Informations bonus pour absolument chaque element du jeu).',
      'Arbre de Succes (style Minecraft) : grand plateau navigable a la souris (clic-glisser) ou les 20 succes sont tries par branches reliees entre elles.',
      "Interrupteur Mode trie (ON / OFF) dans les Parametres du Bestiaire pour basculer librement entre l'arbre de succes trie et la grille classique (valable en jeu et dans le menu principal).",
      "Notifications agrandies en haut au milieu : les alertes de Bestiaire et de Succes sortent desormais du haut de l'ecran en grand format bien visible.",
    ]
  },
  {
    versionHtml: 'v0.10 &mdash; Codex &amp; Achievements Update',
    itemsHtml: [
      'Nouvelle construction — Le Bestiaire (Etabli, ouvert avec E) : recense automatiquement toutes les creatures, animaux, ressources, outils et constructions decouverts, avec fiches detaillees, notifications en bas a gauche et onglet Parametres dedie.',
      '20 Succes : debloquez 20 succes lies a votre survie, consultables dans le Bestiaire en jeu et depuis le Menu Principal.',
      "Upgrade graphique 2.5D : relief et ombres portees autour des batiments et stations, sable humide au bord de l'eau, nenuphars et eclairage plus riche.",
      "Correctifs : vision exterieure faiblement perceptible la nuit en maison close (mobs exterieurs toujours caches), portes interieures masquees depuis dehors, et renforts en bois des murs fortifies visibles depuis l'exterieur.",
    ]
  },
  {
    versionHtml: 'v0.9.6 &mdash; Villa &amp; Repair Patch',
    itemsHtml: [
      'Zoom ameliore : camera de base plus rapprochee des le spawn, et zoom interieur ajuste a votre maison (encore plus serre la nuit).',
      "Portes visibles de l'exterieur : distinguez clairement vos portes depuis dehors et voyez instantanement si elles sont ouvertes ou fermees.",
      'Reparation au Marteau : reparez tous vos murs, portes, sols et toits endommages (Bois pour le bois, Pierre pour la pierre, Bois + Pierre pour les structures fortifiees).',
      'Nouvelle UI compacte de cout : carre jaune affichant stock/requis + sprite en vert ou rouge lors des fortifications et reparations.',
      'Grande Villa multi-salles sur la Base Plate : Grand Salon, Salle des Coffres, Atelier/Forge et Chambre separes par des portes.',
      'Interface epuree : bandeau des touches supprime au-dessus de la barre rapide.',
    ]
  },
  {
    versionHtml: 'v0.9.5 &mdash; Fortification &amp; Polish Update',
    itemsHtml: [
      'Nouvel outil — Marteau (Etabli : Silex, Pierre, Charbon, Bois, Cuir) : fortifie les Murs en Pierre (+110 PV) et Portes en Pierre (+95 PV) avec du bois et des renforts visuels en bois.',
      'Rotation des constructions (touche R) : pivotez vos portes, lits, coffres, fours et structures par crans de 90 degres avant de les poser.',
      "Zoom interieur renforce : entrer dans une maison zoome reellement sur l'interieur de jour comme de nuit (et encore plus fort la nuit), et les nuages ne passent plus dans les maisons ni la nuit.",
      'Troupeaux soudes : les 5 vaches et les couples de moutons restent groupes ensemble en errance comme en fuite.',
      'Audio realiste : nouveaux bruitages de croquement quand vous mangez, glouglou quand vous buvez et coup de marteau lors des fortifications.',
    ]
  },
  {
    versionHtml: 'v0.9 &mdash; Hearth &amp; Horizon Update',
    itemsHtml: [
      "Refonte graphique &amp; immersion : lumieres chaudes realistes autour des feux/torches/fours, teinte doree a l'aube et au crepuscule, lucioles nocturnes, vent dans les arbres et ombres de nuages le jour.",
      'Nouveau HUD Survie (style ARK) : jauges verticales sculptees avec niveau lumineux, valeurs en temps reel et alertes critiques.',
      'Four en temps reel (style Minecraft / ARK) : 3 emplacements (Viande, Combustible, Sortie) avec barre de cuisson et flamme actives meme quand vous fermez le Four.',
      'Coffre de stockage (Etabli, ouvert avec E) : 18 emplacements avec transfert rapide vers votre sac.',
      'Pathfinding Squelettes &amp; Zombies ameliore : le squelette contourne vraiment les murs pour rejoindre le zombie le plus proche, et termine son raid meme si vous ouvrez la porte entre-temps.',
      "Equilibrage &amp; Correctifs : Gourde en Cuir (doublon supprime au Combineur, craft plus exigeant), Gourdin &amp; Four plus durs a crafter, fuite realiste des troupeaux jusqu'a sortir de leur champ de vision.",
    ]
  },
  {
    versionHtml: 'v0.8 &mdash; Wildlands &amp; Forge Update',
    itemsHtml: [
      'Monde infini par chunks, Moutons (couple male/femelle) &amp; Vaches (troupeau de 5), Charbon, Four, Gourdin (KO), Gourde en Cuir et Lit exigeant 2 Laines.',
    ]
  },
  {
    versionHtml: 'v0.7 &mdash; Flame &amp; Flint Update',
    itemsHtml: [
      'Selecteur "Mes Survies" permanent + Base Plate (Test) auto-maj, maison close la nuit, Torche enflammant les ennemis, refonte Torche en Os, Hache &amp; Pioche en Silex.',
    ]
  },
  {
    versionHtml: 'v0.6 &mdash; Bone &amp; Bow Update',
    itemsHtml: [
      'Squelettes, animation de sortie de terre, Arc &amp; Fleches, Torche, Combineur (E), Torche en Os, Grand Arbre (+5 Bois) et Etabli sur Tab/I.',
    ]
  },
];

export function renderChangelog(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  for (const entry of CHANGELOG) {
    const wrap = document.createElement('div');
    wrap.className = 'log-entry';
    const ver = document.createElement('div');
    ver.className = 'log-ver';
    ver.innerHTML = entry.versionHtml;
    wrap.appendChild(ver);

    const ul = document.createElement('ul');
    for (const itemHtml of entry.itemsHtml) {
      const li = document.createElement('li');
      li.innerHTML = itemHtml;
      ul.appendChild(li);
    }
    wrap.appendChild(ul);
    containerEl.appendChild(wrap);
  }
}
