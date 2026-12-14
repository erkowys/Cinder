export const GAME_VERSION = '0.10';
export const TILE_SIZE = 48;
export const CHUNK_SIZE = 16;

export const PLAYER_STRUCTURES = new Set([
  'workbench', 'combiner', 'furnace', 'chest', 'bestiary', 'bed', 'campfire', 'bone_torch',
  'wood_wall', 'wood_door',
  'stone_wall', 'stone_door'
]);

export const ITEMS = {
  // Ressources
  wood: { id: 'wood', name: 'Bois', type: 'resource', sortGroup: 4, maxStack: 64, color: '#8b5a2b', info: 'Materiau de base et combustible (1 cuisson au Four).' },
  stone: { id: 'stone', name: 'Pierre', type: 'resource', sortGroup: 4, maxStack: 64, color: '#7f8c8d', info: 'Permet de forger des outils, le Four et des fortifications.' },
  coal: { id: 'coal', name: 'Charbon', type: 'resource', sortGroup: 4, maxStack: 64, color: '#2b2d30', info: 'Combustible puissant : 1 Charbon cuit 2 viandes au Four.' },
  flint: { id: 'flint', name: 'Silex', type: 'resource', sortGroup: 4, maxStack: 64, color: '#485460', info: 'Pierre tranchante (30% sur les rochers).' },
  bone: { id: 'bone', name: 'Os', type: 'resource', sortGroup: 4, maxStack: 64, color: '#e8e0d0', info: 'Recolte sur les squelettes. Sert pour le Gourdin et le Combineur.' },
  wool: { id: 'wool', name: 'Laine', type: 'resource', sortGroup: 4, maxStack: 64, color: '#efeae1', info: 'Recoltee sur les moutons (50%). Requise pour fabriquer un Lit.' },
  leather: { id: 'leather', name: 'Cuir', type: 'resource', sortGroup: 4, maxStack: 64, color: '#8c4f28', info: 'Recolte sur les vaches (50%). Sert pour le Gourdin et la Gourde en Cuir.' },
  arrow: { id: 'arrow', name: 'Fleches', type: 'ammo', sortGroup: 1, maxStack: 64, color: '#c49a6c', info: 'Munitions utilisees par l Arc.' },

  // Nourriture
  berry: { id: 'berry', name: 'Baies', type: 'food', sortGroup: 2, maxStack: 32, color: '#c0392b', hunger: 20, thirst: 6, heal: 6, info: 'Recoltees sur les buissons sauvages.' },
  mutton_raw: { id: 'mutton_raw', name: 'Mouton Cru', type: 'food', sortGroup: 2, maxStack: 32, color: '#d66b6b', hunger: 18, heal: 4, info: 'A cuire dans un Four pour un bien meilleur apport.' },
  mutton_cooked: { id: 'mutton_cooked', name: 'Mouton Cuit', type: 'food', sortGroup: 2, maxStack: 32, color: '#9e4724', hunger: 45, heal: 20, info: 'Viande de mouton grillee au Four.' },
  beef_raw: { id: 'beef_raw', name: 'Boeuf Cru', type: 'food', sortGroup: 2, maxStack: 32, color: '#b83c3c', hunger: 22, heal: 5, info: 'A cuire dans un Four pour un gros gain de faim et vie.' },
  beef_cooked: { id: 'beef_cooked', name: 'Steak Cuit', type: 'food', sortGroup: 2, maxStack: 32, color: '#7a3118', hunger: 60, heal: 28, info: 'Viande de vache cuite au Four. Tres nourrissant.' },

  // Outils & Armes - Tier Bois (recyclables au Four)
  wood_axe: { id: 'wood_axe', name: 'Hache Bois', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 1, power: 24, cooldown: 0.30, maxStack: 1, slashColor: 'rgba(215, 165, 105, 0.75)', color: '#a67c52', info: 'Coupe les arbres (requise pour Grands Arbres). Recyclable au Four.' },
  wood_pick: { id: 'wood_pick', name: 'Pioche Bois', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 1, power: 24, cooldown: 0.32, maxStack: 1, slashColor: 'rgba(215, 165, 105, 0.7)', color: '#9c7853', info: 'Indispensable pour miner la pierre et le charbon. Recyclable au Four.' },
  wood_sword: { id: 'wood_sword', name: 'Epee Bois', type: 'tool', toolType: 'sword', sortGroup: 1, tier: 1, power: 22, cooldown: 0.28, maxStack: 1, slashColor: 'rgba(235, 195, 130, 0.8)', color: '#b5844e', info: 'Arme legere de debut de survie. Recyclable au Four.' },

  // Outils & Armes - Tier Silex
  flint_axe: { id: 'flint_axe', name: 'Hache Silex', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 2, power: 24, cooldown: 0.16, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.85)', color: '#576574', info: 'Meme puissance que le bois, mais coupe tres rapidement.' },
  flint_pick: { id: 'flint_pick', name: 'Pioche Silex', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 2, power: 24, cooldown: 0.17, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.85)', color: '#576574', info: 'Meme puissance que le bois, mais mine tres rapidement.' },
  flint_dagger: { id: 'flint_dagger', name: 'Dague Silex', type: 'tool', toolType: 'dagger', sortGroup: 1, tier: 2, power: 16, bushPower: 25, cooldown: 0.13, maxStack: 1, slashColor: 'rgba(255, 210, 120, 0.9)', color: '#576574', info: 'Attaque ultra rapide + coupe les buissons a baies en un coup.' },

  // Outils & Armes - Tier Pierre
  stone_axe: { id: 'stone_axe', name: 'Hache Pierre', type: 'tool', toolType: 'axe', sortGroup: 1, tier: 2, power: 42, cooldown: 0.28, maxStack: 1, slashColor: 'rgba(205, 218, 230, 0.82)', color: '#95a5a6', info: 'Abat les arbres et Grands Arbres tres rapidement.' },
  stone_pick: { id: 'stone_pick', name: 'Pioche Pierre', type: 'tool', toolType: 'pick', sortGroup: 1, tier: 2, power: 42, cooldown: 0.30, maxStack: 1, slashColor: 'rgba(205, 218, 230, 0.82)', color: '#95a5a6', info: 'Mine la pierre et le charbon a grande vitesse.' },
  stone_sword: { id: 'stone_sword', name: 'Epee Pierre', type: 'tool', toolType: 'sword', sortGroup: 1, tier: 2, power: 40, cooldown: 0.28, maxStack: 1, slashColor: 'rgba(240, 245, 255, 0.9)', color: '#bdc3c7', info: 'Lame lourde tres efficace la nuit.' },

  // Armes speciales
  club: { id: 'club', name: 'Gourdin', type: 'tool', toolType: 'club', sortGroup: 1, tier: 2, power: 10, stunDuration: 3.6, cooldown: 0.38, maxStack: 1, slashColor: 'rgba(255, 226, 130, 0.85)', color: '#7d502b', info: 'Faibles degats, mais met KO (etourdit) ennemis et animaux.' },
  bow: { id: 'bow', name: 'Arc', type: 'tool', toolType: 'bow', sortGroup: 1, tier: 2, power: 34, cooldown: 0.44, maxStack: 1, color: '#8f5d30', info: 'Tire des fleches a distance (Clic Gauche). Consomme des Fleches.' },
  hammer: { id: 'hammer', name: 'Marteau', type: 'tool', toolType: 'hammer', sortGroup: 1, tier: 3, power: 18, cooldown: 0.36, maxStack: 1, slashColor: 'rgba(215, 200, 175, 0.8)', color: '#5c6670', info: 'Fortifie Murs/Portes en Pierre (3 Bois) et repare toutes constructions endommagees (murs, portes, sols, toits).' },

  // Survie, Lumiere & Gourdes
  torch: { id: 'torch', name: 'Torche', type: 'light', sortGroup: 2, maxStack: 16, color: '#f59833', info: 'Eclaire loin la nuit et enflamme les ennemis si vous les frappez.' },
  canteen_empty: { id: 'canteen_empty', name: 'Gourde Vide', type: 'canteen_empty', sortGroup: 2, maxStack: 1, color: '#9e6b40', info: 'Remplir pres de l eau (E ou Clic Droit).' },
  canteen_full: { id: 'canteen_full', name: 'Gourde Pleine', type: 'drink', sortGroup: 2, thirst: 55, nextItem: 'canteen_empty', maxStack: 1, color: '#3498db', info: 'Clic Droit ou C pour boire n importe ou.' },
  big_canteen_0: { id: 'big_canteen_0', name: 'Gourde Cuir 0/2', type: 'canteen_empty', fillItem: 'big_canteen_2', sortGroup: 2, maxStack: 1, color: '#784421', info: 'Gourde en Cuir (2 doses). Remplir pres de l eau.' },
  big_canteen_1: { id: 'big_canteen_1', name: 'Gourde Cuir 1/2', type: 'drink', thirst: 55, nextItem: 'big_canteen_0', fillItem: 'big_canteen_2', sortGroup: 2, maxStack: 1, color: '#2980b9', info: 'Gourde en Cuir : reste 1 dose (remplissable pres de l eau).' },
  big_canteen_2: { id: 'big_canteen_2', name: 'Gourde Cuir 2/2', type: 'drink', thirst: 55, nextItem: 'big_canteen_1', sortGroup: 2, maxStack: 1, color: '#38a3f1', info: 'Gourde en Cuir pleine (2 doses completes).' },

  // Constructions - Utilitaires
  workbench: { id: 'workbench', name: 'Etabli', type: 'placeable', layer: 'object', placeType: 'workbench', sortGroup: 3, maxStack: 8, color: '#9e6838', info: 'Ouvrez votre inventaire (Tab / I) a cote pour acceder aux recettes.' },
  combiner: { id: 'combiner', name: 'Combineur', type: 'placeable', layer: 'object', placeType: 'combiner', sortGroup: 3, maxStack: 4, color: '#6b5b95', info: 'Fusionne un outil/objet avec des materiaux (E a cote).' },
  furnace: { id: 'furnace', name: 'Four', type: 'placeable', layer: 'object', placeType: 'furnace', sortGroup: 3, maxStack: 4, color: '#5c646b', info: 'Cuit vos viandes en temps reel (E a cote).' },
  chest: { id: 'chest', name: 'Coffre', type: 'placeable', layer: 'object', placeType: 'chest', sortGroup: 3, maxStack: 8, color: '#8f5a2b', info: 'Stocke jusqu a 18 piles d objets (ouvrir avec E).' },
  bestiary: { id: 'bestiary', name: 'Bestiaire', type: 'placeable', layer: 'object', placeType: 'bestiary', sortGroup: 3, maxStack: 4, color: '#8c3b2b', info: 'Codex de survie (ouvrir avec E) : creatures, objets, succes et notifications.' },
  bed: { id: 'bed', name: 'Lit', type: 'placeable', layer: 'object', placeType: 'bed', sortGroup: 3, maxStack: 4, color: '#b83b32', info: 'Clic Droit (mains libres ou outil) pour definir le spawn.' },
  campfire: { id: 'campfire', name: 'Feu Camp', type: 'placeable', layer: 'object', placeType: 'campfire', sortGroup: 3, maxStack: 16, color: '#e67e22', info: 'Eclaire une large zone la nuit.' },
  bone_torch: { id: 'bone_torch', name: 'Torche Os', type: 'placeable', layer: 'object', placeType: 'bone_torch', sortGroup: 3, maxStack: 16, color: '#e8d7b7', info: 'Grande torche en bois ornee d os tranchants, plantable au sol.' },

  // Constructions - Bois & Pierre
  wood_wall: { id: 'wood_wall', name: 'Mur Bois', type: 'placeable', layer: 'object', placeType: 'wood_wall', sortGroup: 3, maxStack: 64, hp: 110, color: '#6e4720', info: 'Resistance : 110 PV. Demonter avec X.' },
  wood_door: { id: 'wood_door', name: 'Porte Bois', type: 'placeable', layer: 'object', placeType: 'wood_door', sortGroup: 3, maxStack: 16, hp: 95, color: '#8a582b', info: 'Resistance : 95 PV. Ouvrir/fermer avec E.' },
  wood_floor: { id: 'wood_floor', name: 'Sol Bois', type: 'placeable', layer: 'floor', placeType: 'wood_floor', sortGroup: 3, maxStack: 64, hp: 100, color: '#996a3d', info: 'Plancher (100 PV).' },
  wood_roof: { id: 'wood_roof', name: 'Toit Bois', type: 'placeable', layer: 'roof', placeType: 'wood_roof', sortGroup: 3, maxStack: 64, hp: 100, color: '#7a4224', info: 'Toiture (100 PV). S efface quand vous entrez.' },
  stone_wall: { id: 'stone_wall', name: 'Mur Pierre', type: 'placeable', layer: 'object', placeType: 'stone_wall', sortGroup: 3, maxStack: 64, hp: 330, color: '#737d85', info: 'Fortification solide (330 PV).' },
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

  // Etabli - Outils & Armes
  { output: 'club', amount: 1, station: 'workbench', category: 'tools', cost: { bone: 2, wood: 4, stone: 4, leather: 3 }, desc: 'Gourdin : met KO (etourdit) ennemis et animaux' },
  { output: 'flint_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais cadence ultra rapide' },
  { output: 'flint_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais minage ultra rapide' },
  { output: 'flint_dagger', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 1, flint: 2 }, desc: 'Attaque fulgurante + recolte rapide des baies' },
  { output: 'stone_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Abat les arbres et Grands Arbres avec grosse puissance' },
  { output: 'stone_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Brise la pierre et le charbon avec grosse puissance' },
  { output: 'stone_sword', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Gros degats au corps a corps' },
  { output: 'bow', amount: 1, station: 'workbench', category: 'tools', cost: { flint: 5, stone: 3, wood: 4 }, desc: 'Arc de chasse puissant (tire des fleches a distance)' },
  { output: 'arrow', amount: 4, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 1 }, desc: 'Lot de 4 fleches pour l Arc' },
  { output: 'hammer', amount: 1, station: 'workbench', category: 'tools', cost: { flint: 4, stone: 6, coal: 3, wood: 4, leather: 3 }, desc: 'Fortifie Murs et Portes en Pierre avec du Bois (+110 / +95 PV)' },

  // Etabli - Survie & Stations
  { output: 'chest', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, stone: 2 }, desc: 'Coffre (E a cote) : 18 emplacements de stockage' },
  { output: 'bestiary', amount: 1, station: 'workbench', category: 'build', cost: { wood: 6, leather: 2, bone: 1 }, desc: 'Bestiaire (E a cote) : recense toutes vos decouvertes et vos 20 succes' },
  { output: 'furnace', amount: 1, station: 'workbench', category: 'build', cost: { stone: 16, wood: 6, flint: 2 }, desc: 'Four (E a cote) : cuit vos viandes en temps reel' },
  { output: 'combiner', amount: 1, station: 'workbench', category: 'build', cost: { wood: 4, stone: 4 }, desc: 'Station de fusion (E a cote) pour ameliorer vos outils et objets' },
  { output: 'bed', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 5, stone: 2, wool: 2 }, desc: 'Definit votre point de respawn (exige 2 Laines de mouton)' },
  { output: 'torch', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 1 }, desc: 'Eclaire loin et enflamme les ennemis au contact' },
  { output: 'campfire', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 3, stone: 2 }, desc: 'Eclaire une large zone la nuit' },
  { output: 'canteen_empty', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 2 }, desc: 'A remplir pres de l eau pour boire partout' },

  // Etabli - Constructions Bois & Pierre
  { output: 'wood_wall', amount: 1, station: 'workbench', category: 'build', cost: { wood: 2 }, desc: 'Mur en bois (110 PV)' },
  { output: 'wood_door', amount: 1, station: 'workbench', category: 'build', cost: { wood: 3 }, desc: 'Porte en bois (95 PV) - E pour ouvrir/fermer' },
  { output: 'wood_floor', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Plancher en bois (100 PV)' },
  { output: 'wood_roof', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Toit en bois (100 PV) - s efface en entrant' },
  { output: 'stone_wall', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3 }, desc: 'Mur en pierre ultra resistant (330 PV)' },
  { output: 'stone_door', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3, wood: 1 }, desc: 'Porte en pierre renforcee (285 PV)' },
  { output: 'stone_floor', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Dallage en pierre (300 PV)' },
  { output: 'stone_roof', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Toit en pierre (300 PV)' },

  // Combineur (recettes uniques, zero doublon)
  { output: 'bone_torch', amount: 1, station: 'combiner', category: 'survival', cost: { torch: 1, bone: 1 }, desc: 'Torche + Os : grande torche plantable au sol' },
  {
    output: 'big_canteen_0',
    displayTitle: 'Gourde en Cuir',
    amount: 1,
    station: 'combiner',
    category: 'survival',
    anyCanteen: true,
    cost: { leather: 4 },
    desc: '1 Gourde (vide ou pleine) + 4 Cuirs : Gourde en Cuir (2x capacite)'
  }
];

export const COOK_TIME_PER_ITEM = 5.0; // 5 secondes par viande

export const FURNACE_FUEL_VALUES = {
  wood: COOK_TIME_PER_ITEM * 1,       // 1 cuisson
  coal: COOK_TIME_PER_ITEM * 2,       // 2 cuissons
  wood_axe: COOK_TIME_PER_ITEM * 1,   // recyclage 1 cuisson
  wood_pick: COOK_TIME_PER_ITEM * 1,
  wood_sword: COOK_TIME_PER_ITEM * 1
};

export const FURNACE_COOK_MAP = {
  mutton_raw: 'mutton_cooked',
  beef_raw: 'beef_cooked'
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
    stats: '75 PV | Troupeau de 5 | Loot : Boeuf Cru + 50% Cuir',
    lore: 'Se deplace en troupeau de 5. Le Gourdin permet d en etourdir une pour la chasser avant que tout le troupeau ne s enfuie.'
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
    id: 'entity_big_tree',
    tab: 'nature',
    name: 'Grand Arbre',
    sprite: 'entity_big_tree',
    stats: '155 PV | Recolte : +5 Bois | Hache requise',
    lore: 'Arbre massif et ancien. Exige au moins une Hache en Bois pour etre abattu.'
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

export const ACHIEVEMENTS = [
  { id: 'first_wood', name: 'Bucheron Debutant', desc: 'Recolter votre premier Bois.', icon: 'wood' },
  { id: 'first_workbench', name: 'Artisan', desc: 'Fabriquer un Etabli.', icon: 'workbench' },
  { id: 'first_stone', name: 'Mineur', desc: 'Extraire votre premiere Pierre.', icon: 'stone' },
  { id: 'first_flint', name: 'Etincelle de Silex', desc: 'Trouver un Silex dans un rocher.', icon: 'flint' },
  { id: 'big_tree_cut', name: 'Colosse Vegetal', desc: 'Abattre un Grand Arbre a la hache.', icon: 'wood_axe' },
  { id: 'first_shelter', name: 'Toit sur la Tete', desc: 'Poser un Mur, une Porte et un Toit.', icon: 'wood_roof' },
  { id: 'survive_night', name: 'Survivant de l Aube', desc: 'Survivre jusqu au Jour 2.', icon: 'campfire' },
  { id: 'slay_zombie', name: 'Chasseur de Zombies', desc: 'Eliminer votre premier Zombie.', icon: 'wood_sword' },
  { id: 'slay_skeleton', name: 'Briseur d Os', desc: 'Eliminer votre premier Squelette.', icon: 'bone' },
  { id: 'burn_enemy', name: 'Pyromane', desc: 'Enflammer un ennemi avec une Torche.', icon: 'torch' },
  { id: 'ko_club', name: 'Coup de Massue', desc: 'Mettre KO une creature ou un animal au Gourdin.', icon: 'club' },
  { id: 'hunt_sheep', name: 'Tondeur Sauvage', desc: 'Chasser un Mouton.', icon: 'wool' },
  { id: 'hunt_cow', name: 'Chasseur des Plaines', desc: 'Chasser une Vache.', icon: 'leather' },
  { id: 'craft_bed', name: 'Doux Reves', desc: 'Fabriquer un Lit avec de la Laine.', icon: 'bed' },
  { id: 'mine_coal', name: 'Or Noir', desc: 'Extraire du Charbon.', icon: 'coal' },
  { id: 'cook_meat', name: 'Chef Cuistot', desc: 'Cuire une viande dans un Four.', icon: 'beef_cooked' },
  { id: 'leather_canteen', name: 'Nomade Hydrate', desc: 'Creer une Gourde en Cuir au Combineur.', icon: 'big_canteen_2' },
  { id: 'fortify_wall', name: 'Forteresse Imprenable', desc: 'Fortifier un mur ou une porte en pierre au Marteau.', icon: 'hammer' },
  { id: 'place_chest', name: 'Tresorier', desc: 'Poser un Coffre de stockage.', icon: 'chest' },
  { id: 'build_bestiary', name: 'Erudit de Cinder', desc: 'Construire et poser un Bestiaire.', icon: 'bestiary' }
];
