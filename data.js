export const TILE_SIZE = 48;
export const MAP_SIZE = 72;

export const ITEMS = {
  // Ressources
  wood: {
    id: 'wood',
    name: 'Bois',
    type: 'resource',
    maxStack: 64,
    color: '#8b5a2b'
  },
  stone: {
    id: 'stone',
    name: 'Pierre',
    type: 'resource',
    maxStack: 64,
    color: '#7f8c8d'
  },
  flint: {
    id: 'flint',
    name: 'Silex',
    type: 'resource',
    maxStack: 64,
    color: '#485460'
  },
  berry: {
    id: 'berry',
    name: 'Baies',
    type: 'food',
    maxStack: 32,
    color: '#c0392b',
    hunger: 24,
    thirst: 6,
    heal: 8
  },

  // Outils & Armes - Tier Bois
  wood_axe: {
    id: 'wood_axe',
    name: 'Hache Bois',
    type: 'tool',
    toolType: 'axe',
    tier: 1,
    power: 24,
    cooldown: 0.30,
    maxStack: 1,
    slashColor: 'rgba(215, 165, 105, 0.75)',
    color: '#a67c52'
  },
  wood_pick: {
    id: 'wood_pick',
    name: 'Pioche Bois',
    type: 'tool',
    toolType: 'pick',
    tier: 1,
    power: 24,
    cooldown: 0.32,
    maxStack: 1,
    slashColor: 'rgba(215, 165, 105, 0.7)',
    color: '#9c7853'
  },
  wood_sword: {
    id: 'wood_sword',
    name: 'Epee Bois',
    type: 'tool',
    toolType: 'sword',
    tier: 1,
    power: 22,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(235, 195, 130, 0.8)',
    color: '#b5844e'
  },

  // Outils & Armes - Tier Pierre
  stone_axe: {
    id: 'stone_axe',
    name: 'Hache Pierre',
    type: 'tool',
    toolType: 'axe',
    tier: 2,
    power: 42,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(205, 218, 230, 0.82)',
    color: '#95a5a6'
  },
  stone_pick: {
    id: 'stone_pick',
    name: 'Pioche Pierre',
    type: 'tool',
    toolType: 'pick',
    tier: 2,
    power: 42,
    cooldown: 0.30,
    maxStack: 1,
    slashColor: 'rgba(205, 218, 230, 0.82)',
    color: '#95a5a6'
  },
  stone_sword: {
    id: 'stone_sword',
    name: 'Epee Pierre',
    type: 'tool',
    toolType: 'sword',
    tier: 2,
    power: 40,
    cooldown: 0.28,
    maxStack: 1,
    slashColor: 'rgba(240, 245, 255, 0.9)',
    color: '#bdc3c7'
  },

  // Arme speciale Silex
  flint_dagger: {
    id: 'flint_dagger',
    name: 'Dague Silex',
    type: 'tool',
    toolType: 'dagger',
    tier: 2,
    power: 16,
    cooldown: 0.13,
    maxStack: 1,
    slashColor: 'rgba(255, 210, 120, 0.9)',
    color: '#576574'
  },

  // Survie
  canteen_empty: {
    id: 'canteen_empty',
    name: 'Gourde Vide',
    type: 'canteen_empty',
    maxStack: 1,
    color: '#9e6b40'
  },
  canteen_full: {
    id: 'canteen_full',
    name: 'Gourde Pleine',
    type: 'drink',
    thirst: 55,
    maxStack: 1,
    color: '#3498db'
  },

  // Constructions
  workbench: {
    id: 'workbench',
    name: 'Etabli',
    type: 'placeable',
    layer: 'object',
    placeType: 'workbench',
    maxStack: 8,
    color: '#9e6838'
  },
  wood_wall: {
    id: 'wood_wall',
    name: 'Mur Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_wall',
    maxStack: 64,
    color: '#6e4720'
  },
  wood_door: {
    id: 'wood_door',
    name: 'Porte Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_door',
    maxStack: 16,
    color: '#8a582b'
  },
  wood_floor: {
    id: 'wood_floor',
    name: 'Sol Bois',
    type: 'placeable',
    layer: 'floor',
    placeType: 'wood_floor',
    maxStack: 64,
    color: '#996a3d'
  },
  wood_roof: {
    id: 'wood_roof',
    name: 'Toit Bois',
    type: 'placeable',
    layer: 'roof',
    placeType: 'wood_roof',
    maxStack: 64,
    color: '#7a4224'
  },
  campfire: {
    id: 'campfire',
    name: 'Feu Camp',
    type: 'placeable',
    layer: 'object',
    placeType: 'campfire',
    maxStack: 16,
    color: '#e67e22'
  }
};

// station: 'hand' (inventaire rapide) | 'workbench' (etabli requis)
export const RECIPES = [
  // Craft a la main (bases)
  {
    output: 'workbench',
    amount: 1,
    station: 'hand',
    cost: { wood: 4 },
    desc: 'Debloque les constructions et outils en pierre (E)'
  },
  {
    output: 'wood_axe',
    amount: 1,
    station: 'hand',
    cost: { wood: 3 },
    desc: 'Coupe les arbres plus vite'
  },
  {
    output: 'wood_pick',
    amount: 1,
    station: 'hand',
    cost: { wood: 3 },
    desc: 'Indispensable pour miner la pierre'
  },
  {
    output: 'wood_sword',
    amount: 1,
    station: 'hand',
    cost: { wood: 3 },
    desc: 'Arme legere pour se defendre au debut'
  },

  // Craft a l'Etabli (Tier Pierre, Silex & Maison)
  {
    output: 'stone_axe',
    amount: 1,
    station: 'workbench',
    cost: { wood: 2, stone: 3 },
    desc: 'Abat les arbres tres rapidement'
  },
  {
    output: 'stone_pick',
    amount: 1,
    station: 'workbench',
    cost: { wood: 2, stone: 3 },
    desc: 'Brise la pierre a grande vitesse'
  },
  {
    output: 'stone_sword',
    amount: 1,
    station: 'workbench',
    cost: { wood: 2, stone: 3 },
    desc: 'Gros degats contre les monstres'
  },
  {
    output: 'flint_dagger',
    amount: 1,
    station: 'workbench',
    cost: { wood: 1, flint: 2 },
    desc: 'Degats legers mais vitesse d attaque fulgurante'
  },
  {
    output: 'wood_wall',
    amount: 1,
    station: 'workbench',
    cost: { wood: 2 },
    desc: 'Mur solide pour batir votre abri'
  },
  {
    output: 'wood_door',
    amount: 1,
    station: 'workbench',
    cost: { wood: 3 },
    desc: 'Ouvrir et fermer avec E'
  },
  {
    output: 'wood_floor',
    amount: 2,
    station: 'workbench',
    cost: { wood: 1 },
    desc: 'Plancher en bois pour l interieur'
  },
  {
    output: 'wood_roof',
    amount: 2,
    station: 'workbench',
    cost: { wood: 1 },
    desc: 'Couvre votre maison (s efface en entrant)'
  },
  {
    output: 'campfire',
    amount: 1,
    station: 'workbench',
    cost: { wood: 3, stone: 2 },
    desc: 'Eclaire une large zone la nuit'
  },
  {
    output: 'canteen_empty',
    amount: 1,
    station: 'workbench',
    cost: { wood: 2, stone: 2 },
    desc: 'A remplir pres de l eau pour boire partout'
  }
];
