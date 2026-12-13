export const TILE_SIZE = 48;
export const MAP_SIZE = 54;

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
    thirst: 6,
    heal: 8
  },
  wood_axe: {
    id: 'wood_axe',
    name: 'Hache',
    type: 'tool',
    toolType: 'axe',
    power: 30,
    slashColor: 'rgba(245, 200, 130, 0.75)',
    color: '#a67c52'
  },
  wood_pick: {
    id: 'wood_pick',
    name: 'Pioche',
    type: 'tool',
    toolType: 'pick',
    power: 30,
    slashColor: 'rgba(190, 205, 220, 0.75)',
    color: '#9c7853'
  },
  stone_sword: {
    id: 'stone_sword',
    name: 'Epee',
    type: 'tool',
    toolType: 'sword',
    power: 38,
    slashColor: 'rgba(255, 235, 200, 0.85)',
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
  },
  canteen_empty: {
    id: 'canteen_empty',
    name: 'Gourde Vide',
    type: 'canteen_empty',
    color: '#9e6b40'
  },
  canteen_full: {
    id: 'canteen_full',
    name: 'Gourde Pleine',
    type: 'drink',
    thirst: 55,
    color: '#3498db'
  }
};

export const RECIPES = [
  {
    output: 'wood_axe',
    amount: 1,
    cost: { wood: 3 },
    desc: 'Coupe les arbres rapidement'
  },
  {
    output: 'wood_pick',
    amount: 1,
    cost: { wood: 3 },
    desc: 'Brise les rochers efficacement'
  },
  {
    output: 'stone_sword',
    amount: 1,
    cost: { wood: 2, stone: 3 },
    desc: 'Lame solide contre les monstres'
  },
  {
    output: 'canteen_empty',
    amount: 1,
    cost: { wood: 2, stone: 2 },
    desc: 'A remplir pres de l eau pour boire partout'
  },
  {
    output: 'wood_wall',
    amount: 1,
    cost: { wood: 2 },
    desc: 'Palissade solide pour batir un abri'
  },
  {
    output: 'campfire',
    amount: 1,
    cost: { wood: 3, stone: 2 },
    desc: 'Repousse les tenebres pendant la nuit'
  }
];
