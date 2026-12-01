// Crows: they land on ripe beds and peck the crop; click one to shoo it before it eats
// the harvest. A crow left overnight eats the crop it sat on.
import { bedRect } from './garden.js';

/** The crow's beak point on its bed, for drawing and hit-testing. */
export function crowSpot(index) {
  const r = bedRect(index);
  return { x: r.x + r.width / 2, y: r.y + 18 };
}

/** The bed a screen point's crow sits on, or -1. */
export function crowAt(state, x, y) {
  for (let i = 0; i < state.beds.length; i += 1) {
    if (!state.beds[i].crow) continue;
    const spot = crowSpot(i);
    if (Math.abs(x - spot.x) < 34 && Math.abs(y - spot.y) < 30) return i;
  }
  return -1;
}

export function crowCount(state) {
  return state.beds.filter((b) => b.crow).length;
}
