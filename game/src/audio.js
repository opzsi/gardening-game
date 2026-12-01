// Tiny WebAudio synth only, no audio files. Every sound is generated in code.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const audio = ensureAudio();
  if (!audio) return;
  const t0 = audio.currentTime + when;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Soft plip when a seed goes in. */
export function soundPlant() {
  tone(520, 0.09, 'sine', 0.16, 0, 340);
}

/** Patter of droplets while watering. */
export function soundWater() {
  for (let i = 0; i < 5; i += 1) tone(900 + i * 90, 0.05, 'sine', 0.09, i * 0.055, 620);
}

/** Pop and a coin chime on harvest. */
export function soundHarvest() {
  tone(300, 0.07, 'triangle', 0.2, 0, 620);
  tone(880, 0.12, 'sine', 0.16, 0.06);
  tone(1318, 0.16, 'sine', 0.14, 0.14);
}

/** A crow's caw. */
export function soundCaw() {
  tone(620, 0.14, 'sawtooth', 0.08, 0, 380);
  tone(560, 0.12, 'sawtooth', 0.07, 0.15, 340);
}

/** Gentle chime at dawn. */
export function soundDawn() {
  tone(523, 0.22, 'sine', 0.12);
  tone(659, 0.22, 'sine', 0.12, 0.12);
  tone(784, 0.34, 'sine', 0.12, 0.24);
}

/** Dry rustle when a weed is pulled. */
export function soundWeed() {
  tone(240, 0.1, 'triangle', 0.12, 0, 140);
}

/** Low thud when a crop withers overnight. */
export function soundWither() {
  tone(180, 0.25, 'triangle', 0.1, 0, 90);
}
