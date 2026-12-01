// The garden: the 4 by 3 bed grid, planting, weeds and the overnight turn.
// Beds are numbered left to right, top to bottom, 0 to 11.
import { BED, COMPOST_COST, CROP_ORDER, CROW_CHANCE, SEASON_DAYS, START_COINS, START_SEEDS, WEED_DRY_CHANCE, WEED_EMPTY_CHANCE } from './config.js';
import { growthStage, isRipe, nightGrowth, stallsTonight } from './crops.js';
import { drainOvernight, isDamp, withersTonight } from './soil.js';
import { soundCaw, soundDawn, soundWither } from './audio.js';

export function bedRect(index) {
  const col = index % BED.cols;
  const row = Math.floor(index / BED.cols);
  return {
    x: BED.startX + col * (BED.width + BED.gapX),
    y: BED.startY + row * (BED.height + BED.gapY),
    width: BED.width,
    height: BED.height,
  };
}

export function bedAt(x, y) {
  for (let i = 0; i < BED.cols * BED.rows; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) return i;
  }
  return -1;
}

export function newBed() {
  return { crop: null, moisture: 35, composted: false, weed: false, dryDays: 0, withered: false, crow: false };
}

export function newGarden() {
  const beds = [];
  for (let i = 0; i < BED.cols * BED.rows; i += 1) beds.push(newBed());
  // Two beds start composted, so rich earth is on screen from day one.
  beds[2].composted = true;
  beds[9].composted = true;
  return {
    day: 1,
    coins: START_COINS,
    coinsEarned: 0,
    selectedSeed: 'radish',
    tool: 'seed',
    seeds: { ...START_SEEDS },
    basket: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    season: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    beds,
    mina: { x: 560, y: 330, dir: 1, walking: false, waterT: -1, waterBed: -1, faceX: 1 },
    summary: null,
    summaryPos: null,
    seasonOver: false,
    effects: [],
    message: '',
    messageT: 0,
    muted: false,
  };
}

/** Plant the selected seed on an empty bed. Returns true when a seed went in. */
export function plantSeed(state, index) {
  const bed = state.beds[index];
  const id = state.selectedSeed;
  if (!bed || bed.crop || bed.withered || state.seeds[id] <= 0) return false;
  state.seeds[id] -= 1;
  bed.crop = { id, growth: 0 };
  bed.dryDays = 0;
  addEffect(state, 'puff', bedRect(index).x + BED.width / 2, bedRect(index).y + BED.height - 30);
  return true;
}

/** Water a bed to full moisture; droplets show on the bed. */
export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  bed.moisture = 100;
  bed.dryDays = 0;
  const r = bedRect(index);
  state.mina.waterT = 0;
  state.mina.waterBed = index;
  state.mina.faceX = r.x + r.width / 2 >= state.mina.x ? 1 : -1;
  for (let i = 0; i < 6; i += 1) {
    addEffect(state, 'drop', r.x + 30 + i * 24, r.y + 14 + (i % 2) * 18, 0.15 + i * 0.07);
  }
  return true;
}

/** Harvest a ripe crop: it sells at once, coins tick up, the basket fills. */
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop || !isRipe(bed.crop)) return 0;
  const sell = cropSell(bed.crop.id);
  const r = bedRect(index);
  state.coins += sell;
  state.coinsEarned += sell;
  state.basket[bed.crop.id] += 1;
  state.season[bed.crop.id] += 1;
  addEffect(state, 'coin', r.x + r.width / 2, r.y + 26, 0, `+${sell}`);
  bed.crop = null;
  bed.withered = false;
  return sell;
}

export function cropSell(id) {
  return { radish: 5, carrot: 10, tomato: 16, pumpkin: 30, moonmelon: 80 }[id];
}

/** Pull a weed off a bed. */
export function pullWeed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.weed) return false;
  bed.weed = false;
  const r = bedRect(index);
  addEffect(state, 'puff', r.x + r.width / 2, r.y + 20);
  return true;
}

/** Clear a withered crop so the bed can be used again. */
export function clearWithered(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.withered) return false;
  bed.crop = null;
  bed.withered = false;
  bed.dryDays = 0;
  return true;
}

