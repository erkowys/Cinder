export const TILE_SIZE = 48;
export const MAP_SIZE = 50;

export const ITEMS = {
  wood: {
    id: 'wood',
    name: 'Bois',
    type: 'resource',
    color: '#8b5a2b'
  },
  stone: {
    id: 'stone',
    name: 'Pierre',
    type: 'resource',
    color: '#7f8c8d'
  },
  berry: {
    id: 'berry',
    name: 'Baies',
    type: 'food',
    color: '#c0392b',
    hunger: 24,
    heal: 8
  },
  wood_axe: {
    id: 'wood_axe',
    name: 'Hache Bois',
    type: 'tool',
    toolType: 'axe',
    power: 28,
    color: '#a67c52'
  },
  wood_pick: {
    id: 'wood_pick',
    name: 'Pioche Bois',
    type: 'tool',
    toolType: 'pick',
    power: 28,
    color: '#9c7853'
  },
  stone_sword: {
    id: 'stone_sword',
    name: 'Epee Pierre',
    type: 'tool',
    toolType: 'sword',
    power: 35,
    color: '#bdc3c7'
  },
  wood_wall: {
    id: 'wood_wall',
    name: 'Mur Bois',
    type: 'placeable',
    placeType: 'wood_wall',
    color: '#6e4720'
  },
  campfire: {
    id: 'campfire',
    name: 'Feu Camp',
    type: 'placeable',
    placeType: 'campfire',
    color: '#e67e22'
  }
};

export const RECIPES = [
  {
    output: 'wood_axe',
    amount: 1,
    cost: { wood: 3 },
    desc: 'Coupe les arbres beaucoup plus vite'
  },
  {
    output: 'wood_pick',
    amount: 1,
    cost: { wood: 3 },
    desc: 'Casse les rochers beaucoup plus vite'
  },
  {
    output: 'stone_sword',
    amount: 1,
    cost: { wood: 2, stone: 3 },
    desc: 'Gros degats contre les monstres'
  },
  {
    output: 'wood_wall',
    amount: 1,
    cost: { wood: 2 },
    desc: 'Bloc solide pour construire un abri'
  },
  {
    output: 'campfire',
    amount: 1,
    cost: { wood: 3, stone: 2 },
    desc: 'Eclaire une grande zone la nuit'
  }
];
