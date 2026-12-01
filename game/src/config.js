// Goldenrow Garden: tuning numbers and the one warm palette, in one place.
export const VIEW = { width: 1280, height: 720 };

// The garden floor: fence, beds, stall and compost heap.
export const GARDEN = { x: 40, y: 92, width: 1200, height: 488 };
export const BED = { cols: 4, rows: 3, width: 190, height: 128, gapX: 22, gapY: 18, startX: 70, startY: 120 };
export const STALL = { x: 930, y: 120, width: 280, height: 180 };
export const COMPOST = { x: 930, y: 330, width: 280, height: 190 };
export const HUD_TOP = 72;
export const HUD_BOTTOM = 596;

export const SEASON_DAYS = 10;
export const START_COINS = 30;
export const MOISTURE_DRAIN = 25; // overnight, plain soil
export const MOISTURE_DRAIN_COMPOST = 15; // overnight, composted soil
export const DAMP_AT = 30; // moisture at or above this counts as damp
export const WITHER_DRY_DAYS = 2;
export const COMPOST_COST = 5;
export const WEED_EMPTY_CHANCE = 0.25;
export const WEED_DRY_CHANCE = 0.15;
export const CROW_CHANCE = 0.4;

export const PALETTE = {
  skyTop: '#FBEFD2',
  skyBottom: '#F6DEA8',
  grass: '#A9C184',
  grassDark: '#93AE6E',
  path: '#F3E9D2',
  fence: '#8A6B4A',
  fenceLight: '#A9835F',
  bedWood: '#B5653A',
  bedWoodDark: '#96522E',
  soilDry: '#D9B98A',
  soilDamp: '#8A5A3B',
  soilCompost: '#5E4632',
  sprout: '#7A9B6D',
  leaf: '#5E8A52',
  leafDark: '#476B3E',
  gold: '#F2B705',
  cream: '#FFF8E7',
  ink: '#3B2F23',
  inkSoft: '#6B5A44',
  hud: '#FFF6E0',
  hudEdge: '#D9C49A',
  teal: '#2F6F73',
  terracotta: '#B5532E',
  red: '#C0392B',
  water: '#7FB3D5',
};

export const CROPS = {
  radish: { id: 'radish', name: 'Radish', days: 1, cost: 2, sell: 5, key: '1', blurb: 'Quick coin', leaf: '#7A9B6D', fruit: '#D94F3D' },
  carrot: { id: 'carrot', name: 'Carrot', days: 2, cost: 4, sell: 10, key: '2', blurb: 'Steady', leaf: '#5E8A52', fruit: '#E67E22' },
  tomato: { id: 'tomato', name: 'Tomato', days: 3, cost: 6, sell: 16, key: '3', blurb: 'Steady earner', leaf: '#476B3E', fruit: '#C0392B' },
  pumpkin: { id: 'pumpkin', name: 'Pumpkin', days: 5, cost: 10, sell: 30, key: '4', blurb: 'Needs damp soil daily', leaf: '#476B3E', fruit: '#E67E22' },
  moonmelon: { id: 'moonmelon', name: 'Moonmelon', days: 7, cost: 15, sell: 80, key: '5', blurb: 'Plant by day 3', leaf: '#6B8E7A', fruit: '#BFE3D0' },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin', 'moonmelon'];
export const START_SEEDS = { radish: 5, carrot: 3, tomato: 2, pumpkin: 1, moonmelon: 1 };
