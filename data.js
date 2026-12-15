export const GAME_VERSION = '0.12.8';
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
  leather_helmet: { id: 'leather_helmet', name: 'Casque Cuir', type: 'armor', armorSlot: 'helmet', defense: 0.10, maxDurability: 100, sortGroup: 1, maxStack: 1, color: '#8c5228', info: 'Armure en cuir : reduit les degats recus de 10% (100 durabilite).' },
  leather_chestplate: { id: 'leather_chestplate', name: 'Plastron Cuir', type: 'armor', armorSlot: 'chestplate', defense: 0.20, maxDurability: 150, sortGroup: 1, maxStack: 1, color: '#7d4620', info: 'Armure en cuir : reduit les degats recus de 20% (150 durabilite).' },
  leather_leggings: { id: 'leather_leggings', name: 'Jambieres Cuir', type: 'armor', armorSlot: 'leggings', defense: 0.15, maxDurability: 125, sortGroup: 1, maxStack: 1, color: '#6e3c1a', info: 'Armure en cuir : reduit les degats recus de 15% (125 durabilite).' },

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
  stone_roof: { id: 'stone_roof', name: 'Toit Pierre', type: 'placeable', layer: 'roof', placeType: 'stone_roof', sortGroup: 3, maxStack: 64, hp: 300, color: '#576068', info: 'Toit renforce (300 PV).' }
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
  { output: 'leather_helmet', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 4 }, desc: 'Casque en cuir : -10% degats recus (100 durabilite)' },
  { output: 'leather_chestplate', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 7 }, desc: 'Plastron en cuir : -20% degats recus (150 durabilite)' },
  { output: 'leather_leggings', amount: 1, station: 'workbench', category: 'tools', cost: { leather: 5 }, desc: 'Jambieres en cuir : -15% degats recus (125 durabilite)' },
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
  pork_raw: 'pork_cooked'
};

export const SMELT_TIME_PER_ITEM = 4.0;

export const SMELTER_FUEL_VALUES = {
  wood: SMELT_TIME_PER_ITEM * 1,
  birch_wood: SMELT_TIME_PER_ITEM * 1,
  coal: SMELT_TIME_PER_ITEM * 2
};

export const SMELTER_MAP = {
  sand: 'glass'
};

export const CODEX_ENTITIES = [
  {
    id: 'entity_zombie',
    tab: 'creatures',
    name: 'Zombie',
    sprite: 'entity_zombie',
    stats: '70 PV',
    lore: 'Silhouettes desarticulées qui sortent de terre des que le soleil disparait. Leur demarche lourde cache une obstination redoutable face aux abris de fortune.'
  },
  {
    id: 'entity_skeleton',
    tab: 'creatures',
    name: 'Squelette',
    sprite: 'entity_skeleton',
    stats: '55 PV',
    lore: 'Tireur nocturne d une froide precision. Contrairement aux autres morts-vivants, il garde ses distances et observe les mouvements dans la penombre.'
  },
  {
    id: 'entity_sheep',
    tab: 'creatures',
    name: 'Mouton',
    sprite: 'entity_sheep',
    stats: '42 PV',
    lore: 'Herbivore craintif des clairieres, presque toujours observe par paire. Sa toison epaisse isole remarquablement bien de l humidite nocturne.'
  },
  {
    id: 'entity_cow',
    tab: 'creatures',
    name: 'Vache',
    sprite: 'entity_cow',
    stats: '75 PV',
    lore: 'Grand ruminant pacifique qui broute en troupeaux compacts dans les plaines. Le moindre bruit suspect met tout le groupe en fuite a l unisson.'
  },
  {
    id: 'entity_pig',
    tab: 'creatures',
    name: 'Cochon',
    sprite: 'entity_pig',
    stats: '55 PV',
    lore: 'Mammifere fouisseur que l on croise surtout sous les frondaisons claires des bouleaux, ou il retourne l humus a la recherche de racines.'
  },
  {
    id: 'entity_tree',
    tab: 'nature',
    name: 'Arbre',
    sprite: 'entity_tree',
    stats: '60 PV',
    lore: 'Essence feuillue tres repandue sur l archipel. Son bois dense et polyvalent forme l ossature de la plupart des campements.'
  },
  {
    id: 'entity_birch_tree',
    tab: 'nature',
    name: 'Bouleau',
    sprite: 'entity_birch_tree',
    stats: '75 PV',
    lore: 'Reconnaissable a son ecorce pale striee de marques sombres. Son bois souple mais tenace resiste bien aux chocs repetes.'
  },
  {
    id: 'entity_big_birch_tree',
    tab: 'nature',
    name: 'Grand Bouleau',
    sprite: 'entity_big_birch_tree',
    stats: '320 PV',
    lore: 'Specimene centenaire dominant le coeur des forets de bouleaux. Son tronc massif temoigne de decennies sans tempete majeure.'
  },
  {
    id: 'entity_big_tree',
    tab: 'nature',
    name: 'Grand Arbre',
    sprite: 'entity_big_tree',
    stats: '155 PV',
    lore: 'Geant forestier a l ecorce noueuse et profonde, trop epaisse pour ceder sans une lame affutee.'
  },
  {
    id: 'entity_apple_big_tree',
    tab: 'nature',
    name: 'Grand Arbre a Pommes',
    sprite: 'entity_apple_big_tree',
    stats: '155 PV',
    lore: 'Variete fruitiere rare au feuillage constelle de touches carmin. Ses fruits juteux apaisent autant la faim que la soif en pleine marche.'
  },
  {
    id: 'entity_rock',
    tab: 'nature',
    name: 'Rocher',
    sprite: 'entity_rock',
    stats: '75 PV',
    lore: 'Affleurement de granit gris parseme de veines plus dures. En se fracturant, il libere parfois des eclats de silex au tranchant naturel.'
  },
  {
    id: 'entity_sand_pile',
    tab: 'nature',
    name: 'Tas de Sable',
    sprite: 'entity_sand_pile',
    stats: '40 PV',
    lore: 'Accumulation de sable fin poussee par le ressac et les vents marins le long des rivages.'
  },
  {
    id: 'entity_coal_rock',
    tab: 'nature',
    name: 'Filon de Charbon',
    sprite: 'entity_coal_rock',
    stats: '90 PV',
    lore: 'Roche sombre striee de strates noires et brillantes. Ce combustible mineral degage une chaleur bien plus durable que le bois sec.'
  },
  {
    id: 'entity_bush',
    tab: 'nature',
    name: 'Buisson a Baies',
    sprite: 'entity_bush',
    stats: '25 PV',
    lore: 'Arbuste bas charge de petites baies rouge vif. Leur gout acidule offre un reconfort immediat lors des premieres heures sur l ile.'
  }
];

