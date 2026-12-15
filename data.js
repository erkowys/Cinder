export const GAME_VERSION = '0.12.7';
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
  treasure_map: { id: 'treasure_map', name: 'Carte au Tresor', type: 'map', sortGroup: 2, maxStack: 1, color: '#d8be8b', info: 'Appuyez sur U (ou Clic Droit) pour agrandir la carte tout en marchant !' },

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
  combiner: { id: 'combiner', name: 'Combineur', type: 'placeable', layer: 'object', placeType: 'combiner', sortGroup: 3, maxStack: 4, color: '#6b5b95', info: 'Fusionne un outil/objet avec des materiaux (E a cote).' },
  furnace: { id: 'furnace', name: 'Four', type: 'placeable', layer: 'object', placeType: 'furnace', sortGroup: 3, maxStack: 4, color: '#5c646b', info: 'Cuit vos viandes en temps reel (E a cote).' },
  smelter: { id: 'smelter', name: 'Fourneau', type: 'placeable', layer: 'object', placeType: 'smelter', sortGroup: 3, maxStack: 4, color: '#7a4b32', info: 'Fourneau de fusion (hors nourriture) : fond le Sable en Verre et autres materiaux (E a cote).' },
  water_purifier: { id: 'water_purifier', name: 'Purificateur d Eau', type: 'placeable', layer: 'object', placeType: 'water_purifier', sortGroup: 3, maxStack: 4, color: '#3c7a99', info: 'Transforme rapidement vos gourdes d eau salee en eau douce (E a cote).' },
  chest: { id: 'chest', name: 'Coffre', type: 'placeable', layer: 'object', placeType: 'chest', sortGroup: 3, maxStack: 8, color: '#8f5a2b', info: 'Stocke jusqu a 18 piles d objets (ouvrir avec E).' },
  bestiary: { id: 'bestiary', name: 'Bestiaire', type: 'placeable', layer: 'object', placeType: 'bestiary', sortGroup: 3, maxStack: 4, color: '#8c3b2b', info: 'Codex de survie (ouvrir avec E) : creatures, objets, succes et notifications.' },
  bed: { id: 'bed', name: 'Lit', type: 'placeable', layer: 'object', placeType: 'bed', sortGroup: 3, maxStack: 4, color: '#b83b32', info: 'Clic Droit (mains libres ou outil) pour definir le spawn.' },
  campfire: { id: 'campfire', name: 'Feu Camp', type: 'placeable', layer: 'object', placeType: 'campfire', sortGroup: 3, maxStack: 16, color: '#e67e22', info: 'Eclaire une large zone la nuit.' },
  bone_torch: { id: 'bone_torch', name: 'Torche Os', type: 'placeable', layer: 'object', placeType: 'bone_torch', sortGroup: 3, maxStack: 16, color: '#e8d7b7', info: 'Grande torche en bois ornee d os tranchants, plantable au sol.' },

  // Constructions - Bois & Pierre
  wood_wall: { id: 'wood_wall', name: 'Mur Bois', type: 'placeable', layer: 'object', placeType: 'wood_wall', sortGroup: 3, maxStack: 64, hp: 110, color: '#6e4720', info: 'Resistance : 110 PV. Demonter avec X.' },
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
  { output: 'chest', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, stone: 2 }, desc: 'Coffre (E a cote) : 18 emplacements de stockage' },
  { output: 'bestiary', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, leather: 2, bone: 1 }, desc: 'Bestiaire (E a cote) : recense toutes vos decouvertes et vos 20 succes' },
  { output: 'furnace', amount: 1, station: 'workbench', category: 'build', cost: { stone: 16, wood: 6, flint: 2 }, desc: 'Four (E a cote) : cuit vos viandes en temps reel' },
  { output: 'smelter', amount: 1, station: 'workbench', category: 'build', cost: { stone: 14, wood: 4, coal: 4, sand: 4 }, desc: 'Fourneau (E a cote) : fond le Sable en Verre et autres materiaux (hors bouffe)' },
  { output: 'water_purifier', amount: 1, station: 'workbench', category: 'build', cost: { stone: 8, wood: 4, coal: 2 }, desc: 'Purificateur d Eau (E a cote) : dessale vos gourdes en 2.5s' },
  { output: 'combiner', amount: 1, station: 'workbench', category: 'build', cost: { wood: 4, stone: 4 }, desc: 'Station de fusion (E a cote) pour ameliorer vos outils et objets' },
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
  // Creatures & Animaux
  {
    id: 'entity_zombie',
    tab: 'creatures',
    name: 'Zombie',
    sprite: 'entity_zombie',
    stats: '70 PV | Degats : 12 | Actif la nuit',
    lore: 'Emergent de la terre a la tombee de la nuit. S ils ne peuvent pas vous atteindre, ils assiegent vos portes et vos murs.'
  },
  {
    id: 'entity_skeleton',
    tab: 'creatures',
    name: 'Squelette',
    sprite: 'entity_skeleton',
    stats: '55 PV | Arc : 10 | Loot : 1 Os + 5% Arc / Fleches',
    lore: 'Archer agile qui recule et strafe. Si vous vous enfermez, il part alerter le zombie le plus proche pour briser votre entree.'
  },
  {
    id: 'entity_sheep',
    tab: 'creatures',
    name: 'Mouton',
    sprite: 'entity_sheep',
    stats: '42 PV | Couple (1 male, 1 femelle) | Loot : Mouton Cru + 50% Laine',
    lore: 'Vit toujours en couple soude. Fuit hors de votre champ de vision s il est attaque. Indispensable pour la Laine du Lit.'
  },
  {
    id: 'entity_cow',
    tab: 'creatures',
    name: 'Vache',
    sprite: 'entity_cow',
    stats: '75 PV | Troupeau | Loot : Boeuf Cru + 50% Cuir + 30% Os',
    lore: 'Se deplace en troupeau soude. Le Gourdin permet d en etourdir une pour la chasser avant que tout le troupeau ne s enfuie.'
  },
  {
    id: 'entity_pig',
    tab: 'creatures',
    name: 'Cochon',
    sprite: 'entity_pig',
    stats: '55 PV | Foret de Bouleaux | Loot : Cotelette Crue (100%)',
    lore: 'Vit surtout dans la Foret de Bouleaux. Fournit uniquement des cotelettes de porc a cuire au Four.'
  },

  // Ressources naturelles du monde
  {
    id: 'entity_tree',
    tab: 'nature',
    name: 'Arbre',
    sprite: 'entity_tree',
    stats: '60 PV | Recolte : +3 Bois',
    lore: 'Abattable a mains nues ou bien plus vite avec une Hache.'
  },
  {
    id: 'entity_birch_tree',
    tab: 'nature',
    name: 'Bouleau',
    sprite: 'entity_birch_tree',
    stats: '75 PV | Recolte : +2 Bois de Bouleau',
    lore: 'Arbre a ecorce blanche striee typique de la Foret de Bouleaux.'
  },
  {
    id: 'entity_big_birch_tree',
    tab: 'nature',
    name: 'Grand Bouleau',
    sprite: 'entity_big_birch_tree',
    stats: '320 PV | Hache requise | Recolte : +10 Bois de Bouleau',
    lore: 'Geant blanc ultra rare (1 seul par Birch Biome). Tres long a abattre mais fournit 10 Bois de Bouleau.'
  },
  {
    id: 'entity_big_tree',
    tab: 'nature',
    name: 'Grand Arbre',
    sprite: 'entity_big_tree',
    stats: '155 PV | Recolte : +5 Bois | Hache requise',
    lore: 'Arbre massif et ancien. Exige au moins une Hache en Bois pour etre abattu.'
  },
  {
    id: 'entity_apple_big_tree',
    tab: 'nature',
    name: 'Grand Arbre a Pommes',
    sprite: 'entity_apple_big_tree',
    stats: '155 PV | +5 Bois | 80% 1 Pomme / 20% 3 Pommes | Hache requise',
    lore: 'Variante rare du Grand Arbre reconnue a ses pommes rouges dans le feuillage.'
  },
  {
    id: 'entity_rock',
    tab: 'nature',
    name: 'Rocher',
    sprite: 'entity_rock',
    stats: '75 PV | Recolte : +3 Pierre + 30% Silex | Pioche requise',
    lore: 'Source principale de Pierre et de Silex tranchant.'
  },
  {
    id: 'entity_sand_pile',
    tab: 'nature',
    name: 'Tas de Sable',
    sprite: 'entity_sand_pile',
    stats: '40 PV | Pelle requise | Recolte : +2 Sable',
    lore: 'Monticule de sable fin sur les plages. Se recolte uniquement avec une Pelle.'
  },
  {
    id: 'entity_coal_rock',
    tab: 'nature',
    name: 'Filon de Charbon',
    sprite: 'entity_coal_rock',
    stats: '90 PV | Recolte : +2 Charbon + 1 Pierre | Pioche requise',
    lore: 'Rocher rare a veines noires. Le charbon cuit deux fois plus de viande que le bois dans un Four.'
  },
  {
    id: 'entity_bush',
    tab: 'nature',
    name: 'Buisson a Baies',
    sprite: 'entity_bush',
    stats: '25 PV | Recolte : +2 Baies',
    lore: 'Nourriture rapide en debut de survie. La Dague en Silex le recolte en un seul coup.'
  }
];

