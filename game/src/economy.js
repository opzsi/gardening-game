// Coins and seeds: harvests sell at once for coins, seeds cost coins, so every
// planting is a bet. Click a seed packet in the HUD to buy one more of that seed.
import { CROP_ORDER, CROPS } from './config.js';

export function seedCost(id) {
  return CROPS[id].cost;
}

export function seedSell(id) {
  return CROPS[id].sell;
}

/** Buy one seed of `id` when the coins cover it. Returns true on a sale. */
export function buySeed(state, id) {
  const cost = seedCost(id);
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[id] += 1;
  return true;
}

export function basketCount(state) {
  return CROP_ORDER.reduce((sum, id) => sum + state.basket[id], 0);
}

export function seasonCount(state) {
  return CROP_ORDER.reduce((sum, id) => sum + state.season[id], 0);
}

export function canAfford(state, id) {
  return state.coins >= seedCost(id);
}
