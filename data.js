export const GAME_VERSION = '0.13.9.1';
export const TILE_SIZE = 48;
export const CHUNK_SIZE = 16;

export const PLAYER_STRUCTURES = new Set([
  'workbench', 'combiner', 'furnace', 'smelter', 'water_purifier', 'chest', 'bestiary', 'bed', 'campfire', 'bone_torch',
  'wood_wall', 'wood_door', 'wood_glass_wall',
  'stone_wall', 'stone_door', 'stone_glass_wall'
]);

export const ITEMS = {
  // Ressources
  wood: { id: 'wood', name: 'Bois', type: 'resource', sortGroup: 4, maxStack: 64, color: '#8b5a2b', info: 'Materiau de base et combustible (1 cuisson au Four).' },
  birch_wood: { id: 'birch_wood', name: 'Bois Bouleau', type: 'resource', sortGroup: 4, maxStack: 64, color: '#e8e2d5', info: 'Bois blanc de la Foret de Bouleaux. Renforce les outils en pierre au Combineur (durabilite x2).' },
  stone: { id: 'stone', name: 'Pierre', type: 'resource', sortGroup: 4, maxStack: 64, color: '#7f8c8d', info: 'Permet de forger des outils, le Four et des fortifications.' },
  coal: { id: 'coal', name: 'Charbon', type: 'resource', sortGroup: 4, maxStack: 64, color: '#2b2d30', info: 'Combustible puissant : 1 Charbon cuit 2 viandes au Four ou fond 2 materiaux au Fourneau.' },
  sand: { id: 'sand', name: 'Sable', type: 'resource', sortGroup: 4, maxStack: 64, color: '#e3cc98', info: 'Recolte sur les Tas de Sable des plages a la Pelle. A fondre au Fourneau pour obtenir du Verre.' },
  glass: { id: 'glass', name: 'Verre', type: 'resource', sortGroup: 4, maxStack: 64, color: '#9be8ff', info: 'Obtenu en fondant du Sable dans un Fourneau. Permet de fabriquer des Murs Vitres.' },
  flint: { id: 'flint', name: 'Silex', type: 'resource', sortGroup: 4, maxStack: 64, color: '#485460', info: 'Pierre tranchante (30% sur les rochers).' },
  bone: { id: 'bone', name: 'Os', type: 'resource', sortGroup: 4, maxStack: 64, color: '#e8e0d0', info: 'Recolte sur les squelettes. Sert pour le Gourdin et le Combineur.' },
  wool: { id: 'wool', name: 'Laine', type: 'resource', sortGroup: 4, maxStack: 64, color: '#efeae1', info: 'Recoltee sur les moutons (50%). Requise pour fabriquer un Lit.' },
  leather: { id: 'leather', name: 'Cuir', type: 'resource', sortGroup: 4, maxStack: 64, color: '#8c4f28', info: 'Recolte sur les vaches (50%). Sert pour le Gourdin et la Gourde en Cuir.' },
  arrow: { id: 'arrow', name: 'Fleches', type: 'ammo', sortGroup: 1, maxStack: 64, color: '#c49a6c', info: 'Munitions utilisees par l Arc.' },

  // Nourriture
  berry: { id: 'berry', name: 'Baies', type: 'food', sortGroup: 2, maxStack: 32, color: '#c0392b', hunger: 20, thirst: 6, heal: 6, info: 'Recoltees sur les buissons sauvages.' },
  apple: { id: 'apple', name: 'Pomme', type: 'food', sortGroup: 2, maxStack: 32, color: '#d63031', hunger: 26, thirst: 10, heal: 10, info: 'Fruit juteux recolte sur les Grands Arbres a Pommes.' },
  mutton_raw: { id: 'mutton_raw', name: 'Mouton Cru', type: 'food', sortGroup: 2, maxStack: 32, color: '#d66b6b', hunger: 18, heal: 4, info: 'A cuire dans un Four pour un bien meilleur apport.' },
  mutton_cooked: { id: 'mutton_cooked', name: 'Mouton Cuit', type: 'food', sortGroup: 2, maxStack: 32, color: '#9e4724', hunger: 45, heal: 20, info: 'Viande de mouton grillee au Four.' },
  beef_raw: { id: 'beef_raw', name: 'Boeuf Cru', type: 'food', sortGroup: 2, maxStack: 32, color: '#b83c3c', hunger: 22, heal: 5, info: 'A cuire dans un Four pour un gros gain de faim et vie.' },
  beef_cooked: { id: 'beef_cooked', name: 'Steak Cuit', type: 'food', sortGroup: 2, maxStack: 32, color: '#7a3118', hunger: 60, heal: 28, info: 'Viande de vache cuite au Four. Tres nourrissant.' },
  pork_raw: { id: 'pork_raw', name: 'Cotelette Crue', type: 'food', sortGroup: 2, maxStack: 32, color: '#e88b98', hunger: 20, heal: 4, info: 'Viande de cochon crue. A cuire dans un Four.' },
  pork_cooked: { id: 'pork_cooked', name: 'Cotelette Cuite', type: 'food', sortGroup: 2, maxStack: 32, color: '#b85a32', hunger: 52, heal: 24, info: 'Cotelette de porc grillee au Four (+52 Faim, +24 Vie).' },

  // Outils & Armes - Tier Bois (50 durabilite, recyclables au Four)
  wood_axe: { id: 'wood_axe', name: 'Hache Bois', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 1, power: 24, cooldown: 0.30, maxDurability: 50, maxStack: 1, slashColor: 'rgba(215, 165, 105, 0.75)', color: '#a67c52', info: 'Coupe les arbres (requise pour Grands Arbres). 50 durabilite.' },
  wood_pick: { id: 'wood_pick', name: 'Pioche Bois', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 1, power: 24, cooldown: 0.32, maxDurability: 50, maxStack: 1, slashColor: 'rgba(215, 165, 105, 0.7)', color: '#9c7853', info: 'Indispensable pour miner la pierre et le charbon. 50 durabilite.' },
  wood_sword: { id: 'wood_sword', name: 'Epee Bois', type: 'tool', toolType: 'sword', sortGroup: 1, tier: 1, power: 22, cooldown: 0.28, maxDurability: 50, maxStack: 1, slashColor: 'rgba(235, 195, 130, 0.8)', color: '#b5844e', info: 'Arme legere de debut de survie. 50 durabilite.' },
  wood_shovel: { id: 'wood_shovel', name: 'Pelle Bois', type: 'tool', toolType: 'shovel', sortGroup: 1, tier: 1, power: 14, digHits: 6, cooldown: 0.34, maxDurability: 50, maxStack: 1, slashColor: 'rgba(215, 165, 105, 0.7)', color: '#a67c52', info: 'Creuse des trous (6 coups) et rebouche (Clic Droit). 50 durabilite.' },

  // Outils & Armes - Tier Silex
  flint_axe: { id: 'flint_axe', name: 'Hache Silex', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 2, power: 24, cooldown: 0.16, maxDurability: 200, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.85)', color: '#576574', info: 'Coupe tres rapidement. 200 durabilite.' },
  flint_pick: { id: 'flint_pick', name: 'Pioche Silex', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 2, power: 24, cooldown: 0.17, maxDurability: 200, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.85)', color: '#576574', info: 'Mine tres rapidement. 200 durabilite.' },
  flint_dagger: { id: 'flint_dagger', name: 'Dague Silex', type: 'tool', toolType: 'dagger', sortGroup: 1, tier: 2, power: 16, bushPower: 25, cooldown: 0.13, maxDurability: 100, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.9)', color: '#576574', info: 'Attaque ultra rapide + coupe les buissons en un coup. 100 durabilite.' },
  flint_shovel: { id: 'flint_shovel', name: 'Pelle Silex', type: 'tool', toolType: 'shovel', sortGroup: 1, tier: 2, power: 18, digHits: 2, cooldown: 0.20, maxDurability: 180, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.85)', color: '#576574', info: 'Creuse tres vite (2 coups par trou !). 180 durabilite.' },

  // Outils & Armes - Tier Pierre (150 durabilite)
  stone_axe: { id: 'stone_axe', name: 'Hache Pierre', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 2, power: 42, cooldown: 0.28, maxDurability: 150, maxStack: 1, slashColor: 'rgba(205, 218, 230, 0.82)', color: '#95a5a6', info: 'Abat les arbres tres rapidement. 150 durabilite (renforcable au Bouleau).' },
  stone_pick: { id: 'stone_pick', name: 'Pioche Pierre', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 2, power: 42, cooldown: 0.30, maxDurability: 150, maxStack: 1, slashColor: 'rgba(205, 218, 230, 0.82)', color: '#95a5a6', info: 'Mine la pierre et le charbon a grande vitesse. 150 durabilite.' },
  stone_sword: { id: 'stone_sword', name: 'Epee Pierre', type: 'tool', toolType: 'sword', sortGroup: 1, tier: 2, power: 40, cooldown: 0.28, maxDurability: 150, maxStack: 1, slashColor: 'rgba(240, 245, 255, 0.9)', color: '#bdc3c7', info: 'Lame lourde efficace la nuit. 150 durabilite.' },
  stone_shovel: { id: 'stone_shovel', name: 'Pelle Pierre', type: 'tool', toolType: 'shovel', sortGroup: 1, tier: 2, power: 20, digHits: 4, cooldown: 0.30, maxDurability: 150, maxStack: 1, slashColor: 'rgba(205, 218, 230, 0.8)', color: '#95a5a6', info: 'Creuse des trous efficacement (4 coups). 150 durabilite.' },

  // Outils Pierre renforces au Bois de Bouleau (Combineur : 300 durabilite !)
  stone_axe_birch: { id: 'stone_axe_birch', name: 'Hache Pierre (Bouleau)', type: 'tool', toolType: 'axe', birchReinforced: true, sortGroup: 1, tier: 3, power: 42, cooldown: 0.28, maxDurability: 300, maxStack: 1, slashColor: 'rgba(235, 240, 245, 0.9)', color: '#e8e2d5', info: 'Hache en pierre a manche de bouleau : durabilite doublee (300).' },
  stone_pick_birch: { id: 'stone_pick_birch', name: 'Pioche Pierre (Bouleau)', type: 'tool', toolType: 'pick', birchReinforced: true, sortGroup: 1, tier: 3, power: 42, cooldown: 0.30, maxDurability: 300, maxStack: 1, slashColor: 'rgba(235, 240, 245, 0.9)', color: '#e8e2d5', info: 'Pioche en pierre a manche de bouleau : durabilite doublee (300).' },
  stone_sword_birch: { id: 'stone_sword_birch', name: 'Epee Pierre (Bouleau)', type: 'tool', toolType: 'sword', birchReinforced: true, sortGroup: 1, tier: 3, power: 40, cooldown: 0.28, maxDurability: 300, maxStack: 1, slashColor: 'rgba(245, 248, 255, 0.95)', color: '#e8e2d5', info: 'Epee en pierre a manche de bouleau : durabilite doublee (300).' },
  stone_shovel_birch: { id: 'stone_shovel_birch', name: 'Pelle Pierre (Bouleau)', type: 'tool', toolType: 'shovel', birchReinforced: true, sortGroup: 1, tier: 3, power: 20, digHits: 4, cooldown: 0.30, maxDurability: 300, maxStack: 1, slashColor: 'rgba(235, 240, 245, 0.9)', color: '#e8e2d5', info: 'Pelle en pierre a manche de bouleau : durabilite doublee (300).' },

  // Armes & Outils speciaux
  club: { id: 'club', name: 'Gourdin', type: 'tool', toolType: 'club', sortGroup: 1, tier: 2, power: 10, stunDuration: 3.6, cooldown: 0.38, maxDurability: 80, maxStack: 1, slashColor: 'rgba(255, 226, 130, 0.85)', color: '#7d502b', info: 'Met KO ennemis et animaux. 80 durabilite.' },
  bow: { id: 'bow', name: 'Arc', type: 'tool', toolType: 'bow', sortGroup: 1, tier: 2, power: 34, cooldown: 0.44, maxDurability: 120, maxStack: 1, color: '#8f5d30', info: 'Tire des fleches a distance. 120 durabilite.' },
  hammer: { id: 'hammer', name: 'Marteau', type: 'tool', toolType: 'hammer', sortGroup: 1, tier: 3, power: 18, cooldown: 0.36, maxDurability: 160, maxStack: 1, slashColor: 'rgba(215, 200, 175, 0.8)', color: '#5c6670', info: 'Fortifie Murs/Portes en Pierre et repare vos constructions. 160 durabilite.' },

  // Armures en Cuir (3 pieces : Casque, Plastron, Jambieres)
  leather_helmet: { id: 'leather_helmet', name: 'Casque Cuir', type: 'armor', armorSlot: 'helmet', defense: 0.07, maxDurability: 100, sortGroup: 1, maxStack: 1, color: '#8c5228', info: 'Armure en cuir : reduit les degats recus de 7% (100 durabilite).' },
  leather_chestplate: { id: 'leather_chestplate', name: 'Plastron Cuir', type: 'armor', armorSlot: 'chestplate', defense: 0.15, maxDurability: 150, sortGroup: 1, maxStack: 1, color: '#7d4620', info: 'Armure en cuir : reduit les degats recus de 15% (150 durabilite).' },
  leather_leggings: { id: 'leather_leggings', name: 'Jambieres Cuir', type: 'armor', armorSlot: 'leggings', defense: 0.10, maxDurability: 125, sortGroup: 1, maxStack: 1, color: '#6e3c1a', info: 'Armure en cuir : reduit les degats recus de 10% (125 durabilite).' },

  // Carte au Tresor
  treasure_map: { id: 'treasure_map', name: 'Carte au Tresor', type: 'map', sortGroup: 2, maxStack: 1, color: '#d8be8b', info: 'Parchemin marque d une croix rouge indiquant un tresor enfoui.' },

  // Survie, Lumiere & Gourdes
  torch: { id: 'torch', name: 'Torche', type: 'light', sortGroup: 2, maxStack: 16, color: '#f59833', info: 'Eclaire loin la nuit et enflamme les ennemis si vous les frappez.' },
  canteen_empty: { id: 'canteen_empty', name: 'Gourde Vide', type: 'canteen_empty', fillItem: 'canteen_salt', sortGroup: 2, maxStack: 1, color: '#9e6b40', info: 'Remplir au bord de l eau (donne de l eau salee a purifier).' },
  canteen_salt: { id: 'canteen_salt', name: 'Gourde Salee', type: 'drink', salty: true, thirst: 45, hungerCost: 12, nextItem: 'canteen_empty', sortGroup: 2, maxStack: 1, color: '#5c8f96', info: 'Eau salee : +45 Soif mais -12 Faim. A purifier dans un Purificateur d Eau.' },
  canteen_full: { id: 'canteen_full', name: 'Gourde Douce', type: 'drink', thirst: 55, nextItem: 'canteen_empty', sortGroup: 2, maxStack: 1, color: '#3498db', info: 'Eau douce purifiee : +55 Soif sans malus de faim.' },
  big_canteen_0: { id: 'big_canteen_0', name: 'Gourde Cuir 0/2', type: 'canteen_empty', fillItem: 'big_canteen_salt_2', sortGroup: 2, maxStack: 1, color: '#784421', info: 'Gourde en Cuir (2 doses). Remplir pres de l eau (eau salee).' },
  big_canteen_salt_1: { id: 'big_canteen_salt_1', name: 'Gourde Cuir Salee 1/2', type: 'drink', salty: true, thirst: 45, hungerCost: 12, nextItem: 'big_canteen_0', fillItem: 'big_canteen_salt_2', sortGroup: 2, maxStack: 1, color: '#52808a', info: '1 dose d eau salee (+45 Soif, -12 Faim). A purifier.' },
  big_canteen_salt_2: { id: 'big_canteen_salt_2', name: 'Gourde Cuir Salee 2/2', type: 'drink', salty: true, thirst: 45, hungerCost: 12, nextItem: 'big_canteen_salt_1', sortGroup: 2, maxStack: 1, color: '#5a8e99', info: '2 doses d eau salee (+45 Soif, -12 Faim). A purifier.' },
  big_canteen_1: { id: 'big_canteen_1', name: 'Gourde Cuir 1/2', type: 'drink', thirst: 55, nextItem: 'big_canteen_0', fillItem: 'big_canteen_salt_2', sortGroup: 2, maxStack: 1, color: '#2980b9', info: 'Gourde en Cuir : reste 1 dose d eau douce.' },
  big_canteen_2: { id: 'big_canteen_2', name: 'Gourde Cuir 2/2', type: 'drink', thirst: 55, nextItem: 'big_canteen_1', sortGroup: 2, maxStack: 1, color: '#38a3f1', info: 'Gourde en Cuir pleine (2 doses d eau douce).' },
  purifying_canteen: { id: 'purifying_canteen', name: 'Gourde Purificatrice', type: 'purifying_canteen', sortGroup: 2, maxStack: 1, color: '#22a6e0', info: 'Gourde en Cuir auto-purifiante (2 doses) : purifie 1 dose d eau salee toutes les 30s.' },

  // Constructions - Utilitaires
  workbench: { id: 'workbench', name: 'Etabli', type: 'placeable', layer: 'object', placeType: 'workbench', sortGroup: 3, maxStack: 8, color: '#9e6838', info: 'Ouvrez votre inventaire (Tab / I) a cote pour acceder aux recettes.' },
  combiner: { id: 'combiner', name: 'Combineur', type: 'placeable', layer: 'object', placeType: 'combiner', sortGroup: 3, maxStack: 4, color: '#6b5b95', info: 'Fusionne un outil/objet avec des materiaux.' },
  furnace: { id: 'furnace', name: 'Four', type: 'placeable', layer: 'object', placeType: 'furnace', sortGroup: 3, maxStack: 4, color: '#5c646b', info: 'Foyer en pierre destine a la cuisson des viandes.' },
  smelter: { id: 'smelter', name: 'Fourneau', type: 'placeable', layer: 'object', placeType: 'smelter', sortGroup: 3, maxStack: 4, color: '#7a4b32', info: 'Fourneau de fusion (hors nourriture) : fond le Sable en Verre et autres materiaux.' },
  water_purifier: { id: 'water_purifier', name: 'Purificateur d Eau', type: 'placeable', layer: 'object', placeType: 'water_purifier', sortGroup: 3, maxStack: 4, color: '#3c7a99', info: 'Transforme rapidement vos gourdes d eau salee en eau douce.' },
  chest: { id: 'chest', name: 'Coffre', type: 'placeable', layer: 'object', placeType: 'chest', sortGroup: 3, maxStack: 8, color: '#8f5a2b', info: 'Stocke jusqu a 18 piles d objets (ouvrir avec E).' },
  bestiary: { id: 'bestiary', name: 'Bestiaire', type: 'placeable', layer: 'object', placeType: 'bestiary', sortGroup: 3, maxStack: 4, color: '#8c3b2b', info: 'Codex de survie (ouvrir avec E) : creatures, objets, succes et notifications.' },
  bed: { id: 'bed', name: 'Lit', type: 'placeable', layer: 'object', placeType: 'bed', sortGroup: 3, maxStack: 4, color: '#b83b32', info: 'Clic Droit (mains libres ou outil) pour definir le spawn.' },
  campfire: { id: 'campfire', name: 'Feu Camp', type: 'placeable', layer: 'object', placeType: 'campfire', sortGroup: 3, maxStack: 16, color: '#e67e22', info: 'Eclaire une large zone la nuit.' },
  bone_torch: { id: 'bone_torch', name: 'Torche Os', type: 'placeable', layer: 'object', placeType: 'bone_torch', sortGroup: 3, maxStack: 16, color: '#e8d7b7', info: 'Grande torche en bois ornee d os tranchants, plantable au sol.' },

  // Constructions - Bois & Pierre
  wood_wall: { id: 'wood_wall', name: 'Mur Bois', type: 'placeable', layer: 'object', placeType: 'wood_wall', sortGroup: 3, maxStack: 64, hp: 110, color: '#6e4720', info: 'Resistance : 110 PV. Structure solide en bois.' },
  wood_glass_wall: { id: 'wood_glass_wall', name: 'Mur Vitre Bois', type: 'placeable', layer: 'object', placeType: 'wood_glass_wall', sortGroup: 3, maxStack: 64, hp: 95, color: '#75a8bf', info: 'Mur en bois avec fenetre (95 PV). Approchez-vous a l interieur pour voir dehors meme la nuit.' },
  wood_door: { id: 'wood_door', name: 'Porte Bois', type: 'placeable', layer: 'object', placeType: 'wood_door', sortGroup: 3, maxStack: 16, hp: 95, color: '#8a582b', info: 'Resistance : 95 PV. Ouvrir/fermer avec E.' },
  wood_floor: { id: 'wood_floor', name: 'Sol Bois', type: 'placeable', layer: 'floor', placeType: 'wood_floor', sortGroup: 3, maxStack: 64, hp: 100, color: '#996a3d', info: 'Plancher (100 PV).' },
  wood_roof: { id: 'wood_roof', name: 'Toit Bois', type: 'placeable', layer: 'roof', placeType: 'wood_roof', sortGroup: 3, maxStack: 64, hp: 100, color: '#7a4224', info: 'Toiture (100 PV). S efface quand vous entrez.' },
  stone_wall: { id: 'stone_wall', name: 'Mur Pierre', type: 'placeable', layer: 'object', placeType: 'stone_wall', sortGroup: 3, maxStack: 64, hp: 330, color: '#737d85', info: 'Fortification solide (330 PV).' },
  stone_glass_wall: { id: 'stone_glass_wall', name: 'Mur Vitre Pierre', type: 'placeable', layer: 'object', placeType: 'stone_glass_wall', sortGroup: 3, maxStack: 64, hp: 280, color: '#8ab8cf', info: 'Mur en pierre avec fenetre (280 PV). Approchez-vous a l interieur pour voir dehors meme la nuit.' },
  stone_door: { id: 'stone_door', name: 'Porte Pierre', type: 'placeable', layer: 'object', placeType: 'stone_door', sortGroup: 3, maxStack: 16, hp: 285, color: '#636d75', info: 'Porte blindee (285 PV). Ouvrir/fermer avec E.' },
  stone_floor: { id: 'stone_floor', name: 'Sol Pierre', type: 'placeable', layer: 'floor', placeType: 'stone_floor', sortGroup: 3, maxStack: 64, hp: 300, color: '#6b747c', info: 'Dallage renforce (300 PV).' },
  stone_roof: { id: 'stone_roof', name: 'Toit Pierre', type: 'placeable', layer: 'roof', placeType: 'stone_roof', sortGroup: 3, maxStack: 64, hp: 300, color: '#576068', info: 'Toit renforce (300 PV).' },

  // --- v0.13 Agriculture, Farine, Pain & Gateau ---
  wheat_seed: { id: 'wheat_seed', name: 'Graine de Ble', type: 'resource', sortGroup: 1, maxStack: 64, color: '#d8b44c', info: 'Se plante sur une parcelle labouree a la houe (25% de chance en creusant).' },
  wheat: { id: 'wheat', name: 'Ble', type: 'resource', sortGroup: 1, maxStack: 64, color: '#e6be45', info: 'Recolte sur un champ de ble mur (clic droit). Sert a moudre de la farine.' },
  flour: { id: 'flour', name: 'Farine', type: 'resource', sortGroup: 1, maxStack: 64, color: '#f3ebd8', info: 'Poudre fine moulue a partir de 3 Ble. Sert au pain et au gateau.' },
  bread: { id: 'bread', name: 'Pain', type: 'food', sortGroup: 2, maxStack: 32, hunger: 32, thirst: 0, heal: 34, color: '#c98236', info: 'Nourriture nutritive (32 faim, +34 PV, 0 eau).' },
  milk_bucket: { id: 'milk_bucket', name: 'Seau de Lait', type: 'drink', sortGroup: 2, maxStack: 8, thirst: 28, hunger: 10, heal: 8, salty: false, nextItem: 'bucket_empty', color: '#f7f4eb', info: 'Lait frais collecte sur une vache. Sert aussi a preparer un gateau.' },
  cake: { id: 'cake', name: 'Gateau', type: 'food', sortGroup: 2, maxStack: 16, hunger: 45, thirst: 10, heal: 28, color: '#f2d399', info: 'Gateau moelleux prepare avec farine, lait et oeuf. Voir le Codex pour les details.' },

  // --- v0.13 Arrosoir & Seau ---
  watering_can: { id: 'watering_can', name: 'Arrosoir en Fer', type: 'tool', toolType: 'watering_can', sortGroup: 2, maxStack: 1, waterCharges: 0, maxWaterCharges: 8, color: '#5c9bd5', info: 'Se remplit pres de l eau (ou via un seau). Clic droit sur un champ pour l arroser.' },
  bucket_empty: { id: 'bucket_empty', name: 'Seau', type: 'tool', toolType: 'bucket', sortGroup: 2, maxStack: 8, color: '#8d99a6', info: 'Puise de l eau, transfere vers arrosoir/gourde (clic droit) ou trait le lait d une vache (clic droit).' },
  bucket_water: { id: 'bucket_water', name: 'Seau d Eau', type: 'tool', toolType: 'bucket_water', sortGroup: 2, maxStack: 8, color: '#4ea8de', info: 'Rempli d eau. Clic droit pour transferer vers un arrosoir ou une gourde (menu si plusieurs).' },

  // --- v0.13 Houes (Bois, Pierre, Silex, Fer) ---
  wood_hoe: { id: 'wood_hoe', name: 'Houe en Bois', type: 'tool', toolType: 'hoe', tier: 1, speedMult: 1.0, sortGroup: 2, maxStack: 1, durability: 75, maxDurability: 75, color: '#b57c46', info: 'Clic droit sur l herbe pour labourer une parcelle et planter du ble.' },
  stone_hoe: { id: 'stone_hoe', name: 'Houe en Pierre', type: 'tool', toolType: 'hoe', tier: 2, speedMult: 1.35, sortGroup: 2, maxStack: 1, durability: 140, maxDurability: 140, color: '#9aa3ad', info: 'Laboure plus rapidement et resiste mieux que la houe en bois.' },
  flint_hoe: { id: 'flint_hoe', name: 'Houe en Silex', type: 'tool', toolType: 'hoe', tier: 3, speedMult: 1.85, sortGroup: 2, maxStack: 1, durability: 190, maxDurability: 190, color: '#5f6b7a', info: 'Houe vive et legere en silex taille.' },
  iron_hoe: { id: 'iron_hoe', name: 'Houe en Fer', type: 'tool', toolType: 'hoe', tier: 4, speedMult: 2.3, sortGroup: 2, maxStack: 1, durability: 320, maxDurability: 320, color: '#c8d2dc', info: 'Houe robuste en fer forge.' },

  // --- v0.13 Lances (Bois, Pierre, Silex, Fer) ---
  wood_spear: { id: 'wood_spear', name: 'Lance en Bois', type: 'weapon', weaponKind: 'spear', dmg: 18, power: 18, knockback: 5.5, cooldown: 0.44, range: 64, throwDmg: 26, sortGroup: 2, maxStack: 1, durability: 85, maxDurability: 85, color: '#b87d4b', info: 'Clic gauche : estoc. Clic droit : lancer (reste plantee sur l ennemi jusqu a sa mort).' },
  stone_spear: { id: 'stone_spear', name: 'Lance en Pierre', type: 'weapon', weaponKind: 'spear', dmg: 27, power: 27, knockback: 6.5, cooldown: 0.42, range: 68, throwDmg: 39, sortGroup: 2, maxStack: 1, durability: 155, maxDurability: 155, color: '#9aa4af', info: 'Lance en pierre : efficace contre zombies, squelettes et chasse. Clic droit pour lancer.' },
  flint_spear: { id: 'flint_spear', name: 'Lance en Silex', type: 'weapon', weaponKind: 'spear', dmg: 35, power: 35, knockback: 7.2, cooldown: 0.36, range: 70, throwDmg: 48, sortGroup: 2, maxStack: 1, durability: 205, maxDurability: 205, color: '#647285', info: 'Lance en silex : frappe rapide et lancer percutant. Clic droit pour lancer.' },
  iron_spear: { id: 'iron_spear', name: 'Lance en Fer', type: 'weapon', weaponKind: 'spear', dmg: 46, power: 46, knockback: 8.2, cooldown: 0.38, range: 74, throwDmg: 64, sortGroup: 2, maxStack: 1, durability: 340, maxDurability: 340, color: '#d0dae4', info: 'Lance en fer forge : grande allonge et lancer devastateur. Clic droit pour lancer.' },

  // --- v0.13 Poulet, Plume, Oeuf & Livre ---
  chicken_raw: { id: 'chicken_raw', name: 'Viande de Poulet Cru', type: 'food', sortGroup: 2, maxStack: 20, hunger: 12, thirst: 0, heal: 2, color: '#e8a598', info: 'A cuire dans un Four pour une nutrition maximale.' },
  chicken_cooked: { id: 'chicken_cooked', name: 'Poulet Roti', type: 'food', sortGroup: 2, maxStack: 20, hunger: 34, thirst: 4, heal: 18, color: '#c46a2b', info: 'Viande de poulet bien cuite.' },
  feather: { id: 'feather', name: 'Plume', type: 'resource', sortGroup: 1, maxStack: 64, color: '#f5f2eb', info: 'Plume de poulet. Frapper un poulet avec ne l effraie pas. Sert a ecrire un livre.' },
  egg_raw: { id: 'egg_raw', name: 'Oeuf', type: 'food', sortGroup: 2, maxStack: 24, hunger: 14, thirst: 12, heal: 5, color: '#f3ead8', info: 'Oeuf frais : restaure un peu de faim et de soif. Peut etre cuit au Four.' },
  egg_cooked: { id: 'egg_cooked', name: 'Oeuf Cuit', type: 'food', sortGroup: 2, maxStack: 24, hunger: 100, thirst: 0, heal: 20, color: '#fff3cc', info: 'Oeuf cuit au Four : restaure 100 points de faim d un coup.' },
  book_item: { id: 'book_item', name: 'Livre', type: 'tool', toolType: 'book', sortGroup: 2, maxStack: 8, color: '#8f5934', writtenTitle: '', writtenAuthor: '', writtenPages: [''], signed: false, info: 'Clic droit pour ouvrir, ecrire et signer votre livre.' },

  // --- v0.13 Fer, Outils/Armures en Fer, Eyeman, Eye & Eye Sword ---
  iron_ore: { id: 'iron_ore', name: 'Minerai de Fer', type: 'resource', sortGroup: 1, maxStack: 64, color: '#efd2d8', info: 'Minerai brut blanc-rose extrait dans les mines ou rarement en surface. Se fond dans une Fonderie / Four en Lingot de Fer.' },
  iron_ingot: { id: 'iron_ingot', name: 'Lingot de Fer', type: 'resource', sortGroup: 1, maxStack: 64, color: '#ffffff', info: 'Lingot de fer blanc pur forge pour outils, armes, armure, arrosoir et seau.' },
  iron_axe: { id: 'iron_axe', name: 'Hache en Fer', type: 'tool', toolType: 'axe', tier: 4, power: 64, cooldown: 0.22, speedMult: 2.4, sortGroup: 2, maxStack: 1, durability: 340, maxDurability: 340, color: '#ffffff', info: 'Hache forgee en fer blanc tranchant rapidement tous les arbres.' },
  iron_pick: { id: 'iron_pick', name: 'Pioche en Fer', type: 'tool', toolType: 'pick', tier: 4, power: 68, cooldown: 0.22, speedMult: 2.4, sortGroup: 2, maxStack: 1, durability: 340, maxDurability: 340, color: '#ffffff', info: 'Pioche en fer blanc brisant en un rien de temps pierre, charbon, fer et parois de mine.' },
  iron_sword: { id: 'iron_sword', name: 'Epee en Fer', type: 'weapon', toolType: 'sword', weaponKind: 'sword', dmg: 44, power: 44, knockback: 6.5, cooldown: 0.34, range: 56, sortGroup: 2, maxStack: 1, durability: 340, maxDurability: 340, color: '#d6e0ea', info: 'Epee solide en fer forge.' },
  iron_helmet: { id: 'iron_helmet', name: 'Casque en Fer', type: 'armor', slot: 'helmet', defense: 0.14, sortGroup: 2, maxStack: 1, durability: 260, maxDurability: 260, color: '#c4ced9', info: 'Casque en fer : -14% de degats recus.' },
  iron_chestplate: { id: 'iron_chestplate', name: 'Plastron en Fer', type: 'armor', slot: 'chestplate', defense: 0.24, sortGroup: 2, maxStack: 1, durability: 360, maxDurability: 360, color: '#c4ced9', info: 'Plastron en fer : -24% de degats recus.' },
  iron_leggings: { id: 'iron_leggings', name: 'Jambieres en Fer', type: 'armor', slot: 'leggings', defense: 0.18, sortGroup: 2, maxStack: 1, durability: 300, maxDurability: 300, color: '#c4ced9', info: 'Jambieres en fer : -18% de degats recus.' },
  eyeman_eye: { id: 'eyeman_eye', name: 'Oeil d Eyeman', type: 'resource', sortGroup: 1, maxStack: 32, color: '#7dd3fc', info: 'Oeil mystique drop par un Eyeman. Requis (x5) au Combineur pour l Epee de l Oeil.' },
  eye_sword: { id: 'eye_sword', name: "Epee de l'Oeil", type: 'weapon', toolType: 'sword', weaponKind: 'sword', dmg: 85, power: 85, knockback: 9.0, cooldown: 0.28, range: 64, sortGroup: 2, maxStack: 1, durability: 900, maxDurability: 900, color: '#38bdf8', info: "Epee surpuissante forgee avec 5 Yeux d Eyeman. Clic droit : teleportation aleatoire (CD 30s)." }
};

