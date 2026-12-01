// Keyboard and mouse. WASD or arrows walk Mina, 1-5 pick a seed, Space ends the day,
// M mutes, R restarts a finished season. The mouse plants, waters and harvests.
import { COMPOST, HUD_BOTTOM, HUD_TOP, STALL, VIEW } from './config.js';
import { bedAt } from './garden.js';
import { crowAt } from './pests.js';

export const END_DAY_BUTTON = { x: 1110, y: 14, width: 140, height: 44 };
export const MUTE_BUTTON = { x: 1062, y: 14, width: 40, height: 44 };
export const PACKET = { x: 56, y: HUD_BOTTOM + 8, width: 148, height: 100, gap: 12 };
export const BASKET = { x: 880, y: HUD_BOTTOM + 8, width: 344, height: 100 };

export function packetAt(x, y) {
  for (let i = 0; i < 5; i += 1) {
    const px = PACKET.x + i * (PACKET.width + PACKET.gap);
    if (x >= px && x <= px + PACKET.width && y >= PACKET.y && y <= PACKET.y + PACKET.height) return i;
  }
  return -1;
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
}

/** Convert a pointer event on the canvas to logical 1280x720 coordinates. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/**
 * What a click at logical (x, y) hits: summary, end day, mute, packet, compost, stall
 * or a bed (with a crow on it). Returns { kind, index }.
 */
export function hitTest(state, x, y) {
  if (state.summary || state.seasonOver) return { kind: 'summary' };
  if (inside(x, y, END_DAY_BUTTON)) return { kind: 'endday' };
  if (inside(x, y, MUTE_BUTTON)) return { kind: 'mute' };
  const packet = packetAt(x, y);
  if (packet >= 0) return { kind: 'packet', index: packet };
  if (inside(x, y, COMPOST)) return { kind: 'compost' };
  if (inside(x, y, STALL)) return { kind: 'stall' };
  const crow = crowAt(state, x, y);
  if (crow >= 0) return { kind: 'crow', index: crow };
  const bed = bedAt(x, y);
  if (bed >= 0) return { kind: 'bed', index: bed };
  return { kind: 'none' };
}

/** Keys held down, for smooth walking. */
export function makeKeys() {
  return { up: false, down: false, left: false, right: false };
}

export function keyDown(keys, code) {
  if (code === 'KeyW' || code === 'ArrowUp') keys.up = true;
  if (code === 'KeyS' || code === 'ArrowDown') keys.down = true;
  if (code === 'KeyA' || code === 'ArrowLeft') keys.left = true;
  if (code === 'KeyD' || code === 'ArrowRight') keys.right = true;
}

export function keyUp(keys, code) {
  if (code === 'KeyW' || code === 'ArrowUp') keys.up = false;
  if (code === 'KeyS' || code === 'ArrowDown') keys.down = false;
  if (code === 'KeyA' || code === 'ArrowLeft') keys.left = false;
  if (code === 'KeyD' || code === 'ArrowRight') keys.right = false;
}

export function moveVector(keys) {
  const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  return { dx: dx / len, dy: dy / len };
}

export { HUD_TOP, HUD_BOTTOM };
