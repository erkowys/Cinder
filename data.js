export const TILE_SIZE = 48;
export const MAP_SIZE = 72;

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
    info: 'Permet de forger des outils solides.'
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
    info: 'Coupe le bois plus vite.'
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

  // Outils & Armes - Tier Pierre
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
    info: 'Abat les arbres tres rapidement.'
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

  // Arme speciale Silex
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

  // Survie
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

  // Constructions
  workbench: {
    id: 'workbench',
    name: 'Etabli',
    type: 'placeable',
    layer: 'object',
    placeType: 'workbench',
    sortGroup: 3,
    maxStack: 8,
    color: '#9e6838',
    info: 'Poser avec C ou Clic Droit, ouvrir avec E.'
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
    info: 'Clic Droit sur le lit pose pour definir votre point de respawn.'
  },
  wood_wall: {
    id: 'wood_wall',
    name: 'Mur Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_wall',
    sortGroup: 3,
    maxStack: 64,
    color: '#6e4720',
    info: 'Bloque les monstres. Poser avec C ou Clic Droit.'
  },
  wood_door: {
    id: 'wood_door',
    name: 'Porte Bois',
    type: 'placeable',
    layer: 'object',
    placeType: 'wood_door',
    sortGroup: 3,
    maxStack: 16,
    color: '#8a582b',
    info: 'Ouvrir et fermer avec E.'
  },
  wood_floor: {
    id: 'wood_floor',
    name: 'Sol Bois',
    type: 'placeable',
    layer: 'floor',
    placeType: 'wood_floor',
    sortGroup: 3,
    maxStack: 64,
    color: '#996a3d',
    info: 'Plancher d interieur. X pour demonter.'
  },
  wood_roof: {
    id: 'wood_roof',
    name: 'Toit Bois',
    type: 'placeable',
    layer: 'roof',
    placeType: 'wood_roof',
    sortGroup: 3,
    maxStack: 64,
    color: '#7a4224',
    info: 'S efface quand vous entrez. X pour demonter.'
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
  }
};

export const RECIPES = [
  // Craft a main nue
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

  // Craft a l'Etabli
  {
    output: 'bed',
    amount: 1,
    station: 'workbench',
    cost: { wood: 5, stone: 2 },
    desc: 'Permet de definir votre point de respawn (Clic Droit)'
  },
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
    desc: 'Attaque fulgurante + recolte rapide des baies'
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