/** Shoo a crow off a bed. */
export function shooCrow(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crow) return false;
  bed.crow = false;
  const r = bedRect(index);
  addEffect(state, 'shoo', r.x + r.width / 2, r.y + 10, 0, 'Shoo!');
  return true;
}

/** Enrich an empty bed with compost from the heap. */
export function compostBed(state, index) {
  const bed = state.beds[index];
  if (!bed || bed.crop || bed.composted || state.coins < COMPOST_COST) return false;
  state.coins -= COMPOST_COST;
  bed.composted = true;
  return true;
}

export function addEffect(state, type, x, y, delay = 0, text = '') {
  state.effects.push({ type, x, y, t: -delay, text });
}

/** One click on a bed does the job that bed needs: shoo, pull, harvest, plant or water. */
export function bedAction(state, index) {
  const bed = state.beds[index];
  if (!bed) return 'none';
  if (bed.crow) {
    shooCrow(state, index);
    return 'shoo';
  }
  if (bed.weed && !bed.crop) {
    pullWeed(state, index);
    return 'weed';
  }
  if (bed.withered) {
    clearWithered(state, index);
    return 'clear';
  }
  if (state.tool === 'compost') {
    if (compostBed(state, index)) {
      state.tool = 'seed';
      return 'compost';
    }
    return 'none';
  }
  if (bed.crop && isRipe(bed.crop)) {
    if (bed.weed) pullWeed(state, index);
    harvestBed(state, index);
    return 'harvest';
  }
  if (!bed.crop) {
    if (state.seeds[state.selectedSeed] <= 0) return 'noseed';
    plantSeed(state, index);
    return 'plant';
  }
  if (bed.weed) pullWeed(state, index);
  waterBed(state, index);
  return 'water';
}

/**
 * End the day: moisture drains, crops grow or stall, dry crops wither, weeds sprout,
 * crows land on ripe beds, and the morning summary is written for the next day.
 */
export function endDay(state, rng) {
  const summary = { grew: [], ripened: [], withered: [], weeds: 0, crows: 0, ate: [] };
  // A crow left overnight eats the ripe crop it sat on.
  state.beds.forEach((bed, i) => {
    if (bed.crow && bed.crop) {
      summary.ate.push(bed.crop.id);
      bed.crop = null;
      bed.crow = false;
      bed.withered = false;
    }
  });
  state.beds.forEach((bed, i) => {
    const wasRipe = bed.crop ? isRipe(bed.crop) : false;
    const before = bed.crop ? growthStage(bed.crop) : -1;
    drainOvernight(bed);
    if (bed.crop && !bed.withered) {
      if (withersTonight(bed)) {
        bed.withered = true;
        summary.withered.push(bed.crop.id);
        soundWither();
      } else if (!stallsTonight(bed)) {
        bed.crop.growth = Math.min(bed.crop.growth + nightGrowth(bed), 99);
        const after = growthStage(bed.crop);
        if (after > before) summary.grew.push(bed.crop.id);
        if (!wasRipe && isRipe(bed.crop)) summary.ripened.push(bed.crop.id);
      }
    }
    // Weeds sprout in empty beds and in dry beds.
    if (!bed.weed && !bed.crop && rng.next() < WEED_EMPTY_CHANCE) {
      bed.weed = true;
      summary.weeds += 1;
    } else if (!bed.weed && bed.crop && !isDamp(bed) && rng.next() < WEED_DRY_CHANCE) {
      bed.weed = true;
      summary.weeds += 1;
    }
  });
  // Crows land on ripe beds.
  if (rng.next() < CROW_CHANCE) {
    const ripe = state.beds.map((b, i) => (b.crop && isRipe(b.crop) && !b.crow ? i : -1)).filter((i) => i >= 0);
    if (ripe.length > 0) {
      const pick = ripe[rng.int(ripe.length)];
      state.beds[pick].crow = true;
      summary.crows += 1;
      soundCaw();
    }
  }
  state.day += 1;
  state.basket = Object.fromEntries(CROP_ORDER.map((id) => [id, 0]));
  if (state.day > SEASON_DAYS) {
    state.seasonOver = true;
    state.day = SEASON_DAYS;
  }
  state.summary = summary;
  state.mina.waterT = -1;
  soundDawn();
  return summary;
}