export const CODEX_BONUS_INFO = {
  entity_zombie: 'Observations nocturnes : les sujets semblent attires par la chaleur et le mouvement. Face a une enceinte fermee, ils s acharneront sur les ouvertures les plus fragiles jusqu aux premieres lueurs de l aube, qui les reduisent en cendres.',
  entity_skeleton: 'Comportement inhabituel note en zone habitee : plutot que d assieger seul une porte close, cet individu cherche a alerter les zombies voisins pour coordonner un assaut. Les couverts naturels brisent efficacement sa ligne de tir.',
  entity_sheep: 'Les couples observes ne s eloignent jamais durablement l un de l autre. Les anciens survivants notaient que l approche frontale les fait fuir tres loin, a moins de les surprendre par un choc bref.',
  entity_cow: 'Le troupeau reagit comme un seul organisme face au danger. Sa peau epaisse, une fois tannee en cuir, constitue la base des premieres protections corporelles et des gourdes souples.',
  entity_pig: 'Tres attache aux clairieres de bouleaux, cet animal vif reste discret sous les feuilles dorees. Sa chair riche fait partie des rations les plus appreciees autour du feu.',
  entity_tree: 'Les cernes serres de ces arbres indiquent un climat venteux mais clement. C est la ressource la plus fiable pour dresser un abri avant le premier crepuscule.',
  entity_birch_tree: 'Les artisans de passage appreciaient particulierement ce bois clair pour renforcer les manches de leurs outils de pierre, leur offrant une longevite remarquable.',
  entity_big_birch_tree: 'On n en recense guere qu un seul par foret de bouleaux. Sa chute resonne loin sous la canopee et fournit a elle seule assez de bois clair pour equiper tout un camp.',
  entity_big_tree: 'Son aubier profond rend l abattage long et bruyant, mais la quantite de bois d oeuvre recuperee compense largement l effort fourni.',
  entity_apple_big_tree: 'Tres recherche lors des longues explorations loin des points d eau douce : ses pommes mures permettent de tenir la cadence sans faire halte.',
  entity_rock: 'Les zones rocailleuses concentrent la majorite de ces blocs. Les eclats de silex qui s en detachent permettent de tailler des lames vives et legeres.',
  entity_sand_pile: 'Soumis a la chaleur intense d un fourneau, ce sable siliceux se vitrifie en plaques translucides ideales pour percer des fenetres dans les murs.',
  entity_coal_rock: 'Souvent niche au coeur des reliefs pierreux, un seul filon suffit a alimenter foyers et fourneaux pendant plusieurs nuits consecutives.',
  entity_bush: 'Repousse en abondance en lisiere de plaine. Une lame fine tranche ses rameaux sans ecraser les fruits.',
  wood: 'Materiau fondamental de toute installation : charpentes, palissades, manches d outils et braises de fortune.',
  birch_wood: 'Bois clair au grain fin, renomme pour sa resistance mecanique lorsqu il est associe a la pierre taillee.',
  sand: 'Grain fin et sec des plages littorales. La matiere premiere indispensable a la fabrication du verre.',
  glass: 'Translucide et rigide, il laisse passer le regard tout en maintenant la nuit et ses menaces a l exterieur.',
  smelter: 'Concu pour atteindre des temperatures superieures a celles d un simple foyer domestique, il est dedie a la transformation des mineraux et materiaux bruts.',
  wood_glass_wall: 'Permet de guetter les abords de la maison sans briser la securite de l enceinte. La nuit, la lueur interieure filtre doucement a travers la vitre.',
  stone_glass_wall: 'Allie la robustesse d un mur de pierre a l avantage tactique d une meurtriere vitree pour surveiller les alentours.',
  treasure_map: 'Traces d anciens explorateurs disparus. Chaque parchemin porte les contours d une zone precise et une croix peinte a l encre rouge.'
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
  { id: 'leather_canteen', name: 'Nomade Hydrate', desc: 'Creer une Gourde en Cuir au Combineur.', icon: 'big_canteen_2', branch: 'hunt', x: 690, y: 585, parent: 'hunt_cow', challenge: true }
];
