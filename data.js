export const GAME_VERSION = '0.7';
export const TILE_SIZE = 48;
export const MAP_SIZE = 76;

export const PLAYER_STRUCTURES = new Set([
  'workbench', 'combiner', 'bed', 'campfire', 'bone_torch',
  'wood_wall', 'wood_door',
  'stone_wall', 'stone_door'
]);

export const ITEMS = {
  // Ressources
  wood: {
    id: 'wood',
    name: 'Bois',
    type: 'resource',
    sortGroup: 4,
    maxStack: 64,
    color: '#8b5a2b',
    info: 'Materiau de base pour outils et constructions.'
  },
  stone: {
    id: 'stone',
    name: 'Pierre',
    type: 'resource',
    sortGroup: 4,
    maxStack: 64,
    color: '#7f8c8d',
    info: 'Permet de forger des outils et fortifications solides.'
  },
  flint: {
    id: 'flint',
    name: 'Silex',
    type: 'resource',
    sortGroup: 4,
    maxStack: 64,
    color: '#485460',
    info: 'Pierre tranchante (30% sur les rochers).'
  },
  bone: {
    id: 'bone',
    name: 'Os',
    type: 'resource',
    sortGroup: 4,
    maxStack: 64,
    color: '#e8e0d0',
    info: 'Recolte sur les squelettes. Sert dans le Combineur.'
  },
  arrow: {
    id: 'arrow',
    name: 'Fleches',
    type: 'ammo',
    sortGroup: 1,
    maxStack: 64,
    color: '#c49a6c',
    info: 'Munitions utilisees par l Arc.'
  },
  berry: {
    id: 'berry',
    name: 'Baies',
    type: 'food',
    sortGroup: 2,
    maxStack: 32,
    color: '#c0392b',
    hunger: 24,
    thirst: 6,
    heal: 8,
    info: 'Recoltees sur les buissons sauvages.'
  },

  // Outils & Armes - Tier Bois
  wood_axe: {
    id: 'wood_axe',
    name: 'Hache Bois',
    type: 'tool',
    toolType: 'axe',
    sortGroup: 1,
    tier: 1,
    power: 24,
    cooldown: 0.30,
    maxStack: 1,
    slashColor: 'rgba(215, 165, 105, 0.75)',
    color: '#a67c52',
    info: 'Coupe les arbres (requise pour les Grands Arbres).'
  },
  wood_pick: {
    id: 'wood_pick',
    name: 'Pioche Bois',
    type: 'tool',
    toolType: 'pick',
    sortGroup: 1,
    tier: 1,
    power: 24,
    cooldown: 0.32,
    maxStack: 1,
    slashColor: 'rgba(215, 165, 105, 0.7)',
    color: '#9c7853',
    info: 'Indispensable pour miner la pierre.'
  },
  wood_sword: {
    id: 'wood_sword',
    name: 'Epee Bois',
    type: 'tool',
    toolType: 'sword',
    sortGroup: 1,
    tier: 1,
    power: 22,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(235, 195, 130, 0.8)',
    color: '#b5844e',
    info: 'Arme legere de debut de survie.'
  },

  // Outils & Armes - Tier Silex (Rapide)
  flint_axe: {
    id: 'flint_axe',
    name: 'Hache Silex',
    type: 'tool',
    toolType: 'axe',
    sortGroup: 1,
    tier: 2,
    power: 24,
    cooldown: 0.16,
    maxStack: 1,
    slashColor: 'rgba(255, 210, 120, 0.85)',
    color: '#576574',
    info: 'Meme puissance que le bois, mais coupe tres rapidement.'
  },
  flint_pick: {
    id: 'flint_pick',
    name: 'Pioche Silex',
    type: 'tool',
    toolType: 'pick',
    sortGroup: 1,
    tier: 2,
    power: 24,
    cooldown: 0.17,
    maxStack: 1,
    slashColor: 'rgba(255, 210, 120, 0.85)',
    color: '#576574',
    info: 'Meme puissance que le bois, mais mine tres rapidement.'
  },
  flint_dagger: {
    id: 'flint_dagger',
    name: 'Dague Silex',
    type: 'tool',
    toolType: 'dagger',
    sortGroup: 1,
    tier: 2,
    power: 16,
    bushPower: 25,
    cooldown: 0.13,
    maxStack: 1,
    slashColor: 'rgba(255, 210, 120, 0.9)',
    color: '#576574',
    info: 'Attaque ultra rapide + coupe les buissons a baies en un coup.'
  },

  // Outils & Armes - Tier Pierre (Puissant)
  stone_axe: {
    id: 'stone_axe',
    name: 'Hache Pierre',
    type: 'tool',
    toolType: 'axe',
    sortGroup: 1,
    tier: 2,
    power: 42,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(205, 218, 230, 0.82)',
    color: '#95a5a6',
    info: 'Abat les arbres et Grands Arbres tres rapidement.'
  },
  stone_pick: {
    id: 'stone_pick',
    name: 'Pioche Pierre',
    type: 'tool',
    toolType: 'pick',
    sortGroup: 1,
    tier: 2,
    power: 42,
    cooldown: 0.30,
    maxStack: 1,
    slashColor: 'rgba(205, 218, 230, 0.82)',
    color: '#95a5a6',
    info: 'Mine la pierre a grande vitesse.'
  },
  stone_sword: {
    id: 'stone_sword',
    name: 'Epee Pierre',
    type: 'tool',
    toolType: 'sword',
    sortGroup: 1,
    tier: 2,
    power: 40,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(240, 245, 255, 0.9)',
    color: '#bdc3c7',
    info: 'Lame lourde tres efficace la nuit.'
  },

  // Arc
  bow: {
    id: 'bow',
    name: 'Arc',
    type: 'tool',
    toolType: 'bow',
    sortGroup: 1,
    tier: 2,
    power: 34,
    cooldown: 0.44,
    maxStack: 1,
    color: '#8f5d30',
    info: 'Tire des fleches a distance (Clic Gauche). Consomme des Fleches.'
  },

  // Survie & Lumiere
  torch: {
    id: 'torch',
    name: 'Torche',
    type: 'light',
    sortGroup: 2,
    maxStack: 16,
    color: '#f59833',
    info: 'Eclaire loin la nuit et enflamme les ennemis si vous les frappez.'
  },
  canteen_empty: {
    id: 'canteen_empty',
    name: 'Gourde Vide',
    type: 'canteen_empty',
    sortGroup: 2,
    maxStack: 1,
    color: '#9e6b40',
    info: 'Remplir pres de l eau (E ou Clic Droit).'
  },
  canteen_full: {
    id: 'canteen_full',
    name: 'Gourde Pleine',
    type: 'drink',
    sortGroup: 2,
    thirst: 55,
    maxStack: 1,
    color: '#3498db',
    info: 'Clic Droit ou C pour boire n importe ou.'
  },

  // Constructions - Utilitaires
  workbench: {
    id: 'workbench',
    name: 'Etabli',
    type: 'placeable',
    layer: 'object',
    placeType: 'workbench',
    sortGroup: 3,
    maxStack: 8,
    color: '#9e6838',
    info: 'Ouvrez votre inventaire (Tab / I) a cote pour acceder aux recettes.'
  },
  combiner: {
    id: 'combiner',
    name: 'Combineur',
    type: 'placeable',
    layer: 'object',
    placeType: 'combiner',
    sortGroup: 3,
    maxStack: 4,
    color: '#6b5b95',
    info: 'Appuyez sur E a cote pour combiner des objets (ex: Torche + Os).'
  },
  bed: {
    id: 'bed',
    name: 'Lit',
    type: 'placeable',
    layer: 'object',
    placeType: 'bed',
    sortGroup: 3,
    maxStack: 4,
    color: '#b83b32',
    info: 'Clic Droit (mains libres ou outil) pour definir le spawn.'
  },
  campfire: {
    id: 'campfire',
    name: 'Feu Camp',
    type: 'placeable',
    layer: 'object',
    placeType: 'campfire',
    sortGroup: 3,
    maxStack: 16,
    color: '#e67e22',
    info: 'Eclaire une large zone la nuit.'
  },
  bone_torch: {
    id: 'bone_torch',
    name: 'Torche Os',
    type: 'placeable',
    layer: 'object',
    placeType: 'bone_torch',
    sortGroup: 3,
    maxStack: 16,
    color: '#e8d7b7',
    info: 'Grande torche en bois ornee d os tranchants, plantable au sol (X pour recuperer).'
  },

  // Constructions - Bois
  wood_wall: {
    id: 'wood_wall',
    name: 'Mur Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_wall',
    sortGroup: 3,
    maxStack: 64,
    hp: 110,
    color: '#6e4720',
    info: 'Resistance : 110 PV. Demonter avec X.'
  },
  wood_door: {
    id: 'wood_door',
    name: 'Porte Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_door',
    sortGroup: 3,
    maxStack: 16,
    hp: 95,
    color: '#8a582b',
    info: 'Resistance : 95 PV. Ouvrir/fermer avec E.'
  },
  wood_floor: {
    id: 'wood_floor',
    name: 'Sol Bois',
    type: 'placeable',
    layer: 'floor',
    placeType: 'wood_floor',
    sortGroup: 3,
    maxStack: 64,
    hp: 100,
    color: '#996a3d',
    info: 'Plancher (100 PV). Protege le sol de votre base.'
  },
  wood_roof: {
    id: 'wood_roof',
    name: 'Toit Bois',
    type: 'placeable',
    layer: 'roof',
    placeType: 'wood_roof',
    sortGroup: 3,
    maxStack: 64,
    hp: 100,
    color: '#7a4224',
    info: 'Toiture (100 PV). S efface quand vous entrez.'
  },

  // Constructions - Pierre
  stone_wall: {
    id: 'stone_wall',
    name: 'Mur Pierre',
    type: 'placeable',
    layer: 'object',
    placeType: 'stone_wall',
    sortGroup: 3,
    maxStack: 64,
    hp: 330,
    color: '#737d85',
    info: 'Fortification solide (330 PV). Resiste longtemps aux sieges.'
  },
  stone_door: {
    id: 'stone_door',
    name: 'Porte Pierre',
    type: 'placeable',
    layer: 'object',
    placeType: 'stone_door',
    sortGroup: 3,
    maxStack: 16,
    hp: 285,
    color: '#636d75',
    info: 'Porte blindee (285 PV). Ouvrir/fermer avec E.'
  },
  stone_floor: {
    id: 'stone_floor',
    name: 'Sol Pierre',
    type: 'placeable',
    layer: 'floor',
    placeType: 'stone_floor',
    sortGroup: 3,
    maxStack: 64,
    hp: 300,
    color: '#6b747c',
    info: 'Dallage renforce (300 PV). Pret contre les menaces souterraines.'
  },
  stone_roof: {
    id: 'stone_roof',
    name: 'Toit Pierre',
    type: 'placeable',
    layer: 'roof',
    placeType: 'stone_roof',
    sortGroup: 3,
    maxStack: 64,
    hp: 300,
    color: '#576068',
    info: 'Toit renforce (300 PV). Pret contre les menaces aeriennes.'
  }
};