export const RECIPES = [
  // Craft a main nue
  { output: 'workbench', amount: 1, station: 'hand', category: 'build', cost: { wood: 4 }, desc: 'Debloque les outils, armes et constructions (Tab / I a cote)' },
  { output: 'wood_axe', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Coupe les arbres plus vite (requise pour Grands Arbres)' },
  { output: 'wood_pick', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Indispensable pour miner la pierre et le charbon' },
  { output: 'wood_sword', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Arme legere pour se defendre au debut' },
  { output: 'wood_shovel', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Creuse des trous (pieges, cachettes et tresors)' },

  // Etabli - Outils & Armes
  { output: 'club', amount: 1, station: 'workbench', category: 'tools', cost: { bone: 2, wood: 4, stone: 4, leather: 3 }, desc: 'Gourdin : met KO (etourdit) ennemis et animaux' },
  { output: 'flint_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais cadence ultra rapide' },
  { output: 'flint_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais minage ultra rapide' },
  { output: 'flint_dagger', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 1, flint: 2 }, desc: 'Attaque fulgurante + recolte rapide des baies' },
  { output: 'flint_shovel', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Pelle ultra rapide (2 coups par trou, 180 durabilite)' },
  { output: 'stone_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Abat les arbres et Grands Arbres avec grosse puissance' },
  { output: 'stone_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Brise la pierre et le charbon avec grosse puissance' },
  { output: 'stone_sword', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Gros degats au corps a corps' },
  { output: 'stone_shovel', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 2 }, desc: 'Pelle solide (4 coups par trou, 150 durabilite)' },
  { output: 'leather_helmet', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 4 }, desc: 'Casque en cuir : -7% degats recus (100 durabilite)' },
  { output: 'leather_chestplate', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 7 }, desc: 'Plastron en cuir : -15% degats recus (150 durabilite)' },
  { output: 'leather_leggings', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 5 }, desc: 'Jambieres en cuir : -10% degats recus (125 durabilite)' },
  { output: 'bow', amount: 1, station: 'workbench', category: 'tools', cost: { flint: 5, stone: 3, wood: 4 }, desc: 'Arc de chasse puissant (tire des fleches a distance)' },
  { output: 'arrow', amount: 4, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 1 }, desc: 'Lot de 4 fleches pour l Arc' },
  { output: 'hammer', amount: 1, station: 'workbench', category: 'tools', cost: { flint: 4, stone: 6, coal: 3, wood: 4, leather: 3 }, desc: 'Fortifie Murs et Portes en Pierre avec du Bois (+110 / +95 PV)' },

  // Etabli - Survie & Stations
  { output: 'chest', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, stone: 2 }, desc: 'Coffre : 18 emplacements de stockage' },
  { output: 'bestiary', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, leather: 2, bone: 1 }, desc: 'Bestiaire : recense toutes vos decouvertes et vos 20 succes' },
  { output: 'furnace', amount: 1, station: 'workbench', category: 'build', cost: { stone: 16, wood: 6, flint: 2 }, desc: 'Four : cuit vos viandes en temps reel' },
  { output: 'smelter', amount: 1, station: 'workbench', category: 'build', cost: { stone: 14, wood: 4, coal: 4, sand: 4 }, desc: 'Fourneau : fond le Sable en Verre et autres materiaux (hors bouffe)' },
  { output: 'water_purifier', amount: 1, station: 'workbench', category: 'build', cost: { stone: 8, wood: 4, coal: 2 }, desc: 'Purificateur d Eau : dessale vos gourdes en 2.5s' },
  { output: 'combiner', amount: 1, station: 'workbench', category: 'build', cost: { wood: 4, stone: 4 }, desc: 'Station de fusion pour ameliorer vos outils et objets' },
  { output: 'bed', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 5, stone: 2, wool: 2 }, desc: 'Definit votre point de respawn (exige 2 Laines de mouton)' },
  { output: 'torch', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 1 }, desc: 'Eclaire loin et enflamme les ennemis au contact' },
  { output: 'campfire', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 3, stone: 2 }, desc: 'Eclaire une large zone la nuit' },
  { output: 'canteen_empty', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 2 }, desc: 'A remplir pres de l eau pour boire partout' },

  // Etabli - Constructions Bois & Pierre
  { output: 'wood_wall', amount: 1, station: 'workbench', category: 'build', cost: { wood: 2 }, desc: 'Mur en bois (110 PV)' },
  { output: 'wood_glass_wall', amount: 1, station: 'workbench', category: 'build', cost: { wood: 2, glass: 2 }, desc: 'Mur en bois avec fenetre (95 PV) : permet de voir dehors depuis votre maison' },
  { output: 'wood_door', amount: 1, station: 'workbench', category: 'build', cost: { wood: 3 }, desc: 'Porte en bois (95 PV) - E pour ouvrir/fermer' },
  { output: 'wood_floor', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Plancher en bois (100 PV)' },
  { output: 'wood_roof', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Toit en bois (100 PV) - s efface en entrant' },
  { output: 'stone_wall', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3 }, desc: 'Mur en pierre ultra resistant (330 PV)' },
  { output: 'stone_glass_wall', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3, glass: 2 }, desc: 'Mur en pierre avec fenetre (280 PV) : permet de voir dehors depuis votre maison' },
  { output: 'stone_door', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3, wood: 1 }, desc: 'Porte en pierre renforcee (285 PV)' },
  { output: 'stone_floor', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Dallage en pierre (300 PV)' },
  { output: 'stone_roof', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Toit en pierre (300 PV)' },

  // v0.13 Recettes main / etabli / combineur
  { output: 'wood_hoe', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Houe en bois pour labourer la terre (clic droit sur herbe)' },
  { output: 'wood_spear', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Lance en bois : clic gauche melee, clic droit lancer' },
  { output: 'stone_hoe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 2 }, desc: 'Houe en pierre (debloquee en ramassant une graine)' },
  { output: 'flint_hoe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Houe en silex rapide (debloquee en ramassant une graine)' },
  { output: 'iron_hoe', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 2, wood: 2 }, desc: 'Houe en fer forge' },
  { output: 'stone_spear', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 2 }, desc: 'Lance en pierre (debloquee avec le bois)' },
  { output: 'flint_spear', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Lance en silex (debloquee avec le bois)' },
  { output: 'iron_spear', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 2, wood: 2 }, desc: 'Lance en fer (debloquee avec le bois)' },
  { output: 'bucket_empty', amount: 1, station: 'workbench', category: 'survival', cost: { iron_ingot: 3 }, desc: 'Seau en fer : eau, transfert gourde/arrosoir et traite des vaches' },
  { output: 'watering_can', amount: 1, station: 'workbench', category: 'survival', cost: { iron_ingot: 2, wood: 1 }, desc: 'Arrosoir en fer : arrose les parcelles cultivees (8 charges)' },
  { output: 'iron_axe', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 3, wood: 2 }, desc: 'Hache en fer : coupe rapide et efficace' },
  { output: 'iron_pick', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 3, wood: 2 }, desc: 'Pioche en fer : mine pierre, charbon et fer' },
  { output: 'iron_sword', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 2, wood: 1 }, desc: 'Epee en fer : degats eleves' },
  { output: 'iron_helmet', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 5 }, desc: 'Casque en fer (-14% degats)' },
  { output: 'iron_chestplate', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 8 }, desc: 'Plastron en fer (-24% degats)' },
  { output: 'iron_leggings', amount: 1, station: 'workbench', category: 'tools', cost: { iron_ingot: 7 }, desc: 'Jambieres en fer (-18% degats)' },
  { output: 'flour', amount: 1, station: 'hand', category: 'survival', cost: { wheat: 3 }, desc: 'Moud 3 Ble en Farine' },
  { output: 'bread', amount: 1, station: 'workbench', category: 'survival', cost: { flour: 2 }, desc: 'Pain nourrissant (32 faim, +34 PV, 0 eau)' },
  { output: 'book_item', amount: 1, station: 'workbench', category: 'survival', cost: { feather: 1, wood: 2 }, desc: 'Livre inscriptible et signable avec une plume' },
  { output: 'cake', amount: 1, station: 'workbench', category: 'survival', cost: { flour: 2, milk_bucket: 1, egg_raw: 1 }, desc: 'Gateau moelleux (voir Codex pour details)' },
  { output: 'eye_sword', amount: 1, station: 'combiner', category: 'tools', cost: { iron_sword: 1, eyeman_eye: 5, glass: 2, flint: 3 }, desc: "Epee de l'Oeil : gros degats + teleportation clic droit (CD 30s)" },

  // Combineur (recettes uniques, zero doublon)
  { output: 'bone_torch', amount: 1, station: 'combiner', category: 'survival', cost: { torch: 1, bone: 1 }, desc: 'Torche + Os : grande torche plantable au sol' },
  { output: 'stone_axe_birch', amount: 1, station: 'combiner', category: 'tools', cost: { stone_axe: 1, birch_wood: 4 }, desc: 'Hache Pierre + 4 Bois Bouleau : durabilite x2 (300) + manche blanc' },
  { output: 'stone_pick_birch', amount: 1, station: 'combiner', category: 'tools', cost: { stone_pick: 1, birch_wood: 4 }, desc: 'Pioche Pierre + 4 Bois Bouleau : durabilite x2 (300) + manche blanc' },
  { output: 'stone_sword_birch', amount: 1, station: 'combiner', category: 'tools', cost: { stone_sword: 1, birch_wood: 4 }, desc: 'Epee Pierre + 4 Bois Bouleau : durabilite x2 (300) + manche blanc' },
  { output: 'stone_shovel_birch', amount: 1, station: 'combiner', category: 'tools', cost: { stone_shovel: 1, birch_wood: 4 }, desc: 'Pelle Pierre + 4 Bois Bouleau : durabilite x2 (300) + manche blanc' },
  {
    output: 'big_canteen_0',
    displayTitle: 'Gourde en Cuir',
    amount: 1,
    station: 'combiner',
    category: 'survival',
    anyCanteen: true,
    cost: { leather: 4 },
    desc: '1 Gourde (vide, salee ou douce) + 4 Cuirs : Gourde en Cuir (2x capacite)'
  },
  {
    output: 'purifying_canteen',
    displayTitle: 'Gourde Purificatrice',
    amount: 1,
    station: 'combiner',
    category: 'survival',
    anyBigCanteen: true,
    cost: { water_purifier: 1, flint: 5, coal: 5, stone: 10, wood: 10, leather: 10 },
    desc: 'Gourde en Cuir + Purificateur + materiaux : purifie 1 dose d eau salee toutes les 30s automatiquement'
  }
];

