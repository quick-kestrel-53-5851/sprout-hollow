// Sprout Hollow — tuning and content tables. One clear job: what exists in the game.

export const CROPS = {
  bean: {
    name: 'Sproutbean', seedCost: 4, sellPrice: 9, growDays: 2,
    season: 'spring', color: '#5da83c', fruit: '#8fd14f',
    blurb: 'Fast and forgiving. Grows in any weather.',
  },
  melon: {
    name: 'Sunmelon', seedCost: 8, sellPrice: 20, growDays: 3,
    season: 'summer', color: '#e8a13a', fruit: '#f2c14e',
    blurb: 'Round and sweet. Loves long summer days.',
  },
  carrot: {
    name: 'Mooncarrot', seedCost: 6, sellPrice: 16, growDays: 4,
    season: 'autumn', color: '#d97b2f', fruit: '#e89a4e',
    blurb: 'Slow roots, deep flavour. Autumn favourite.',
  },
  berry: {
    name: 'Glowberry', seedCost: 12, sellPrice: 34, growDays: 5,
    season: 'winter', color: '#7a5fd0', fruit: '#a78bfa',
    blurb: 'Rare winter fruit that glows at dusk.',
  },
};

export const CROP_ORDER = ['bean', 'melon', 'carrot', 'berry'];

export const SEASONS = [
  { name: 'Spring', days: 7, sky: '#bfe3c0', soil: '#7a5230', grass: '#7cc46a', leaf: '#4c9a3f' },
  { name: 'Summer', days: 7, sky: '#ffe9a8', soil: '#8a5a33', grass: '#8fce5e', leaf: '#3f8f2f' },
  { name: 'Autumn', days: 7, sky: '#f6c98d', soil: '#6e4a2c', grass: '#c9a24a', leaf: '#c96a2e' },
  { name: 'Winter', days: 7, sky: '#cfe0ee', soil: '#5d4a3a', grass: '#a8b8a0', leaf: '#5b7fa6' },
];

export const DAYS_PER_SEASON = 7;
export const SEASONS_PER_YEAR = 4;
export const COLS = 4;
export const ROWS = 3;
export const START_COINS = 30;
export const SEASON_BONUS = 1.5; // in-season crops sell for 50% more
export const GOAL_COINS = 150; // goal for the first season

export const TOOLS = {
  hand: { name: 'Hand', key: 'h', hint: 'Plant seeds / harvest ripe crops' },
  can: { name: 'Watering Can', key: 'w', hint: 'Water a bed — watered crops grow overnight' },
  shovel: { name: 'Shovel', key: 's', hint: 'Clear a bed' },
};