export const CODEX_BONUS_INFO = {
  // Creatures & Animaux
  entity_zombie: 'Les zombies detectent le joueur a vue et contournent les obstacles. S ils sont bloques par une maison fermee, ils frappent en priorite la porte avant les murs. A l aube, la lumiere du soleil les brule rapidement.',
  entity_skeleton: 'Un squelette ne cherche pas a casser vos portes lui-meme : si vous etes enferme, il part toucher le zombie le plus proche pour le ramener en raid. Gardez un bouclier naturel (mur ou arbre) ou utilisez l Arc pour le contrer.',
  entity_sheep: 'Les moutons vivent toujours en couple (1 male a petites cornes, 1 femelle) et restent soudes. Si vous en frappez un, le couple fuit jusqu a vous perdre de vue. Un coup de Gourdin permet de l immobiliser net.',
  entity_cow: 'Les vaches se deplacent en troupeau de 5 et offrent le meilleur cuir ainsi que la viande la plus nourrissante une fois cuite. Evitez de chasser sans Gourdin ou Arc, car tout le troupeau fuit a votre vitesse.',

  // Ressources naturelles
  entity_tree: 'L arbre standard est la premiere source de bois des le debut de partie. Il se coupe a mains nues mais tombe beaucoup plus vite avec une Hache en Bois, Silex ou Pierre.',
  entity_big_tree: 'Bien plus massif et resistant qu un arbre classique, le Grand Arbre donne 5 Bois d un coup. Il est impossible de l entamer sans posseder au minimum une Hache en Bois.',
  entity_apple_big_tree: 'Aussi rare qu un filon de charbon, ce Grand Arbre fruitier offre 5 Bois et des Pommes fraiches (80% de chance d en obtenir 1, 20% d en obtenir 3). Reperez ses points rouges en explorant les forets.',
  entity_rock: 'Les rochers exigent une Pioche pour etre mines. En plus de fournir 3 Pierres, chaque rocher brise a 30% de chance de liberer un Silex, essentiel pour les outils rapides et l Arc.',
  entity_coal_rock: 'Deux fois plus rare que les rochers classiques, le Filon de Charbon se reconnait a ses veines noires brillantes. C est le meilleur combustible du jeu pour alimenter vos Fours sur la duree.',
  entity_bush: 'Les buissons a baies poussent un peu partout et depannent bien la faim et legerement la soif. Une Dague en Silex permet de les recolter en un seul coup instantane.',

  // Ressources
  wood: 'Le bois est le pilier de toute survie : il sert aux premiers outils, aux constructions, aux fortifications au Marteau (3 Bois) et comme combustible de base dans le Four (1 cuisson).',
  sand: 'Recolte sur les Tas de Sable des plages avec une Pelle (ou en creusant dans le sable). Fond au Fourneau pour creer du Verre.',
  glass: 'Cree en fondant du Sable dans un Fourneau. Sert a construire des Murs Vitres en Bois ou en Pierre pour observer l exterieur depuis votre abri.',
  smelter: 'Fourneau industriel reserve aux materiaux (Sable -> Verre, et futurs minerais). Ne cuit pas la nourriture.',
  wood_glass_wall: 'Mur en bois perce d une vitre. Approchez-vous a l interieur pour regarder dehors sans ouvrir votre porte.',
  stone_glass_wall: 'Mur en pierre perce d une vitre blindee (280 PV). Ideal pour surveiller les zombies la nuit depuis votre base.',
  entity_sand_pile: 'Les Tas de Sable apparaissent uniquement sur les plages (Beach). Seule une Pelle permet de les recolter.',
  birch_wood: 'Recolte sur les Bouleaux dans la Foret de Bouleaux. Au Combineur, 4 Bois de Bouleau doublent la durabilite de n importe quel outil en pierre (300 utilisations).',
  entity_birch_tree: 'Reconnaissable a son tronc blanc strie et son feuillage vert clair, le Bouleau pousse en forets ou vivent de nombreux cochons.',
  entity_big_birch_tree: 'Arbre colossal unique par Birch Biome (320 PV, Hache obligatoire). Il offre 10 Bois de Bouleau d un seul coup.',
  entity_pig: 'Le Cochon vit surtout dans la Foret de Bouleaux. Il donne uniquement des Cotelettes de Porc crues (+52 Faim, +24 Vie une fois cuites au Four).',
  pork_raw: 'Cotelette de porc crue (+20 Faim). A cuire au Four pour un excellent apport.',
  pork_cooked: 'Cotelette de porc grillee au Four (+52 Faim, +24 Vie) : excellent compromis entre le mouton et le steak.',
  wood_shovel: 'Pelle de base (50 durabilite, 6 coups par trou). Clic Gauche creuse, Clic Droit rebouche.',
  stone_shovel: 'Pelle solide (150 durabilite, 4 coups par trou). Renforcable au Bois de Bouleau au Combineur.',
  flint_shovel: 'La pelle la plus rapide (2 coups par trou, 180 durabilite). Ideale pour les tresors et pieges.',
  stone_axe_birch: 'Hache en pierre a manche de bouleau : durabilite doublee a 300.',
  stone_pick_birch: 'Pioche en pierre a manche de bouleau : durabilite doublee a 300.',
  stone_sword_birch: 'Epee en pierre a manche de bouleau : durabilite doublee a 300.',
  stone_shovel_birch: 'Pelle en pierre a manche de bouleau : durabilite doublee a 300.',
  leather_helmet: 'Casque en cuir (-10% degats recus, 100 durabilite). S equipe dans les slots d armure de l inventaire.',
  leather_chestplate: 'Plastron en cuir (-20% degats recus, 150 durabilite). La piece la plus protectrice.',
  leather_leggings: 'Jambieres en cuir (-15% degats recus, 125 durabilite). Complete le set de cuir a -45% degats.',
  treasure_map: 'Trouvee dans les Cabanes Abandonnees. Ouvrez-la (Clic Droit / C) pour voir la croix rouge et creusez sur place avec une pelle !',
  stone: 'La pierre est un materiau indispensable pour passer aux outils puissants, construire un Four et batir une forteresse resistante aux sieges nocturnes.',
  coal: 'Le charbon brule deux fois plus longtemps que le bois dans un Four : 1 Charbon permet de cuire 2 viandes completes. Il entre aussi dans la fabrication du Marteau.',
  flint: 'Le silex est une pierre tranchante qui permet de forger la gamme d outils rapides (Dague, Hache et Pioche en Silex) ainsi que l Arc et le Marteau.',
  bone: 'L os ne se trouve que sur les squelettes vaincus la nuit. Combine a une Torche dans le Combineur, il cree la Torche en Os plantable au sol ; a l Etabli, il sert au Gourdin.',
  wool: 'La laine tombe a 50% sur les moutons. Elle est indispensable pour fabriquer un Lit et securiser votre point de reapparition dans votre base.',
  leather: 'Le cuir s obtient a 50% sur les vaches. Tres precieux, il permet de fabriquer le Gourdin, le Bestiaire, le Marteau et surtout la Gourde en Cuir au Combineur.',
  arrow: 'Les fleches se fabriquent par lots de 4 a l Etabli et se consomment automatiquement quand vous tirez a l Arc. Elles peuvent aussi tomber a 5% sur les squelettes.',

  // Nourriture
  berry: 'Les baies sont une nourriture legere ideale au Jour 1 : elles rendent un peu de faim, de soif et de vie, mais restent bien moins efficaces que la viande cuite.',
  apple: 'La Pomme est plus nourrissante et plus rafraichissante que les baies (+26 Faim, +10 Soif, +10 Vie). Un excellent encas d exploration recolte sur les Grands Arbres a Pommes.',
  mutton_raw: 'La viande de mouton crue depanne en urgence, mais la cuire dans un Four multiplie par plus de deux son apport en faim et quintuple le soin.',
  mutton_cooked: 'La viande de mouton cuite est une nourriture tres efficace qui restaure 45 points de faim et 20 points de vie en une seule bouchee.',
  beef_raw: 'Le boeuf cru se recolte a 100% sur les vaches. Passez-le toujours au Four des que possible pour obtenir le meilleur aliment du jeu.',
  beef_cooked: 'Le Steak Cuit est la nourriture la plus puissante de Cinder : 60 points de faim et 28 points de vie recuperes instantanement, parfait avant un combat nocturne.',

  // Outils & Armes
  wood_axe: 'Premier outil de bucheron, la Hache en Bois debloque l abattage des Grands Arbres. Une fois remplacee, vous pouvez la recycler comme combustible dans un Four.',
  wood_pick: 'La Pioche en Bois est votre cle vers l age de pierre : sans elle, impossible de briser les rochers ou le charbon. Recyclable dans le Four plus tard.',
  wood_sword: 'Une arme simple pour repousser les premiers zombies. Remplacez-la vite par une Dague en Silex ou une Epee en Pierre, puis recyclez-la au Four.',
  flint_axe: 'La Hache en Silex conserve la puissance du bois mais frappe presque deux fois plus vite, offrant une excellente sensation de recolte fluide.',
  flint_pick: 'La Pioche en Silex mine a une cadence tres elevee, ideale pour enchainer rapidement plusieurs rochers et filons de charbon.',
  flint_dagger: 'Arme fulgurante au corps a corps qui interrompt les ennemis par sa cadence, et recolte les buissons a baies en un seul coup.',
  stone_axe: 'L outil de bucheronnage le plus puissant : elle abat les arbres classiques en deux coups et vient vite a bout des Grands Arbres.',
  stone_pick: 'La Pioche en Pierre offre la plus forte puissance de minage pour casser les rochers et filons de charbon en un minimum de coups.',
  stone_sword: 'Lame lourde et redoutable au corps a corps : deux coups suffisent pour eliminer la plupart des menaces nocturnes.',
  club: 'Le Gourdin inflige peu de degats mais etourdit (KO) sa cible pendant plusieurs secondes. C est l outil ultime pour chasser les vaches et moutons sans qu ils ne s enfuient.',
  bow: 'L Arc permet d abattre les squelettes et zombies a distance en toute securite, ou de chasser les animaux sans entrer dans leur zone de fuite.',
  hammer: 'Outil d ingenieur avance : cliquez sur un Mur ou une Porte en Pierre pour le fortifier avec 3 Bois (+110 / +95 PV), ou sur n importe quelle structure abimee pour la reparer.',

  // Survie & Gourdes
  torch: 'Tenue en main, la Torche agrandit fortement votre halo de lumiere la nuit. Frapper un monstre avec l enflamme et lui inflige des degats de brulure continus.',
  canteen_empty: 'Approchez-vous d un lac et appuyez sur E ou Clic Droit pour puiser de l eau salee. Passez-la ensuite dans un Purificateur d Eau pour obtenir de l eau douce.',
  canteen_salt: 'L eau puisee directement dans les lacs est salee : elle hydrate (+45 Soif) mais donne faim (-12 Faim). Purifiez-la en 2,5 secondes dans un Purificateur d Eau.',
  big_canteen_salt_1: 'Contient 1 dose d eau salee. Utilisable en urgence mais retire 12 points de faim : preferez la passer au Purificateur d Eau.',
  big_canteen_salt_2: 'Contient 2 doses d eau salee. Un seul passage de 2,5 secondes au Purificateur d Eau transforme les 2 doses en eau douce pure.',
  purifying_canteen: 'Gourde ultime du Combineur : remplissez-la au lac et laissez son filtre integre purifier 1 dose d eau salee toutes les 30 secondes (suivez la barre bleue en haut du slot).',
  water_purifier: 'Station indispensable pour boire sans perdre de faim : mettez du Bois ou du Charbon en combustible et vos gourdes salees ressortent en eau douce en 2,5 secondes.',
  canteen_full: 'Permet de boire loin des points d eau pour restaurer 55 points de soif d un coup avant de redevenir vide.',
  big_canteen_0: 'Fabriquee au Combineur avec du cuir, la Gourde en Cuir peut contenir deux doses completes d eau. Remplissez-la au bord de l eau.',
  big_canteen_1: 'Votre Gourde en Cuir contient encore une dose complete d eau. Vous pouvez la boire ou la reremplir a 2/2 pres d un lac.',
  big_canteen_2: 'Gourde en Cuir pleine a ras bord : deux grandes gorgees de 55 points de soif chacune pour explorer le monde infini sans craindre la deshydratation.',

  // Stations & Constructions
  workbench: 'L Etabli est le coeur de votre progression. Il suffit d ouvrir votre inventaire (Tab ou I) a proximite pour acceder automatiquement a toutes ses recettes.',
  combiner: 'Le Combineur fusionne un objet ou outil existant avec des materiaux (comme Torche + Os ou Gourde + Cuir) pour creer des versions ameliorees.',
  furnace: 'Le Four cuit vos viandes en temps reel (5 secondes par viande), meme lorsque vous fermez son interface et partez explorer. Compatible Bois, Charbon et vieux outils en bois.',
  chest: 'Le Coffre offre 18 emplacements de stockage persistants pour organiser vos ressources a l abri dans votre base. Shift+Clic permet un transfert instantane.',
  bestiary: 'Le Bestiaire recense chaque creature, ressource et objet rencontre dans votre survie, et donne acces a l arbre des succes ainsi qu aux reglages de notifications.',
  bed: 'Faites Clic Droit sur un Lit pose (mains libres ou avec un outil) pour y fixer votre point de reapparition. Une boussole rouge vous y ramene meme de loin.',
  campfire: 'Le Feu de Camp eclaire une tres large zone toute la nuit et projette une lumiere chaude rassurante autour de votre campement.',
  bone_torch: 'Grande torche en bois ornee d os tranchants permettant de la planter solidement dans la terre. Eclaire en continu autour de votre base et se recupere avec X.',
  wood_wall: 'Mur defensif simple (110 PV) pour monter un premier abri rapide avant la premiere nuit. Utilisez R pour orienter vos placements.',
  wood_door: 'Porte en bois (95 PV) ouvrable avec E. Pensez a la refermer la nuit pour bloquer la vue et l entree des monstres.',
  wood_floor: 'Plancher en bois (100 PV) qui protege et habille le sol de votre maison. Remplacable directement par un Sol en Pierre.',
  wood_roof: 'Toiture en bois (100 PV) qui s efface en fondu lorsque vous entrez chez vous et bloque la pluie de regards exterieurs.',
  stone_wall: 'Fortification robuste (330 PV) qui resiste longtemps aux sieges. Peut etre fortifiee au Marteau avec 3 Bois pour atteindre 440 PV.',
  stone_door: 'Porte blindee en pierre (285 PV). Fortifiable au Marteau avec 3 Bois pour atteindre 380 PV tout en restant visible de l exterieur.',
  stone_floor: 'Dallage en pierre tres solide (300 PV), deja concu pour resister aux futures menaces souterraines et reparable au Marteau.',
  stone_roof: 'Toiture lourde en pierre (300 PV), prete contre les futures menaces aeriennes et entierement reparable au Marteau.'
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