export const PURIFY_TIME_PER_ITEM = 2.5;
export const AUTO_PURIFY_TIME = 30.0;

export const PURIFIER_FUEL_VALUES = {
  wood: PURIFY_TIME_PER_ITEM * 2,   // 2 purifications par Bois
  birch_wood: PURIFY_TIME_PER_ITEM * 2,
  coal: PURIFY_TIME_PER_ITEM * 4    // 4 purifications par Charbon
};

export const PURIFIER_MAP = {
  canteen_salt: 'canteen_full',
  big_canteen_salt_1: 'big_canteen_1',
  big_canteen_salt_2: 'big_canteen_2'
};

export const COOK_TIME_PER_ITEM = 5.0; // 5 secondes par viande

export const FURNACE_FUEL_VALUES = {
  wood: COOK_TIME_PER_ITEM * 1,       // 1 cuisson
  birch_wood: COOK_TIME_PER_ITEM * 1,
  wood_shovel: COOK_TIME_PER_ITEM * 1,
  coal: COOK_TIME_PER_ITEM * 2,       // 2 cuissons
  wood_axe: COOK_TIME_PER_ITEM * 1,   // recyclage 1 cuisson
  wood_pick: COOK_TIME_PER_ITEM * 1,
  wood_sword: COOK_TIME_PER_ITEM * 1
};

