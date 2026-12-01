// Goldenrow Garden: the game loop and state. A season of 10 days in a tidy garden:
// plant, water, harvest, shoo crows, pull weeds, and bet on the big season-end payoff.
import { CROP_ORDER, CROPS, VIEW } from './config.js';
import { makeRng } from './random.js';
import { bedAction, endDay, newGarden } from './garden.js';
import { moveMina, updateMina } from './player.js';
import { buySeed, canAfford } from './economy.js';
import { hitTest, keyDown, keyUp, makeKeys, moveVector, toLogical } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, setMuted, soundCaw, soundHarvest, soundPlant, soundWater, soundWeed } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');
const rng = makeRng(seed * 7919 + 13);
let state = newGarden();
const keys = makeKeys();

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function flash(message) {
  state.message = message;
  state.messageT = 4;
  setStatus(message);
}

function doEndDay() {
  if (state.seasonOver) return;
  endDay(state, rng);
  setStatus(state.seasonOver ? 'Season complete.' : `Morning of day ${state.day}.`);
}

/** One click: dismiss a summary, press a button, buy a seed, or work a bed. */
function onClick(x, y) {
  ensureAudio();
  if (state.summary || state.seasonOver) {
    state.summary = null;
    return;
  }
  const hit = hitTest(state, x, y);
  if (hit.kind === 'endday') {
    doEndDay();
    return;
  }
  if (hit.kind === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (hit.kind === 'packet') {
    const id = CROP_ORDER[hit.index];
    if (state.seeds[id] !== undefined) {
      state.selectedSeed = id;
      state.tool = 'seed';
      if (buySeed(state, id)) flash(`Bought a ${CROPS[id].name.toLowerCase()} seed.`);
      else if (!canAfford(state, id)) flash(`Not enough coins for a ${CROPS[id].name.toLowerCase()} seed.`);
    }
    return;
  }
  if (hit.kind === 'compost') {
    state.tool = state.tool === 'compost' ? 'seed' : 'compost';
    flash(state.tool === 'compost' ? 'Compost picked up, click an empty bed.' : 'Compost put back.');
    return;
  }
  if (hit.kind === 'stall') {
    flash('The stall sells seeds: click a packet below to buy one.');
    return;
  }
  if (hit.kind === 'crow' || hit.kind === 'bed') {
    const result = bedAction(state, hit.index);
    if (result === 'plant') soundPlant();
    else if (result === 'water') soundWater();
    else if (result === 'harvest') soundHarvest();
    else if (result === 'weed') soundWeed();
    else if (result === 'shoo') soundCaw();
    else if (result === 'noseed') flash(`No ${CROPS[state.selectedSeed].name.toLowerCase()} seeds left, click a packet to buy.`);
    else if (result === 'compost') flash('Bed enriched with compost.');
    return;
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(canvas, event);
  onClick(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  ensureAudio();
  keyDown(keys, event.code);
  if (event.code === 'Space') {
    if (state.summary || state.seasonOver) state.summary = null;
    else doEndDay();
  }
  if (event.code === 'KeyM') {
    state.muted = !state.muted;
    setMuted(state.muted);
  }
  if (event.code === 'KeyR' && state.seasonOver) {
    state = newGarden();
    setStatus('A new season begins.');
  }
  const seedIndex = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(event.code);
  if (seedIndex >= 0) {
    state.selectedSeed = CROP_ORDER[seedIndex];
    state.tool = 'seed';
  }
});
window.addEventListener('keyup', (event) => keyUp(keys, event.code));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const v = moveVector(keys);
  if (v.dx !== 0 || v.dy !== 0) moveMina(state, v.dx, v.dy, dt);
  else state.mina.walking = false;
  updateMina(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}

// A shot scene draws once, frozen, so the screenshot is deterministic.
if (shot) {
  stageShot(shot, state);
  render(ctx, state);
  window.__shotReady = true;
} else {
  setStatus('Goldenrow Garden: plant, water, harvest. Day 1 of 10.');
  requestAnimationFrame(frame);
}

// Hooks for play-testing: the live state, and a way to click and press keys from a test.
window.__errors = [];
window.addEventListener('error', (event) => window.__errors.push(String(event.message)));
window.__garden = {
  state: () => state,
  click: (x, y) => onClick(x, y),
  endDay: () => doEndDay(),
  restart: () => {
    state = newGarden();
  },
};
