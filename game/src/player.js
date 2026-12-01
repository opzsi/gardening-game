// Mina, the gardener: a small gardener in a straw hat with a watering can in hand.
// She walks the beds with WASD or the arrow keys.
import { BED, GARDEN } from './config.js';
import { bedRect } from './garden.js';

export const MINA_SPEED = 260;
const MINA_W = 46;
const MINA_H = 62;

/** Move Mina, blocked by bed edges so she walks the paths, not through the crops. */
export function moveMina(state, dx, dy, dt) {
  const mina = state.mina;
  const nx = mina.x + dx * MINA_SPEED * dt;
  const ny = mina.y + dy * MINA_SPEED * dt;
  const insideBed = (x, y) => {
    for (let i = 0; i < BED.cols * BED.rows; i += 1) {
      const r = bedRect(i);
      if (x > r.x - 8 && x < r.x + r.width + 8 && y > r.y - 6 && y < r.y + r.height + 8) return true;
    }
    return false;
  };
  const cx = Math.max(GARDEN.x + 20, Math.min(GARDEN.x + GARDEN.width - 20, nx));
  const cy = Math.max(GARDEN.y + 24, Math.min(GARDEN.y + GARDEN.height - 10, ny));
  if (!insideBed(cx, mina.y)) mina.x = cx;
  if (!insideBed(mina.x, cy)) mina.y = cy;
  mina.walking = dx !== 0 || dy !== 0;
  if (dx !== 0) mina.dir = dx > 0 ? 1 : -1;
  if (dx !== 0 || dy !== 0) mina.faceX = dx !== 0 ? (dx > 0 ? 1 : -1) : mina.faceX;
}

/** The watering animation runs for a moment after a bed is watered. */
export function updateMina(state, dt) {
  if (state.mina.waterT >= 0) {
    state.mina.waterT += dt;
    if (state.mina.waterT > 0.9) {
      state.mina.waterT = -1;
      state.mina.waterBed = -1;
    }
  }
  state.effects = state.effects.filter((e) => {
    e.t += dt;
    return e.t < 1.4;
  });
  if (state.messageT > 0) state.messageT -= dt;
}

export function minaSize() {
  return { width: MINA_W, height: MINA_H };
}