export const FURNACE_COOK_MAP = {
  mutton_raw: 'mutton_cooked',
  beef_raw: 'beef_cooked',
  pork_raw: 'pork_cooked',
  chicken_raw: 'chicken_cooked',
  egg_raw: 'egg_cooked',
  iron_ore: 'iron_ingot'
};

export const SMELT_TIME_PER_ITEM = 4.0;

export const SMELTER_FUEL_VALUES = {
  wood: SMELT_TIME_PER_ITEM * 1,
  birch_wood: SMELT_TIME_PER_ITEM * 1,
  coal: SMELT_TIME_PER_ITEM * 2
};

export const SMELTER_MAP = {
  sand: 'glass',
  iron_ore: 'iron_ingot'
};

export const CODEX_ENTITIES = [
  {
    id: "entity_zombie",
    tab: "creatures",
    name: "Zombie",
    sprite: "entity_zombie",
    stats: "70 PV",
    lore: "Corps reanime qui s extirpe de la terre humide des que l obscurite recouvre l archipel. Malgre sa demarche saccadee et pesante, cette creature ne ressent ni la fatigue ni la douleur et traque inlassablement toute presence vivante qui penetre dans son champ de vision. Elle frappe au corps a corps avec une brutalite constante et constitue la menace principale des premieres nuits."
  },
  {
    id: "entity_skeleton",
    tab: "creatures",
    name: "Squelette",
    sprite: "entity_skeleton",
    stats: "55 PV",
    lore: "Assemblage osseux anime par une volonte froide, arme d un arc rudimentaire dont il se sert avec une precision redoutable dans la penombre. Plus vif mais plus fragile que le zombie, il evite le contact direct et prefere tourner autour de sa cible a distance moyenne pour decocher des volees de fleches regulieres."
  },
  {
    id: "entity_sheep",
    tab: "creatures",
    name: "Mouton",
    sprite: "entity_sheep",
    stats: "42 PV",
    lore: "Herbivore paisible aux pattes fines qui peuple les plaines verdoyantes et les lisi\u00e8res de foret. Il evolue presque exclusivement en couple soude, broutant calmement l herbe tendre durant toute la journee. Sa chair nourrit efficacement un survivant et son epaisse toison blanche fournit une laine chaude tres recherchee."
  },
  {
    id: "entity_cow",
    tab: "creatures",
    name: "Vache",
    sprite: "entity_cow",
    stats: "75 PV",
    lore: "Grand ruminant tachete que l on rencontre en troupeaux serres dans les prairies ouvertes. D un naturel docile tant qu on ne la provoque pas, la vache represente une ressource majeure de survie : elle fournit une viande dense et riche, un cuir epais indispensable a l equipement, ainsi que des os solides."
  },
  {
    id: "entity_pig",
    tab: "creatures",
    name: "Cochon",
    sprite: "entity_pig",
    stats: "55 PV",
    lore: "Mammifere trapu au museau rose qui frequente avant tout les forets de bouleaux, ou il fouille sans relache le sol clair a la recherche de racines et de pousses. Plus agile que la vache mais moins craintif que le mouton au repos, il se deplace en petits groupes disperses sous les frondaisons lumineuses."
  },
  {
    id: "entity_chicken",
    tab: "creatures",
    name: "Poulet",
    sprite: "entity_chicken",
    stats: "22 PV",
    lore: "Petit oiseau terrestre au plumage blanc qui sillonne les clairieres et les abords des plaines en petits groupes bruyants. Toujours aux aguets entre deux coups de bec dans la terre, il detale a une allure nettement superieure a celle d un survivant des qu il sent le danger. Chasse avec patience ou a distance, il fournit une viande tendre, des plumes legeres et parfois un oeuf frais."
  },
  {
    id: "entity_eyeman",
    tab: "creatures",
    name: "Eyeman",
    sprite: "entity_eyeman",
    stats: "165 PV",
    lore: "Entite silencieuse tapie au coeur du Temple des Yeux, au plus profond des mines souterraines. Sa silhouette obscure est dominee par un unique oeil cyan lumineux qui semble sonder l obscurite. Tant que personne ne trouble son sanctuaire, il demeure fige ; une fois eveille, il se dematerialise dans une gerbe d etincelles sombres pour surgir dans le dos de sa proie. On raconte que la chute du premier gardien brise le sceau qui retenait ses semblables loin de la surface."
  },
  {
    id: "cake",
    tab: "gear",
    name: "Gateau",
    sprite: "cake",
    stats: "Repas complet",
    lore: "Patisserie rustique cuite a partir de farine moulue, de lait frais et d oeuf, sans le moindre grain de sucre ajoute. Sa mie dense et parfumee offre un reconfort durable apres une longue expedition souterraine."
  },
  {
    id: "eye_sword",
    tab: "gear",
    name: "Epee de l'Oeil",
    sprite: "eye_sword",
    stats: "Lame de la Faille",
    lore: "Forge d exception nee de l union d une Epee en Fer et des yeux cristallins d Eyemen au Combineur. Un oeil cyan enchasse dans sa garde pulse au rythme de son porteur : en canalisation, l arme dechire brievement l espace pour projeter le survivant hors d une impasse."
  },
  {
    id: "entity_tree",
    tab: "nature",
    name: "Arbre",
    sprite: "entity_tree",
    stats: "60 PV",
    lore: "Essence feuillue commune qui couvre une grande partie des plaines et des forets temperees. Son tronc droit d epaisseur moderee peut ceder meme sous des coups repetes a mains nues, ce qui en fait le premier point de depart de tout naufrage cherchant a assembler ses outils et son abri."
  },
  {
    id: "entity_birch_tree",
    tab: "nature",
    name: "Bouleau",
    sprite: "entity_birch_tree",
    stats: "75 PV",
    lore: "Arbre elance reconnaissable entre mille a son ecorce blanche marquee de fines stries horizontales sombres et a son feuillage vert tendre. Il forme des bois lumineux et aeres sur des sols herbeux plus clairs, souvent habites par des hardes de cochons sauvages."
  },
  {
    id: "entity_big_birch_tree",
    tab: "nature",
    name: "Grand Bouleau",
    sprite: "entity_big_birch_tree",
    stats: "320 PV",
    lore: "Colosse d ecorce pale vieux de plusieurs siecles qui s eleve bien au-dessus de la canopee des forets de bouleaux. Son tronc massif et fibreux repousse les frappes a mains nues et exige absolument le tranchant d une hache pour etre entame, offrant en recompense une recolte exceptionnelle de bois clair."
  },
  {
    id: "entity_big_tree",
    tab: "nature",
    name: "Grand Arbre",
    sprite: "entity_big_tree",
    stats: "155 PV",
    lore: "Vieil arbre forestier au tronc large et a l ecorce profondement crevassee, surtout present au coeur des forets denses. Sa masse impressionnante le rend totalement impermeable aux poings nus : il faut disposer d une hache pour en venir a bout et recuperer un volume genereux de bois d oeuvre."
  },
  {
    id: "entity_apple_big_tree",
    tab: "nature",
    name: "Grand Arbre a Pommes",
    sprite: "entity_apple_big_tree",
    stats: "155 PV",
    lore: "Variete fruitiere rare du Grand Arbre, identifiable de loin aux points rouge vif qui constellent son feuillage epais. En plus de fournir la meme quantite de bois massif qu un grand arbre classique, sa chute libere des pommes fraiches et croquantes tombees des hautes branches."
  },
  {
    id: "entity_rock",
    tab: "nature",
    name: "Rocher",
    sprite: "entity_rock",
    stats: "75 PV",
    lore: "Affleurement de granit gris parseme de mousse, abondant dans les biomes rocheux et les collines arides. Sa matiere compacte resiste aux lames de bois et aux mains nues : seule la pointe d une pioche permet d en detacher des blocs de pierre utilisables pour les outils et les constructions solides."
  },
  {
    id: "entity_sand_pile",
    tab: "nature",
    name: "Tas de Sable",
    sprite: "entity_sand_pile",
    stats: "40 PV",
    lore: "Monticule de sable fin et sec accumule par le vent marin et les marees le long des plages. Sa texture meuble s effrite sous les pioches et les haches : seule une pelle permet de le ramasser proprement sans le disperser, fournissant un sable pur pret pour la fusion."
  },
  {
    id: "entity_coal_rock",
    tab: "nature",
    name: "Filon de Charbon",
    sprite: "entity_coal_rock",
    stats: "90 PV",
    lore: "Bloc rocheux sombre traverse de veines noires et luisantes, niche principalement dans les secteurs rocailleux. Plus dur qu un rocher ordinaire, il requiert une pioche pour etre exploite et libere a la fois du charbon combustible et un peu de pierre brute."
  },
  {
    id: "entity_iron_ore_rock",
    tab: "nature",
    name: "Filon de Fer",
    sprite: "entity_iron_ore_rock",
    stats: "110 PV",
    lore: "Roche sombre traversee de veines blanc-rose brillantes riches en minerai de fer brut. Rare en surface mais present dans les mines, il exige une pioche pour en extraire le minerai a fondre en lingots."
  },
  {
    id: "entity_bush",
    tab: "nature",
    name: "Buisson a Baies",
    sprite: "entity_bush",
    stats: "25 PV",
    lore: "Arbuste touffu et bas portant des grappes de petites baies rouge carmin, tres commun en lisiere de plaine et dans les clairieres. Facile a recolter a mains nues des les premieres minutes, il offre une source de nourriture immediate pour eviter la famine avant de pouvoir chasser."
  }
];

