// Screenshot scenes behind ?shot=start|growth|harvest|season. Each one sets up the real
// game state for a day and a moment, so the frame is what playing really looks like,
// and the same name always gives the same frame.
import { CROP_ORDER } from './config.js';
import { bedRect } from './garden.js';

function setBed(state, index, cropId, growth, moisture, opts = {}) {
  const bed = state.beds[index];
  bed.crop = cropId ? { id: cropId, growth } : null;
  bed.moisture = moisture;
  bed.composted = opts.composted || false;
  bed.weed = opts.weed || false;
  bed.crow = opts.crow || false;
  bed.withered = opts.withered || false;
  bed.dryDays = opts.dryDays || 0;
}

function placeMina(state, bedIndex, waterBed = -1) {
  const r = bedRect(bedIndex);
  // Mina stands on the path just below the bed, off to one side so the bed's own
  // plant stays visible, head under the bed's edge, facing it.
  state.mina.x = r.x + r.width / 2 - 70;
  state.mina.y = r.y + r.height + 34;
  state.mina.faceX = 1;
  state.mina.dir = 1;
  if (waterBed >= 0) {
    state.mina.waterT = 0.35;
    state.mina.waterBed = waterBed;
  }
}

/**
 * Stage the named scene on a fresh state and return the screen to draw.
 * start: day 1, Mina mid-watering. growth: day 5, mixed stages and a crow on the fence.
 * harvest: day 9, ripe pumpkins and moonmelon, full basket. season: day 10, season tally.
 */
export function stageShot(name, state) {
  if (name === 'growth') {
    state.day = 5;
    state.coins = 47;
    state.coinsEarned = 62;
    state.seeds = { radish: 3, carrot: 2, tomato: 1, pumpkin: 1, moonmelon: 0 };
    state.basket = { radish: 0, carrot: 0, tomato: 2, pumpkin: 0, moonmelon: 0 };
    state.season = { radish: 6, carrot: 3, tomato: 2, pumpkin: 0, moonmelon: 0 };
    setBed(state, 0, 'radish', 1, 60);
    setBed(state, 1, 'carrot', 1.2, 55);
    setBed(state, 2, 'tomato', 3, 90);
    setBed(state, 3, 'pumpkin', 2.4, 15, { weed: true });
    setBed(state, 4, 'moonmelon', 1.4, 70);
    setBed(state, 5, 'carrot', 0.4, 40);
    setBed(state, 6, 'tomato', 2.2, 65);
    setBed(state, 7, 'pumpkin', 3.1, 80, { composted: true });
    setBed(state, 8, 'radish', 0.2, 30);
    setBed(state, 9, null, 0, 45, { composted: true });
    setBed(state, 10, null, 0, 20, { weed: true });
    setBed(state, 11, 'tomato', 1.6, 50);
    placeMina(state, 2);
    state.selectedSeed = 'tomato';
    return;
  }
  if (name === 'harvest') {
    state.day = 9;
    state.coins = 132;
    state.coinsEarned = 178;
    state.seeds = { radish: 4, carrot: 1, tomato: 0, pumpkin: 0, moonmelon: 0 };
    state.basket = { radish: 4, carrot: 2, tomato: 3, pumpkin: 2, moonmelon: 0 };
    state.season = { radish: 11, carrot: 6, tomato: 5, pumpkin: 2, moonmelon: 0 };
    setBed(state, 0, 'radish', 0, 70);
    setBed(state, 1, 'carrot', 2, 60);
    setBed(state, 2, 'tomato', 3, 85);
    setBed(state, 3, 'pumpkin', 5, 90);
    setBed(state, 4, 'moonmelon', 6.2, 75, { composted: true });
    setBed(state, 5, 'tomato', 2.6, 55);
    setBed(state, 6, 'moonmelon', 7, 88);
    setBed(state, 7, 'pumpkin', 5, 92);
    setBed(state, 8, 'radish', 1, 65);
    setBed(state, 9, null, 0, 40, { composted: true });
    setBed(state, 10, null, 0, 25, { weed: true });
    setBed(state, 11, 'carrot', 1.4, 50);
    placeMina(state, 3);
    state.effects.push({ type: 'coin', x: 801, y: 118, t: 0.3, text: '+30' });
    state.selectedSeed = 'radish';
    return;
  }
  if (name === 'season') {
    state.day = 10;
    state.coins = 214;
    state.coinsEarned = 214;
    state.seeds = { radish: 2, carrot: 1, tomato: 0, pumpkin: 0, moonmelon: 0 };
    state.basket = { radish: 3, carrot: 2, tomato: 2, pumpkin: 1, moonmelon: 1 };
    state.season = { radish: 14, carrot: 9, tomato: 7, pumpkin: 3, moonmelon: 1 };
    setBed(state, 0, 'radish', 1, 70);
    setBed(state, 1, 'carrot', 2, 65);
    setBed(state, 2, 'moonmelon', 7, 85);
    setBed(state, 3, 'pumpkin', 5, 90);
    setBed(state, 4, 'moonmelon', 7, 80, { composted: true });
    setBed(state, 5, 'tomato', 3, 60);
    setBed(state, 6, 'tomato', 3, 88);
    setBed(state, 7, 'pumpkin', 5, 92, { crow: true });
    setBed(state, 8, 'radish', 1, 65);
    setBed(state, 9, 'carrot', 2, 55, { composted: true });
    setBed(state, 10, 'tomato', 2.8, 70);
    setBed(state, 11, 'pumpkin', 4.6, 75);
    placeMina(state, 7);
    state.effects.push({ type: 'shoo', x: 820, y: 420, t: 0.3, text: 'Shoo!' });
    state.summary = { grew: ['radish', 'tomato'], ripened: ['moonmelon'], withered: [], weeds: 0, crows: 1, ate: [] };
    state.summaryPos = 'corner'; // keep the panel off the last pumpkin and its crow
    state.selectedSeed = 'pumpkin';
    return;
  }
  // start (and any other name): day 1, Mina mid-watering at a bed.
  state.day = 1;
  state.coins = 30;
  setBed(state, 0, 'radish', 0, 80);
  setBed(state, 1, 'radish', 0, 75);
  setBed(state, 2, null, 0, 45, { composted: true });
  setBed(state, 3, null, 0, 35);
  setBed(state, 4, 'carrot', 0.4, 70);
  setBed(state, 5, 'tomato', 0.6, 65);
  setBed(state, 6, null, 0, 40);
  setBed(state, 7, null, 0, 35);
  setBed(state, 8, null, 0, 30);
  setBed(state, 9, null, 0, 45, { composted: true });
  setBed(state, 10, null, 0, 35);
  setBed(state, 11, null, 0, 30);
  placeMina(state, 1, 1);
  state.selectedSeed = 'radish';
}

export const SHOT_NAMES = ['start', 'growth', 'harvest', 'season'];