export const RECIPES = [
  // Craft a main nue
  { output: 'workbench', amount: 1, station: 'hand', category: 'build', cost: { wood: 4 }, desc: 'Debloque les outils, armes et constructions (Tab / I a cote)' },
  { output: 'wood_axe', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Coupe les arbres plus vite (requise pour Grands Arbres)' },
  { output: 'wood_pick', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Indispensable pour miner la pierre' },
  { output: 'wood_sword', amount: 1, station: 'hand', category: 'tools', cost: { wood: 3 }, desc: 'Arme legere pour se defendre au debut' },

  // Etabli - Outils & Armes
  { output: 'flint_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais cadence ultra rapide' },
  { output: 'flint_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, flint: 2 }, desc: 'Puissance du bois mais minage ultra rapide' },
  { output: 'flint_dagger', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 1, flint: 2 }, desc: 'Attaque fulgurante + recolte rapide des baies' },
  { output: 'stone_axe', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Abat les arbres et Grands Arbres avec grosse puissance' },
  { output: 'stone_pick', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Brise la pierre avec grosse puissance' },
  { output: 'stone_sword', amount: 1, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 3 }, desc: 'Gros degats au corps a corps' },
  { output: 'bow', amount: 1, station: 'workbench', category: 'tools', cost: { flint: 5, stone: 3, wood: 4 }, desc: 'Arc de chasse puissant (tire des fleches a distance)' },
  { output: 'arrow', amount: 4, station: 'workbench', category: 'tools', cost: { wood: 2, stone: 1 }, desc: 'Lot de 4 fleches pour l Arc' },

  // Etabli - Survie & Stations
  { output: 'torch', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 1 }, desc: 'Eclaire loin et enflamme les ennemis au contact' },
  { output: 'combiner', amount: 1, station: 'workbench', category: 'build', cost: { wood: 4, stone: 4 }, desc: 'Station de combinaison (E a cote) pour ameliorer vos objets' },
  { output: 'bed', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 5, stone: 2 }, desc: 'Permet de definir votre point de respawn (Clic Droit)' },
  { output: 'campfire', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 3, stone: 2 }, desc: 'Eclaire une large zone la nuit' },
  { output: 'canteen_empty', amount: 1, station: 'workbench', category: 'survival', cost: { wood: 2, stone: 2 }, desc: 'A remplir pres de l eau pour boire partout' },

  // Etabli - Constructions Bois
  { output: 'wood_wall', amount: 1, station: 'workbench', category: 'build', cost: { wood: 2 }, desc: 'Mur en bois (110 PV)' },
  { output: 'wood_door', amount: 1, station: 'workbench', category: 'build', cost: { wood: 3 }, desc: 'Porte en bois (95 PV) - E pour ouvrir/fermer' },
  { output: 'wood_floor', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Plancher en bois (100 PV)' },
  { output: 'wood_roof', amount: 2, station: 'workbench', category: 'build', cost: { wood: 1 }, desc: 'Toit en bois (100 PV) - s efface en entrant' },

  // Etabli - Constructions Pierre
  { output: 'stone_wall', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3 }, desc: 'Mur en pierre ultra resistant (330 PV)' },
  { output: 'stone_door', amount: 1, station: 'workbench', category: 'build', cost: { stone: 3, wood: 1 }, desc: 'Porte en pierre renforcee (285 PV)' },
  { output: 'stone_floor', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Dallage en pierre (300 PV) - protection souterraine' },
  { output: 'stone_roof', amount: 2, station: 'workbench', category: 'build', cost: { stone: 2 }, desc: 'Toit en pierre (300 PV) - protection aerienne' },

  // Combineur (ouvert avec E)
  { output: 'bone_torch', amount: 1, station: 'combiner', category: 'survival', cost: { torch: 1, bone: 1 }, desc: 'Grande torche en bois ornee d os tranchants, plantable au sol' }
];