export const CODEX_BASE_INFO = {
  wheat_seed: "Petite graine rustique enfouie dans la terre meuble et parfois mise au jour en creusant a la pelle. Semee dans un sillon fraichement laboure, elle germe pour former un champ de ble dore.",
  wheat: "Gerbe de ble mur recoltee a la main sur une parcelle arrivee a maturite. Ces epis dores constituent la base de l agriculture de l archipel et permettent de moudre de la farine.",
  flour: "Poudre claire et fine obtenue en broyant des epis de ble. Elle ouvre l acces a la boulangerie de camp, permettant de petrir du pain nourrissant ou un gateau complet.",
  bread: "Miche doree a la croute croustillante, preparee a partir de farine. Tres reconfortante pour la vitalite apres une nuit agitee, elle reste seche et ne remplace pas une bonne gourde d eau.",
  milk_bucket: "Seau rempli de lait frais recolte patiemment sur une vache des prairies. Boisson douce et nourrissante, il entre egalement dans la confection des gateaux.",
  cake: "Gateau moelleux prepare sans sucre ajoute a partir de farine, de lait et d oeuf. Sa richesse en fait une provision ideale avant de descendre explorer une mine profonde.",
  watering_can: "Arrosoir en fer forge concu pour irriguer regulierement vos sillons. Rempli au bord d un point d eau ou a l aide d un seau, il maintient la terre humide et accelere nettement la pousse du ble.",
  bucket_empty: "Recipient robuste en fer forge capable de transporter de l eau douce ou de recueillir le lait frais des vaches. Une fois rempli d eau, il permet de ravitailler directement vos gourdes et votre arrosoir.",
  bucket_water: "Seau rempli d eau claire. Il sert de reserve mobile pour recharger votre arrosoir pres des champs ou remplir plusieurs gourdes sans retourner au rivage.",
  wood_hoe: "Outil agricole leger taille dans le bois pour ouvrir vos premiers sillons dans l herbe des plaines et lancer une culture de ble pres de votre refuge.",
  stone_hoe: "Houe dotee d une lame en pierre plus lourde qui retourne la terre avec aisance et encaisse de nombreuses saisons de labour.",
  flint_hoe: "Houe fine armee d un eclat de silex tranchant, appreciee pour sa vivacite lorsque l on amenage rapidement de vastes champs.",
  iron_hoe: "Houe en fer forge d une solidite remarquable, concue pour entretenir durablement les plus grandes exploitations agricoles.",
  wood_spear: "Arme d hast a deux mains taillee dans une longue branche affutee. Son allonge permet de tenir les creatures a distance d un coup d estoc droit ou de la projeter en plein vol.",
  stone_spear: "Lance equilibree coiffee d une pointe en pierre solide. Redoutable aussi bien pour chasser le gibier nerveux que pour repousser les rôdeurs nocturnes.",
  flint_spear: "Lance vive a pointe de silex effilee, capable de frapper vite au corps a corps comme de se ficher profondement dans une cible en fuite.",
  iron_spear: "Lance d elite a fer blanc forge, offrant une allonge redoutable et une force de penetration superieure lors des lancers de precision.",
  chicken_raw: "Volaille fraichement prelevee sur un poulet sauvage. Sa chair legere gagne enormement a etre rotie au Four avant d etre consommee.",
  chicken_cooked: "Poulet roti a la peau doree, offrant un repas savoureux qui restaure efficacement l energie et la sante.",
  feather: "Plume legere et souple laissee par les poulets. Trop douce pour effrayer ses proprietaires si on les effleure avec, elle sert avant tout a confectionner un carnet pour consigner ses decouvertes.",
  egg_raw: "Oeuf frais pondu ou recolte sur les poulets des plaines. Peut depanner cru en cas de faim, mais se revele bien plus utile cuit au Four ou incorpore dans un gateau.",
  egg_cooked: "Oeuf cuit a point sur les braises d un Four. Malgre sa taille modeste, son apport nutritif exceptionnel suffit a rassasier completement un survivant affame.",
  book_item: "Carnet relie de cuir accompagne d une plume, permettant de rediger vos notes d expedition, vos coordonnees de mines ou un journal signe que personne ne pourra alterer.",
  iron_ore: "Fragment de roche sombre incruste de veines blanc-rose riches en fer brut. Rare a la surface mais present dans les galeries souterraines, il doit etre fondu pour reveler son metal.",
  iron_ingot: "Lingot de fer blanc pur coule au Four ou au Fourneau. Ce metal resistant marque un tournant decisif dans la survie, ouvrant la voie aux meilleurs outils, armures et recipients.",
  iron_axe: "Hache lourde a fer blanc brillant capable d abattre sans effort les plus grands arbres de l archipel.",
  iron_pick: "Pioche forgee en fer blanc d une robustesse exceptionnelle, ideale pour briser rapidement la roche des mines et extraire les filons profonds.",
  iron_sword: "Epee longue a lame blanche eclatante et garde renforcee. Bien plus tranchante et durable que la pierre, elle devient vite l alliee indispensable des nuits sauvages et des cavernes.",
  iron_helmet: "Heaume en fer forge a visiere etroite qui protege efficacement la tete contre les coups violents et les fleches dans l obscurite.",
  iron_chestplate: "Cuirasse d acier ajustee offrant la meilleure protection du torse face aux assauts repetes des creatures nocturnes et des gardiens souterrains.",
  iron_leggings: "Jambieres articulees en fer qui renforcent la defense sans entraver vos deplacements lors des combats serres.",
  eyeman_eye: "Globe cristallin d un bleu lumineux arrache a un Eyeman vaincu. Il degage une energie instable qui, rassemblee en nombre au Combineur, permet de forger une lame hors du commun.",
  eye_sword: "Epee de fer transfiguree par l energie des Eyemen, reconnaissable a l oeil cyan serti dans sa garde et a sa lame bleu eclatant. Son pouvoir permet de se teleporter instantanement pour echapper au danger.",
  entity_chicken: "Oiseau vif et craintif des plaines qui picore le sol en petits groupes et fuit plus vite qu un humain a la moindre alerte.",
  entity_eyeman: "Gardien obscur a l unique oeil cyan qui veille au fond des mines profondes et se teleporte dans des gerbes d etincelles sombres.",
  entity_iron_ore_rock: "Filon de roche sombre traverse de veines blanc-rose brillantes. Demande une pioche pour en detacher le minerai de fer brut.",
  wood: "Rondins de bois brut issus des arbres communs de l archipel. C est le materiau fondateur de toute survie : il sert a tailler les premiers manches d outils, a batir vos murs et toits de depart, ainsi qu a alimenter vos foyers et feux de camp.",
  birch_wood: "Bois pale au grain fin et regulier, recolte exclusivement sur les bouleaux et les Grands Bouleaux. Plus elastique et resistant aux fissures que le bois ordinaire, il est prise pour l artisanat de haute durabilite.",
  stone: "Blocs de granit gris extraits des rochers a l aide d une pioche. Bien plus solide et lourd que le bois, ce materiau constitue le passage oblige vers des outils performants, des fours resistants a la chaleur et des fortifications durables.",
  coal: "Charbon mineral noir extrait des filons rocheux sombres. Sa combustion lente et reguliere degage une chaleur intense, ideale pour alimenter les Fours, les Fourneaux de fusion et les Purificateurs d eau sans recharger sans cesse.",
  sand: "Sable siliceux fin et sec ramasse sur les Tas de Sable des plages ou deterre sur le littoral. A l etat brut il semble anodin, mais soumis a la haute temperature d un Fourneau il se vitrifie pour donner du Verre translucide.",
  glass: "Plaque de verre clair obtenue en faisant fondre du Sable dans un Fourneau. Rigide mais transparente, cette matiere ouvre l acces aux murs avec fenetres qui transforment la maniere de surveiller votre base.",
  flint: "Eclat de roche siliceuse noire au bord naturellement tranchant, libere occasionnellement lors du minage des rochers. Plus leger et plus coupant que le granit ordinaire, il sert a forger des outils vifs et des pointes de fleches.",
  bone: "Os blanchis et robustes recuperes sur les squelettes nocturnes vaincus ou parfois sur le gros gibier comme les vaches. Materiau rigide et leger, il sert a faconner des torches longue duree et des objets d artisanat avances.",
  wool: "Toison blanche, douce et isolante prelevee sur les moutons des plaines. Sa texture epaisse retient la chaleur corporelle et amortit la durete du sol, ce qui en fait un element irremplacable pour amenager un couchage.",
  leather: "Peau epaisse et souple issue des vaches des prairies. Travaillee sur un Etabli, elle sert aussi bien a coudre des pieces d armure protectrices qu a assembler des gourdes etanches pour transporter de l eau.",
  arrow: "Projectiles legers composes d un fut en bois taille et d une pointe en silex affutee. Indispensables pour utiliser un Arc, ils permettent d engager les creatures hostiles ou le gibier craintif bien avant d etre a portee de riposte.",
  berry: "Petites baies sauvages rouge vif cueillies sur les buissons des plaines et des forets. Elles se consomment directement sans preparation et constituent l alimentation d urgence la plus accessible des l arrivee sur l ile.",
  apple: "Pomme juteuse et sucree recoltee sous les rares Grands Arbres a Pommes. Bien plus rassasiante que les baies sauvages, elle restaure a la fois la faim, une fraction de la soif et un peu de vitalite sans aucune cuisson.",
  mutton_raw: "Morceau de viande de mouton fraichement decoupe. Consommable crue en cas de famine extreme, mais son rendement energetique reste faible tant qu elle n a pas ete saisie sur des braises.",
  mutton_cooked: "Gigot de mouton dore a point dans un Four. Son odeur chaude et sa chair tendre comblent une grande part de la faim tout en favorisant la recuperation physique apres un combat.",
  beef_raw: "Piece epaisse de viande de boeuf prelevee sur une vache. Riche en proteines mais lourde a digerer crue, elle revele tout son potentiel une fois grillee longuement au Four.",
  beef_cooked: "Steak de boeuf juteux et parfaitement grille au Four. C est l une des rations les plus riches disponibles, capable de restaurer la moitie de votre jauge de faim et une part genereuse de votre sante en une seule bouchee.",
  pork_raw: "Cotelette de porc fraiche issue des cochons des forets de bouleaux. Peu nourrissante telle quelle, elle est avant tout destinee a passer au Four pour devenir une ration de choix.",
  pork_cooked: "Cotelette de porc rotie a coeur, croustillante et tres energetique. Elle rivalise avec le boeuf grille pour tenir la faim a distance et soigner efficacement vos blessures de terrain.",
  wood_axe: "Hache rudimentaire taillee entierement dans le bois. Premiere veritable cle de progression sur l ile, elle accelere nettement l abattage des arbres ordinaires et permet enfin d entamer les Grands Arbres.",
  wood_pick: "Pioche primitive assemblee avec du bois durci. Elle ouvre l acces aux gisements de roche et de charbon, debloquant ainsi toute l ere de la pierre, du silex et des stations de chauffe.",
  wood_sword: "Lame d entrainement taillee dans une planche robuste. Beaucoup plus efficace que vos poings nus pour repousser les premiers zombies nocturnes et maintenir les creatures hostiles a distance par le recul.",
  wood_shovel: "Pelle simple en bois concue pour retourner la terre meuble et le sable des plages. Elle permet de creuser des trous, d exploiter les Tas de Sable cotiers et de deterrer des tresors enfouis.",
  flint_axe: "Hache legere a lame de silex taille. Si son tranchant brut reste proche de la pierre, sa legerete autorise une cadence de coupe remarquablement nerveuse sur tous les types d arbres.",
  flint_pick: "Pioche fine armee d une pointe de silex affutee. Elle compense une frappe legerement plus douce que la pierre par une vitesse d execution superieure sur les rochers et filons de charbon.",
  flint_dagger: "Lame courte et aceree en silex, concue pour des frappes eclairs au corps a corps. Son faible recul et sa cadence fulgurante en font une arme redoutable contre les cibles isolees.",
  flint_shovel: "Pelle de precision a lame de silex taille, la plus rapide et la plus resistante de sa categorie. Elle ouvre un trou en seulement deux coups et recolte les Tas de Sable a une vitesse impressionnante.",
  stone_axe: "Hache lourde a fer de granit solidement ligature. Tres puissante et durable, elle abat les arbres communs en quelques coups et vient a bout des Grands Arbres sans faiblir.",
  stone_pick: "Pioche robuste en pierre taillee, pilier de l extraction miniere. Sa tete lourde brise efficacement la roche et les veines de charbon tout en offrant une belle endurance.",
  stone_sword: "Epee solide a lame de pierre affutee, equilibree entre degats puissants et recul net. Elle constitue l arme principale de confiance pour tenir tete aux zombies et achever les squelettes au corps a corps.",
  stone_shovel: "Pelle robuste a fer de pierre, nettement plus rapide et endurante que le modele en bois. Elle creuse des trous profonds en trois coups et recolte efficacement le sable des plages.",
  stone_axe_birch: "Hache en pierre dont le manche a ete remplace par du Bois de Bouleau sur un Combineur. Elle conserve toute la force de frappe du granit tout en beneficiant d une longevite exceptionnelle.",
  stone_pick_birch: "Pioche en pierre renforcee au Bois de Bouleau via le Combineur. L elasticite du bois clair absorbe les vibrations de la roche et porte sa durabilite a 300 frappes.",
  stone_sword_birch: "Epee en pierre munie d une poignee renforcee en Bois de Bouleau. Elle offre une prise sure et une endurance remarquable de 300 coups pour les survivants qui affrontent regulierement la nuit.",
  stone_shovel_birch: "Pelle en pierre montee sur un manche en Bois de Bouleau. Sa resistance accrue en fait la compagne ideale des grands travaux de terrassement et des chasses aux tresors repetees.",
  club: "Gourdin massif taille dans un bois lourd et dense. Plutot que de trancher, son impact sourd provoque une onde de choc qui assomme net les animaux comme les creatures nocturnes pendant plusieurs secondes.",
  bow: "Arc souple tendu d une corde robuste, concu pour propulser des fleches a pointe de silex sur de longues distances. Il permet de chasser le gibier avant qu il ne vous sente et de dueller les squelettes a armes egales.",
  hammer: "Marteau d artisan a tete lourde de pierre et silex. Il n est pas fait pour le combat mais pour l entretien avance de votre base : il repare vos constructions endommagees et cloue des renforts structurels.",
  leather_helmet: "Casque ajuste cousu dans un cuir tanne epais. Il protege le crane contre les coups de griffes et les fleches perdues, absorbant une fraction fixe de tous les degats recus.",
  leather_chestplate: "Plastron renforce de sangles et d epaulieres en cuir, piece maitresse de la tenue de protection. Il offre a lui seul la plus grande reduction de degats de l ensemble en cuir.",
  leather_leggings: "Jambieres souples en cuir renforce aux genoux, concues pour proteger les jambes sans entraver la vitesse de course ni l agilite en foret.",
  treasure_map: "Vieux parchemin jauni trouve dans les cabanons abandonnes de l archipel. Il represente les contours d une zone precise et porte une croix rouge marquant l emplacement d un coffre au tresor enfoui.",
  torch: "Baton de bois enduit de resine et coiffe d une flamme vive. Elle perce l obscurite intense de la nuit et permet aussi d enflammer directement les creatures hostiles si vous frappez avec.",
  canteen_empty: "Gourde souple cousue en cuir etanche (1 dose). Vide, elle permet de puiser de l eau de mer saumatre (+45 Soif, -12 Faim) au rivage ; une fois purifiee en eau douce, elle offre +55 Soif sans aucun malus.",
  canteen_salt: "Gourde en cuir remplie d eau de mer saumatre. Son gout acre empeche de la consommer directement sans compromettre votre hydratation.",
  canteen_full: "Gourde en cuir remplie d eau douce et purifiee. Une seule gorgee redonne une grande bouffee d hydratation et permet d explorer loin des cotes en toute serenite.",
  big_canteen_0: "Grande gourde en cuir assemblee au Combineur (capacite 2 doses). Passe de l etat vide (0/2) a 1 ou 2 doses d eau salee au rivage, puis a 1 ou 2 doses d eau douce pure (+55 Soif par gorgee) apres passage au Purificateur.",
  big_canteen_salt_1: "Grande gourde contenant actuellement une dose d eau salee a traiter. Sa capacite permet encore de puiser une seconde dose avant de passer au Purificateur.",
  big_canteen_salt_2: "Grande gourde remplie a ras bord de deux doses d eau salee. Trop lourde en sel pour etre bue ainsi, elle attend son passage dans un Purificateur.",
  big_canteen_1: "Grande gourde contenant une dose d eau douce prete a boire. Sa capacite double vous laisse la possibilite de la recharger a tout moment.",
  big_canteen_2: "Grande gourde pleine de deux doses d eau douce pure. Elle assure une autonomie hydrique remarquable pour traverser plusieurs biomes sans halte.",
  purifying_canteen: "Chef-d oeuvre d ingenieurie de survie assemble au Combineur avec une Grande Gourde et du charbon actif (2 doses). Elle filtre automatiquement chaque dose d eau salee en eau douce pure pendant vos deplacements.",
  workbench: "Table de charpentier solide equipee d outils de taille et d assemblage. Elle debloque la majorite des recettes avancees : armes de pierre, armures en cuir, murs, fenetres et stations de camp.",
  combiner: "Atelier d assemblage de precision en pierre, dedie a la fusion d objets deja existants. Il permet d ameliorer vos outils en pierre avec du Bois de Bouleau et de concevoir les gourdes avancees.",
  furnace: "Foyer ferme en pierre maconnee concu specifiquement pour la cuisson des viandes en temps reel. Alimente en bois ou en charbon, il transforme vos prises de chasse en rations nourrissantes et soignantes.",
  smelter: "Fourneau industriel a haute temperature, reserve exclusivement a la fusion de materiaux bruts comme le Sable. Il refuse toute nourriture mais atteint la chaleur necessaire pour vitrifier le sable en Verre.",
  water_purifier: "Alambic de camp dote d un bassin superieur, d un filtre a charbon et d un petit foyer. Il dessale rapidement vos gourdes d eau de mer pour fournir une eau douce limpide en quelques secondes.",
  chest: "Coffre en bois cercle de fer offrant dix-huit emplacements de stockage securises. Indispensable des que votre sac se remplit de materiaux, d outils de rechange et de provisions.",
  bestiary: "Pupitre en bois supportant un grand registre relie de cuir, dedie a l archivage de toutes vos decouvertes sur l archipel. Chaque creature vaincue, ressource r\u00e9coltee ou objet fabrique y enrichit ses pages.",
  bed: "Couchette en bois garnie d un matelas de laine epaisse. S y reposer permet de passer les nuits trop longues et surtout de definir un point de reapparition fiable en cas de chute.",
  campfire: "Cercle de pierres garni de buches enflammees qui repousse la nuit sur un large rayon. Source de lumiere chaleureuse et rassurante pour securiser une clairiere ou baliser l entree d un camp.",
  bone_torch: "Brasero vertical taille dans un os massif et couronne d une flamme claire. Bien plus compact qu un feu de camp, il s integre facilement dans les couloirs, les ateliers et les chambres.",
  wood_wall: "Palissade de planches epaisses solidement clouees, base des premiers abris fermes. Elle bloque le passage des creatures nocturnes et isole visuellement l interieur de votre maison.",
  wood_glass_wall: "Mur en bois perce d une fenetre vitree a croisillons. Il conserve la solidite d une cloison en bois tout en vous permettant de guetter l exterieur sans jamais ouvrir la porte.",
  wood_door: "Porte battante en planches ajustees sur gonds, permettant d entrer et sortir de votre abri tout en isolant l interieur lorsqu elle est rabattue.",
  wood_floor: "Plancher de lames de bois pose a meme le sol pour assainir et delimiter les pieces de votre maison. Il empeche egalement de creuser accidentellement sous vos pieds.",
  wood_roof: "Toiture de bardeaux de bois couvrant votre abri. Elle masque l interieur de la maison depuis l exterieur et se dissipe en douceur des que vous franchissez le seuil.",
  stone_wall: "Rempart epais de blocs de granit maconnes, trois fois plus resistant qu une paroi en bois. C est la defense de reference pour batir une forteresse durable face aux nuits avancees.",
  stone_glass_wall: "Mur en pierre taille integre d une fenetre vitree encastree. Il associe la tres haute resistance de la maconnerie a la visibilite tactique d un poste d observation.",
  stone_door: "Porte lourde en pierre taillee concue pour resister aux raids nocturnes les plus acharnes. Elle protege efficacement le point faible naturel de toute fortification.",
  stone_floor: "Dallage de pierre grise parfaitement ajuste, ideal pour les ateliers, forges et salles des coffres. Robuste et propre, il donne un cachet massif a votre base.",
  stone_roof: "Couverture d ardoises et de dalles de pierre offrant une protection maximale contre les assauts et les intemperies. Plus sombre et austere que le bois, elle signe une veritable citadelle."
};

export const CODEX_BONUS_INFO = {
  entity_chicken: "Bien plus vif qu un humain a la course, le poulet s eparpille aussitot qu on le menace avec une arme classique. Utiliser une lance a distance, un arc ou le gourdin permet d eviter une poursuite sans fin. Fait etonnant releve par les fermiers : l effleurer avec une simple plume ne declenche aucune panique chez lui.",
  entity_eyeman: "Tant que vous n engagez pas le combat, le gardien reste accroupi au centre du Temple de l Oeil, ce qui vous laisse le temps de poser des torches, manger et preparer votre arme. Des le premier coup, la porte du sanctuaire se scelle et il se teleporte regulierement dans votre dos : restez mobile, gardez votre endurance et frappez juste apres ses apparitions.",
  entity_iron_ore_rock: "Meme si quelques affleurements blanc-rose se rencontrent parfois a l air libre dans les zones rocheuses, la maniere la plus fiable de faire le plein de fer reste d explorer les mines souterraines et d observer les parois rocheuses ou brillent de discrets filons enfouis.",
  wheat_seed: "Une seule pelle suffit a mettre au jour vos premieres graines en retournant la terre des plaines. Pensez a en garder toujours quelques-unes en reserve dans un coffre afin de pouvoir relancer vos champs apres un hiver ou une attaque.",
  wheat: "Des que vos epis virent au dore lumineux, vous pouvez les recolter directement a mains nues sans user votre houe. Maintenir les sillons arroses raccourcit nettement l attente entre deux moissons.",
  flour: "Moudre votre ble des la recolte libere de la place dans vos coffres et vous permet de cuisiner rapidement du pain ou des gateaux avant de partir explorer une mine profonde.",
  bread: "Excellent soin de secours en pleine exploration grace a sa forte recuperation de vitalite, le pain reste tres sec : gardez toujours une gourde d eau douce ou un seau de lait a portee de main.",
  milk_bucket: "Pour remplir un seau de lait sans effrayer le troupeau, approchez-vous calmement d une vache avec un seau vide et suivez le rythme de plus en plus vif de la barre de traite. Une fois rempli, le lait desaltère autant qu il nourrit.",
  cake: "Bien qu il ne contienne aucun sucre ajoute, ce gateau figure parmi les rations les plus completes de l archipel. Preparez-en avant d affronter le Temple de l Oeil pour encaisser le combat sur la duree.",
  watering_can: "Un seul plein d arrosoir permet d irriguer plusieurs parcelles d affilee sans retourner au lac. En emportant un seau d eau a la ceinture, vous pouvez recharger votre arrosoir directement au milieu de vos champs.",
  bucket_empty: "Indispensable des que votre camp s eloigne du rivage : lorsqu il est plein d eau et que vous portez plusieurs gourdes ou un arrosoir, le seau ouvre un menu dedie pour choisir exactement quel recipient ravitailler.",
  bucket_water: "Utiliser le seau comme citerne portable evite de multiplier les allers-retours vers les points d eau, en particulier pour entretenir un grand potager ou recharger la gourde purificatrice.",
  wood_hoe: "Parfaite pour ouvrir vos premiers sillons pres du camp sans consommer de pierre ni de fer. Son usure reste moderee tant que vous recoltez les epis murs a la main.",
  stone_hoe: "Nettement plus endurante que le bois, elle suffit largement a tracer un grand champ de ble capable de nourrir durablement votre base.",
  flint_hoe: "Sa legerete en fait l outil prefere des cultivateurs qui veulent labourer une vaste plaine en quelques secondes avant la tombee de la nuit.",
  iron_hoe: "Concue pour durer des dizaines de recoltes, elle accompagne les grandes exploitations agricoles sans jamais vous lacher en plein labour.",
  wood_spear: "Son allonge vous permet de piquer un zombie avant qu il n entre dans sa zone de frappe. Attention toutefois : la lancer use bien davantage la pointe qu un simple coup d estoc au corps a corps.",
  stone_spear: "Tres efficace pour chasser les poulets ou les moutons sans courir derriere eux. Si votre lancer manque sa cible, la lance finit par retomber au sol devant vous ou vous pouvez la ramasser.",
  flint_spear: "Sa pointe aceree excelle dans les couloirs etroits des mines ou l espace manque pour esquiver. N oubliez pas que manier une lance mobilise vos deux mains et range la torche secondaire.",
  iron_spear: "L arme d hast la plus redoutable de l archipel : elle combine portee securisante dans les cavernes et lancer devastateur contre les ennemis a distance comme les squelettes.",
  chicken_raw: "La volaille crue n apporte qu un faible sursis en cas d urgence ; passez-la toujours au Four pour obtenir un roti nettement plus nourrissant.",
  chicken_cooked: "Leger a empiler dans le sac et rapide a preparer, le poulet roti est un excellent compagnon des premieres explorations souterraines.",
  feather: "Conservez vos plumes dans votre coffre d atelier : elles servent a fabriquer des carnets pour noter les coordonnees des mines profondes ou des biomes rares.",
  egg_raw: "Meme s il peut depanner cru, mieux vaut le reserver au Four ou a la confection d un gateau pour en tirer toute la valeur nutritive.",
  egg_cooked: "Malgre sa simplicite, l oeuf cuit comble entierement la faim d un seul coup : gardez-en toujours quelques-uns en reserve pour les situations critiques.",
  book_item: "Une fois signe, un livre devient definitivement protege contre toute modification. Ideal pour archiver un journal de survie ou laisser un recit dans un coffre de base.",
  iron_ore: "Ne laissez jamais votre minerai brut dormir au fond d un sac : passez-le au Fourneau ou au Four avec du charbon pour obtenir des lingots blancs prets a forger.",
  iron_ingot: "Priorisez d abord une Pioche en Fer pour creuser rapidement les parois des mines et decouvrir des salles secretes, puis forgez votre Epee et votre armure avant de defier l Eyeman.",
  iron_axe: "Sa lame blanche coupe les plus gros troncs en un temps record, ce qui reduit grandement le temps passe en foret a la tombee du soir.",
  iron_pick: "Dans les galeries souterraines, la Pioche en Fer pulverise les parois rocheuses cassables d un seul coup net, transformant les murs en raccourcis tactiques et ouvrant vite les passages secrets.",
  iron_sword: "Sa puissance et sa longevite surpassent largement la pierre. Elle constitue egalement la piece maitresse requise au Combineur pour forger la legendaire Epee de l Oeil.",
  iron_helmet: "Combine au plastron et aux jambieres, le heaume en fer encaisse sans faiblir les volees de fleches des squelettes dans les couloirs serres des mines.",
  iron_chestplate: "Piece centrale de votre defense souterraine, la cuirasse d acier fait toute la difference face aux coups lourds de l Eyeman dans le Temple de l Oeil.",
  iron_leggings: "Complete idealement l armure de fer tout en preservant votre mobilite pour esquiver les teleportations dans le sanctuaire.",
  eyeman_eye: "Conservez precieusement chaque oeil recupere sur un Eyeman. Une fois les Eyemen liberes dans l Overworld, traquez-les de nuit jusqu a reunir cinq yeux pour le Combineur.",
  eye_sword: "Utilisez sa teleportation au clic droit pour vous extraire d un encerclement de zombies ou franchir une impasse en un clin d oeil, tout en gardant un oeil sur son temps de recharge.",
  entity_zombie: "Les observations prouvent que ces creatures sont capables de contourner intelligemment les obstacles et les arbres pour vous encercler. Si vous vous retranchez derriere des murs, elles concentrent instinctivement leurs coups sur les portes avant d attaquer le reste de la structure. Aux premieres lueurs de l aube, le rayonnement solaire embrase leurs tissus et les reduit rapidement en cendres.",
  entity_skeleton: "Comportement tactique tres inhabituel releve par les anciens explorateurs : lorsqu un squelette vous repere a l abri dans une maison close, il ne perd pas son temps a frapper la porte. Il part chercher le zombie le plus proche pour le guider en raid directement contre votre entree. Les arbres et les rochers restent vos meilleurs boucliers naturels pour briser sa ligne de tir.",
  entity_sheep: "Un couple de moutons ne se separe jamais : si l un des deux est attaque, son partenaire s enfuit immediatement avec lui jusqu a sortir completement de votre champ de vision. Les chasseurs experimentes utilisent un gourdin pour etourdir brievement leur proie, ou privilegient le tir a l arc a distance afin d eviter une poursuite interminable.",
  entity_cow: "Le troupeau reagit comme un seul organisme face a la menace et court a une allure presque egale a celle d un humain en sprint. Tenter de les chasser a pied avec une simple epee s avere souvent epuisant : immobiliser un individu d un coup de gourdin ou le pieger dans un trou creuse a l avance change totalement la donne.",
  entity_pig: "Contrairement aux autres animaux de l archipel, le cochon ne porte ni cuir utilisable ni toison : sa valeur reside entierement dans ses cotelettes charnues. Une fois passees au feu, elles figurent parmi les rations les plus efficaces pour restaurer a la fois l energie et la vitalite lors de longues expeditions.",
  entity_tree: "Bien qu il soit abattable sans equipement, une hache divise drastiquement le temps de coupe et preserve votre precieuse journee avant le crepuscule. Les bouquets d arbres denses offrent aussi un excellent couvert visuel et physique contre les fleches de squelettes si la nuit vous surprend loin de votre base.",
  entity_birch_tree: "Son bois clair est nettement plus nerveux et elastique que le bois ordinaire. Les artisans qui prennent la peine d explorer ces forets l utilisent au Combineur pour remplacer les manches standards de leurs outils de pierre, multipliant ainsi leur longevite sur le terrain.",
  entity_big_birch_tree: "Les releves cartographiques indiquent qu il ne pousse guere plus d un seul geant de cette taille par foret de bouleaux. N entreprenez pas son abattage avec une hache presque brisee ou a la tombee du jour : sa coupe est longue, mais un seul tronc suffit a alimenter tous vos renforcements d outils pendant des jours.",
  entity_big_tree: "A duree de recolte egale avec une bonne hache en pierre ou en silex, abattre un Grand Arbre s avere plus rentable que de courir entre plusieurs petits arbres isoles. Pensez a degager les alentours si vous travaillez tard, car sa large couronne masque facilement l approche silencieuse d un zombie.",
  entity_apple_big_tree: "Ces arbres sont presque aussi rares que les filons de charbon et meritent d etre marques sur votre carte lorsque vous explorez. Leurs fruits constituent une reserve de secours ideale en voyage, car ils apaisent simultanement la faim et la soif sans necessiter de feu ni de cuisson.",
  entity_rock: "Les strates internes de ces rochers renferment parfois des nodules de silex qui se detachent lors de l extraction. Gardez precieusement chaque eclat recupere : ils ouvrent l acces aux outils legers a haute cadence, a la dague de recolte rapide et aux fleches de chasse.",
  entity_sand_pile: "Meme si vous pouvez parfois trouver un peu de sable en creusant au hasard sur la plage, exploiter directement les Tas de Sable visibles en surface reste beaucoup plus rapide et economise la durabilite de votre pelle. Un simple aller-retour sur le littoral suffit a lancer votre production de verre.",
  entity_coal_rock: "Le charbon extrait de ces gisements brule avec une intensite nettement superieure a celle du bois sec, offrant deux fois plus de rendement thermique dans un Four ou un Fourneau. Une petite reserve de charbon vous evite de raser toute la foret autour de votre camp pour cuire vos viandes et fondre votre verre.",
  entity_bush: "Les baies se recoltent vite, mais une Dague en Silex tranche le buisson d un seul geste net et permet de faire le plein en quelques secondes lors d une fuite ou d un long trajet. Elles apportent egalement une infime touche d hydratation qui peut vous sauver si votre gourde est a sec.",
  wood: "Ne sous-estimez jamais votre stock de bois meme a un stade avance : le Marteau consomme du bois pour clouer des renforts sur vos murs en pierre, et un simple rondin reste un combustible d urgence fiable dans un Four, un Fourneau ou un Purificateur.",
  birch_wood: "Combine avec des outils en pierre sur un Combineur, ce bois clair remplace le manche standard et fait bondir leur durabilite jusqu a 300 utilisations. Il peut aussi servir de combustible de secours, mais il vaut bien mieux le reserver a vos outils.",
  stone: "Les constructions en pierre affichent trois fois la resistance du bois face aux assauts de zombies. En les combinant ensuite avec des renforts en bois poses au Marteau, vous obtenez des remparts capables de tenir des sieges entiers.",
  coal: "Un seul morceau de charbon assure deux cycles complets de cuisson ou de fusion, soit le double d une buche de bois. Il entre egalement dans la fabrication d equipements specialises comme le Marteau, le Purificateur ou le Fourneau.",
  sand: "Contrairement a la terre des plaines ou des forets, creuser sur le sable ne remonte jamais de bois ni de pierre : c est un moyen supplementaire de recuperer du sable tout en creusant des pieges cotiers. Gardez toujours quelques poignees pour batir votre premier Fourneau.",
  glass: "Deux plaques suffisent pour equiper un mur en bois ou en pierre d une fenetre solide. Placees sur les facades strategiques de votre maison, elles vous permettent d observer les mouvements exterieurs de jour comme de nuit sans jamais deverrouiller votre porte.",
  flint: "Les outils en silex frappent sensiblement plus vite que leurs equivalents en pierre, ce qui les rend tres agreables pour la recolte nerveuse ou l exploration. Le silex est aussi indispensable pour assembler la Dague, l Arc, le Marteau et le Four.",
  bone: "Les Torches en Os fabriquees a partir de ce materiau brulent indefiniment une fois plantees au sol, sans jamais demander de combustible. C est le moyen le plus propre et le plus sur d eclairer durablement l interieur et les abords de votre camp.",
  wool: "Il faut reunir deux balles de laine pour confectionner un Lit capable de fixer votre point de reapparition. Ne negligez pas les couples de moutons que vous croisez tot dans la partie : securiser votre lit change radicalement votre marge d erreur.",
  leather: "Un ensemble complet en cuir (Casque, Plastron et Jambieres) absorbe pres de la moitie des degats recus au combat. Le cuir est egalement la cle de l autonomie hydrique via les gourdes simples, grandes et purifiantes.",
  arrow: "Les fleches se fabriquent par lots de six a l Etabli, ce qui rend le tir a distance tres rentable contre les squelettes et les troupeaux de vaches. Pensez a verifier votre carquois avant la tombee de la nuit : un arc sans fleches est totalement muet.",
  berry: "Leur apport nutritif reste modeste, mais chaque poignee de baies redonne une petite gorg\u00e9e d hydratation en plus de calmer la faim. En garder une pile dans votre sac permet d encaisser une panne d eau loin des rivages.",
  apple: "Sa polyvalence en fait la ration d exploration par excellence : elle occupe un seul emplacement, ne demande aucun foyer et soigne legerement apres une escarmouche. Conservez-les pour vos longues traversees hors de la base.",
  mutton_raw: "Passer cette viande au Four multiplie largement son pouvoir rassasiant et lui confere un vrai effet reparateur sur votre sante. Ne la mangez crue qu en tout dernier recours.",
  mutton_cooked: "Tres equilibree et facile a obtenir des que vous chassez des moutons pour leur laine, cette ration constitue un excellent compromis quotidien pour les sorties en foret ou le minage.",
  beef_raw: "Ne gaspillez jamais un steak cru en le devorant sur le pouce : cinq secondes de cuisson suffisent a en faire l un des plats les plus puissants de tout l archipel.",
  beef_cooked: "Emportez toujours quelques steaks cuits lors de vos nuits dehors ou de vos chasses au tresor : leur fort soin immediat peut compenser plusieurs coups de zombie au milieu d un affrontement.",
  pork_raw: "Comme les cochons ne fournissent que cette viande, chasser dans un Birch Biome remplit rapidement un Four entier et securise vos provisions pour plusieurs jours.",
  pork_cooked: "Une simple pile de cotelettes cuites dans votre sac suffit pour traverser plusieurs biomes sans jamais ralentir. C est la recompense alimentaire directe de l exploration des forets de bouleaux.",
  wood_axe: "Bien que sa durabilite soit limitee, elle reste indispensable au tout debut pour franchir le cap des gros troncs. Une fois presque usee, elle peut encore depanner en tant que combustible d appoint dans un Four.",
  wood_pick: "Sa lame de bois s emousse vite contre le granit : des que vous avez extrait vos premieres pierres, fabriquez une pioche en pierre ou en silex pour economiser votre temps et votre bois.",
  wood_sword: "Elle reste legere et maniable pour survivre a votre premiere nuit, mais sa portee et sa solidite montrent vite leurs limites face a un groupe de morts-vivants. Remplacez-la des que la pierre est disponible.",
  wood_shovel: "Il lui faut plusieurs coups pour ouvrir un trou complet, mais elle suffit largement pour debuter vos premiers pieges a mobs ou ramasser vos premiers blocs de sable sur la plage.",
  flint_axe: "Tres appreciee par les explorateurs qui recoltent en mouvement, elle excelle pour degager rapidement un passage en foret dense ou abattre un Grand Bouleau sans lourdeur.",
  flint_pick: "Ideale pour enchainer rapidement plusieurs affleurements rocheux dans un biome pierreux tout en gardant une bonne reactivite si une menace approche.",
  flint_dagger: "Au-dela du combat rapproche, la Dague en Silex possede un atout cache : elle fauche les Buissons a Baies d un seul coup net, transformant la cueillette en geste instantane.",
  flint_shovel: "Outil de predilection pour la chasse aux tresors et la construction rapide de tranches piegees autour d un campement avant la tombee de la nuit.",
  stone_axe: "En la passant au Combineur avec du Bois de Bouleau, vous pouvez remplacer son manche standard pour tripler quasiment sa durabilite sans perdre un seul point de puissance.",
  stone_pick: "Comme les autres outils en pierre, son manche peut etre renforce au Combineur avec du Bois de Bouleau pour creer une pioche d expedition presque inusable.",
  stone_sword: "Combinee avec une Torche en main gauche, elle vous permet de combattre a pleine puissance en pleine nuit noire. Renforcee au Bois de Bouleau, elle encaisse des dizaines d affrontements.",
  stone_shovel: "Un excellent equilibre entre cout modeste et rapidite de terrassement. Son manche accepte egalement le renforcement au Bois de Bouleau sur le Combineur.",
  stone_axe_birch: "Concue pour les grands chantiers forestiers et l abattage des Grands Bouleaux : sa reserve de 300 utilisations vous dispense de transporter plusieurs haches de rechange.",
  stone_pick_birch: "L outil parfait pour vider entierement un biome rocheux de sa pierre, de son silex et de son charbon en une seule sortie.",
  stone_sword_birch: "On en retrouve parfois des exemplaires dans les coffres au tresor enfouis par d anciens aventuriers, preuve de sa reputation sur l archipel.",
  stone_shovel_birch: "Avec 300 utilisations au compteur, vous pouvez creuser toute une ligne de fosses defensives autour de votre base sans craindre qu elle ne cede en plein travail.",
  club: "Arme tactique par excellence : un seul coup bloque un mouton ou une vache sur place avant qu ils ne fuient, ou fige un zombie dangereux pour vous laisser le temps de recharger, soigner ou vous repositionner.",
  bow: "Les fleches tirees en pleine course ou depuis le couvert d un arbre vous evitent d encaisser le moindre coup. Pensez a garder de la place dans votre sac pour des lots de fleches de rechange.",
  hammer: "Sur un Mur en Pierre ou une Porte en Pierre, le Marteau fixe des poutres en bois clouees qui augmentent fortement leur resistance maximale. C est la cle pour rendre une forteresse quasi imprenable.",
  leather_helmet: "Equipe dans l onglet Equipement, il apparait directement sur votre tete en jeu et se cumule avec le Plastron et les Jambieres. Surveillez sa durabilite au fil des nuits pour ne pas entrer au combat tete nue.",
  leather_chestplate: "Si votre stock de cuir est limite au depart, fabriquez le Plastron en priorite : son rapport protection/cout surpasse largement celui des autres pieces.",
  leather_leggings: "Associees au Casque et au Plastron, elles portent votre reduction totale des degats a 32 %, une protection legere mais precieuse en attendant des armures plus lourdes.",
  treasure_map: "Tant que vous gardez une carte dans votre sac, sa croix rouge apparait egalement en repere sur votre minimap et sur la grande carte. Une fois le coffre deterre et entierement vide, le parchemin se dechire definitivement.",
  torch: "Vous pouvez desormais l equiper dans le slot Main Gauche de votre Equipement : elle vous eclaire alors en permanence tout en vous laissant la main droite libre pour manier votre epee, votre hache ou votre arc.",
  canteen_empty: "Remplissez-la au bord de l eau puis purifiez-la dans un Purificateur d eau alimente en combustible : une fois videe, elle reste reutilisable a l infini et sert aussi a assembler la Grande Gourde.",
  canteen_salt: "Deposez-la dans un Purificateur d eau alimente en bois ou en charbon : en quelques secondes, la vapeur condensee vous rendra une gourde d eau douce cristalline.",
  canteen_full: "Une fois bue, la gourde redevient vide et reste reutilisable a l infini : pensez a la remplir et la purifier a nouveau des votre retour au camp.",
  big_canteen_0: "Remplissez-la completement (2/2) avant de la purifier pour rentabiliser votre combustible. Elle est aussi le composant central pour forger la Gourde Purificatrice au Combineur.",
  big_canteen_salt_1: "Remplissez-la completement au rivage avant de la purifier afin de rentabiliser au maximum chaque morceau de combustible.",
  big_canteen_salt_2: "Deux cycles rapides au Purificateur suffisent a la transformer en une reserve double d eau douce parfaite pour les longues expeditions.",
  big_canteen_1: "Gardez-la a portee de main lors des sessions de coupe ou de minage intensives : la soif descend plus vite que la faim sous le soleil.",
  big_canteen_2: "C est la reserve standard des survivants aguerris avant de debloquer le filtre autonome au charbon de la Gourde Purifiante.",
  purifying_canteen: "Son filtre interne convertit progressivement chaque dose salee en eau douce potable (+55 Soif) sans avoir besoin de feu, tout en affichant en temps reel l etat de ses deux doses.",
  workbench: "Il suffit de vous tenir a proximite de l Etabli pour acceder a ses plans d artisanat. En installer un a l interieur d un abri eclaire vous permet de fabriquer tranquillement pendant la nuit.",
  combiner: "Contrairement a l Etabli qui cree des objets a partir de matieres premieres, le Combineur transforme et renforce votre equipement pour lui donner une seconde vie bien plus performante.",
  furnace: "Sa cuisson continue de tourner en arriere-plan meme lorsque vous quittez l interface ou partez explorer les environs. Sa flamme diffuse aussi une douce lumiere chaude qui repousse les tenebres la nuit.",
  smelter: "Tout comme le Four, il fonctionne en temps reel pendant que vous vaquez a vos occupations et eclaire votre atelier lorsqu il est allume. Sa conception est prete pour accueillir d autres materiaux a fondre.",
  water_purifier: "Un seul morceau de charbon suffit a purifier de nombreuses gourdes a la suite. Place pres de votre entree ou dans votre atelier, il elimine definitivement la corvee de recherche d eau douce.",
  chest: "Les coffres disposent d un tri automatique et d un depot rapide des doublons pour ranger tout votre butin en un clin d oeil apres une expedition.",
  bestiary: "Consulter regulierement votre Bestiaire permet de reperer les comportements caches des monstres, les synergies de materiaux et votre progression dans les succes d exploration.",
  bed: "Installez toujours votre Lit dans une piece fermee et eclairee : si vous perdez la vie en expedition, vous vous reveillerez en securite chez vous, pret a repartir chercher votre cadavre.",
  campfire: "Contrairement a un Four, le Feu de camp brule en continu sans jamais consommer de combustible supplementaire. Ses braises et son panache de fumee rendent votre base reperable de loin dans l obscurite.",
  bone_torch: "Elle peut a la fois etre plantee durablement au sol et equipee dans votre Main Gauche pour eclairer vos deplacements nocturnes. Sa flamme ne s eteint jamais.",
  wood_wall: "Suffisante pour survivre aux premieres nuits, mais vulnerable face a un siege prolonge de plusieurs zombies. Pensez a la remplacer par de la pierre des que votre production miniere decolle.",
  wood_glass_wall: "Lorsque vous vous approchez de la vitre depuis l interieur, un arc de vision s ouvre vers l exterieur (tres large le jour, plus concentre la nuit). Vu de dehors, son cadre ressort en relief et luit chaudement si votre maison est eclairee.",
  wood_door: "Les zombies ciblent toujours les portes en priorite lorsqu ils assiegent une maison fermee : fermez-la systematiquement derriere vous la nuit et surveillez son etat apres chaque raid.",
  wood_floor: "Un sol continu relie a des murs et un toit forme une veritable piece habitable. Il sert aussi a organiser visuellement vos differents espaces (salon, forge, salle des coffres).",
  wood_roof: "Un toit complet au-dessus d une piece fermee declenche l isolation interieure et le zoom immersif, tout en coupant les ombres de nuages et les particules exterieures.",
  stone_wall: "En utilisant un Marteau avec du bois, vous pouvez clouer des poutres de renfort sur chaque mur en pierre, ajoutant encore 110 PV supplementaires et un aspect fortifie visible meme de dehors.",
  stone_glass_wall: "Ideal pour surveiller les approches nocturnes depuis un bunker en pierre : les zombies ne voient pas a travers comme par une porte ouverte, mais vous pouvez guetter leurs mouvements avant de sortir.",
  stone_door: "Tout comme le Mur en Pierre, la Porte en Pierre peut etre fortifiee au Marteau avec du bois pour encaisser encore plus de coups avant de ceder.",
  stone_floor: "Il s accorde naturellement avec les murs en pierre et les stations de chauffe comme le Four et le Fourneau pour creer un espace de travail clair et lisible.",
  stone_roof: "Associee a des Murs Vitres en Pierre et des Torches en Os a l interieur, elle cree un contraste lumineux saisissant lorsque vos fenetres brillent dans la nuit noire."
};

export const ACHIEVEMENT_BRANCHES = [
  { id: 'gather', title: 'RECOLTE & OUTILS', y: 90, color: '#e6a145' },
  { id: 'build', title: 'BASE & FORTERESSE', y: 235, color: '#8ab4d6' },
  { id: 'combat', title: 'COMBAT & NUIT', y: 380, color: '#eb6554' },
  { id: 'hunt', title: 'CHASSE & SURVIE', y: 525, color: '#72db93' }
];

export const ACHIEVEMENTS = [
  // Branche 1 : Recolte & Outils
  { id: 'first_wood', name: 'Bucheron Debutant', desc: 'Recolter votre premier Bois.', icon: 'wood', branch: 'gather', x: 110, y: 90, parent: null },
  { id: 'big_tree_cut', name: 'Colosse Vegetal', desc: 'Abattre un Grand Arbre a la hache.', icon: 'wood_axe', branch: 'gather', x: 290, y: 36, parent: 'first_wood' },
  { id: 'first_workbench', name: 'Artisan', desc: 'Fabriquer un Etabli.', icon: 'workbench', branch: 'gather', x: 290, y: 122, parent: 'first_wood' },
  { id: 'first_stone', name: 'Mineur', desc: 'Extraire votre premiere Pierre.', icon: 'stone', branch: 'gather', x: 480, y: 122, parent: 'first_workbench' },
  { id: 'first_flint', name: 'Etincelle de Silex', desc: 'Trouver un Silex dans un rocher.', icon: 'flint', branch: 'gather', x: 670, y: 76, parent: 'first_stone' },
  { id: 'mine_coal', name: 'Or Noir', desc: 'Extraire du Charbon.', icon: 'coal', branch: 'gather', x: 670, y: 162, parent: 'first_stone' },

  // Branche 2 : Base & Forteresse
  { id: 'first_shelter', name: 'Toit sur la Tete', desc: 'Poser un Mur, une Porte et un Toit.', icon: 'wood_roof', branch: 'build', x: 290, y: 245, parent: 'first_workbench' },
  { id: 'place_chest', name: 'Tresorier', desc: 'Poser un Coffre de stockage.', icon: 'chest', branch: 'build', x: 480, y: 245, parent: 'first_shelter' },
  { id: 'build_bestiary', name: 'Erudit de Cinder', desc: 'Construire et poser un Bestiaire.', icon: 'bestiary', branch: 'build', x: 670, y: 295, parent: 'place_chest' },
  { id: 'fortify_wall', name: 'Forteresse Imprenable', desc: 'Fortifier un mur ou une porte en pierre au Marteau.', icon: 'hammer', branch: 'build', x: 870, y: 245, parent: 'place_chest', challenge: true },

  // Branche 3 : Combat & Nuit
  { id: 'survive_night', name: 'Survivant de l Aube', desc: 'Survivre jusqu au Jour 2.', icon: 'campfire', branch: 'combat', x: 110, y: 390, parent: null },
  { id: 'slay_zombie', name: 'Chasseur de Zombies', desc: 'Eliminer votre premier Zombie.', icon: 'wood_sword', branch: 'combat', x: 300, y: 390, parent: 'survive_night' },
  { id: 'slay_skeleton', name: 'Briseur d Os', desc: 'Eliminer votre premier Squelette.', icon: 'bone', branch: 'combat', x: 490, y: 355, parent: 'slay_zombie' },
  { id: 'burn_enemy', name: 'Pyromane', desc: 'Enflammer un ennemi avec une Torche.', icon: 'torch', branch: 'combat', x: 490, y: 440, parent: 'slay_zombie' },
  { id: 'ko_club', name: 'Coup de Massue', desc: 'Mettre KO une creature ou un animal au Gourdin.', icon: 'club', branch: 'combat', x: 690, y: 390, parent: 'slay_skeleton', challenge: true },

  // Branche 4 : Chasse & Survie
  { id: 'hunt_sheep', name: 'Tondeur Sauvage', desc: 'Chasser un Mouton.', icon: 'wool', branch: 'hunt', x: 110, y: 535, parent: null },
  { id: 'craft_bed', name: 'Doux Reves', desc: 'Fabriquer un Lit avec de la Laine.', icon: 'bed', branch: 'hunt', x: 300, y: 535, parent: 'hunt_sheep' },
  { id: 'hunt_cow', name: 'Chasseur des Plaines', desc: 'Chasser une Vache.', icon: 'leather', branch: 'hunt', x: 490, y: 535, parent: 'hunt_sheep' },
  { id: 'cook_meat', name: 'Chef Cuistot', desc: 'Cuire une viande dans un Four.', icon: 'beef_cooked', branch: 'hunt', x: 690, y: 500, parent: 'hunt_cow' },
  { id: 'leather_canteen', name: 'Nomade Hydrate', desc: 'Creer une Gourde en Cuir au Combineur.', icon: 'big_canteen_2', branch: 'hunt', x: 690, y: 585, parent: 'hunt_cow', challenge: true },
  { id: 'first_wheat_harvest', name: 'Moissonneur', desc: 'Recolter du Ble mur sur une parcelle cultivee.', icon: 'wheat', branch: 'gather', x: 870, y: 122, parent: 'first_workbench' },
  { id: 'slay_eyeman', name: 'Regard Perçant', desc: "Vaincre un Eyeman et recuperer son Oeil.", icon: 'eyeman_eye', branch: 'combat', x: 870, y: 390, parent: 'slay_skeleton', challenge: true },
  { id: 'forge_eye_sword', name: 'Maitre de la Faille', desc: "Forger l'Epee de l'Oeil au Combineur.", icon: 'eye_sword', branch: 'combat', x: 990, y: 390, parent: 'slay_eyeman', challenge: true }
];

// ==================== CONFIGURATION CENTRALISEE DES COFFRES AU TRESOR ====================
export const TREASURE_CHEST_CONFIG = {
  specialCandidates: ['stone_sword_birch', 'stone_pick_birch'],
  specialDurabilityMinRatio: 0.60,
  specialDurabilityMaxRatio: 0.85,
  minBundles: 4,
  maxBundles: 5,
  lootPool: [
    { id: 'birch_wood', min: 4, max: 6 },
    { id: 'coal', min: 3, max: 5 },
    { id: 'leather', min: 3, max: 4 },
    { id: 'arrow', min: 6, max: 8 },
    { id: 'pork_cooked', min: 1, max: 2 },
    { id: 'flint', min: 3, max: 5 },
    { id: 'bone', min: 2, max: 3 }
  ]
};
