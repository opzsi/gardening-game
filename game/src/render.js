// Render: beds, plants, gardener, HUD and calendar strip. One warm palette for the
// whole game, HUD included. Plain canvas shapes only.
import { BED, COMPOST, CROP_ORDER, CROPS, GARDEN, PALETTE, SEASON_DAYS, STALL, VIEW } from './config.js';
import { growthStage, isRipe, stageName, STAGE } from './crops.js';
import { soilKind } from './soil.js';
import { bedRect } from './garden.js';
import { basketCount, seasonCount } from './economy.js';
import { seasonLabel, seasonLines, summaryLines } from './calendar.js';
import { END_DAY_BUTTON, MUTE_BUTTON, PACKET, BASKET } from './input.js';
import { crowSpot } from './pests.js';

const SOIL_COLORS = { dry: PALETTE.soilDry, damp: PALETTE.soilDamp, compost: PALETTE.soilCompost };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A low sun, warming the sky. (The sky shows only in the strip under the HUD,
  // so the sun sits there, not behind the HUD bar.)
  ctx.fillStyle = '#F8D47A';
  ellipse(ctx, 1150, 82, 10, 10);
}

function drawGrass(ctx) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, GARDEN.y, VIEW.width, VIEW.height - GARDEN.y);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const x = 30 + ((i * 173) % 1220);
    const y = GARDEN.y + 20 + ((i * 97) % 600);
    ctx.fillRect(x, y, 14, 3);
  }
}

function drawFence(ctx) {
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 6;
  ctx.strokeRect(GARDEN.x, GARDEN.y, GARDEN.width, GARDEN.height);
  ctx.fillStyle = PALETTE.fenceLight;
  for (let x = GARDEN.x; x <= GARDEN.x + GARDEN.width; x += 60) {
    ctx.fillRect(x - 3, GARDEN.y - 14, 6, 22);
    ctx.fillRect(x - 3, GARDEN.y + GARDEN.height - 8, 6, 22);
  }
  // Fence post with a crow on it, top right corner.
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(GARDEN.x + GARDEN.width - 46, GARDEN.y - 26, 10, 34);
}

function drawCrow(ctx, x, y, flying) {
  ctx.save();
  ctx.translate(x, y);
  if (flying) ctx.rotate(-0.25);
  ctx.fillStyle = '#2B2B2B';
  ellipse(ctx, 0, 0, 16, 11); // body
  ellipse(ctx, 13, -9, 8, 7); // head
  ctx.fillStyle = '#E8A33D';
  ctx.beginPath();
  ctx.moveTo(20, -11);
  ctx.lineTo(30, -8);
  ctx.lineTo(20, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1A1A1A';
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-22, -16);
  ctx.lineTo(-18, 2);
  ctx.closePath();
  ctx.fill(); // wing
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.lineTo(-26, 12);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill(); // tail
  ctx.fillStyle = '#FFF';
  ctx.beginPath();
  ctx.arc(15, -11, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (flying) {
    ctx.strokeStyle = 'rgba(59, 47, 35, 0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 30 - i * 8, y + 8 + i * 6);
      ctx.lineTo(x - 18 - i * 8, y + 8 + i * 6);
      ctx.stroke();
    }
  }
}

function drawPlant(ctx, crop, cx, baseY) {
  const def = CROPS[crop.id];
  const stage = growthStage(crop);
  const ripe = stage === STAGE.RIPE;
  if (stage === STAGE.SEED) {
    ctx.fillStyle = '#6B4A2B';
    for (let i = -1; i <= 1; i += 1) ellipse(ctx, cx + i * 22, baseY - 4, 4, 4);
    ctx.strokeStyle = '#6B4A2B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, baseY - 2, 26, Math.PI, 0);
    ctx.stroke();
    return;
  }
  if (stage === STAGE.SPROUT) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 16);
    ctx.stroke();
    leaf(ctx, cx - 8, baseY - 18, 9, def.leaf, -0.5);
    leaf(ctx, cx + 8, baseY - 18, 9, def.leaf, 0.5);
    return;
  }
  // Leaves: a bushy crown, bigger with every stage.
  const size = stage === STAGE.LEAVES ? 13 : stage === STAGE.FRUIT ? 16 : 19;
  leaf(ctx, cx - 16, baseY - 14, size, def.leaf, -0.6);
  leaf(ctx, cx + 16, baseY - 14, size, def.leaf, 0.6);
  leaf(ctx, cx, baseY - 24, size + 2, PALETTE.leafDark, 0);
  leaf(ctx, cx - 7, baseY - 30, size - 2, def.leaf, -0.3);
  leaf(ctx, cx + 7, baseY - 30, size - 2, def.leaf, 0.3);
  if (stage === STAGE.FRUIT) {
    ctx.fillStyle = '#8FAE6E';
    ellipse(ctx, cx - 10, baseY - 10, 6, 6);
    ellipse(ctx, cx + 12, baseY - 12, 6, 6);
    ellipse(ctx, cx, baseY - 6, 5, 5);
    return;
  }
  if (ripe) drawRipeFruit(ctx, crop, cx, baseY);
}

function drawRipeFruit(ctx, crop, cx, baseY) {
  const def = CROPS[crop.id];
  ctx.fillStyle = def.fruit;
  if (crop.id === 'radish') {
    ellipse(ctx, cx - 14, baseY - 6, 9, 9);
    ellipse(ctx, cx + 14, baseY - 6, 9, 9);
    ellipse(ctx, cx, baseY - 4, 10, 10);
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 16, baseY - 8);
    ctx.lineTo(cx - 8, baseY + 4);
    ctx.lineTo(cx - 2, baseY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 2, baseY - 8);
    ctx.lineTo(cx + 10, baseY + 4);
    ctx.lineTo(cx + 18, baseY - 8);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    ellipse(ctx, cx - 13, baseY - 10, 9, 9);
    ellipse(ctx, cx + 13, baseY - 10, 9, 9);
    ellipse(ctx, cx, baseY - 16, 10, 10);
  } else if (crop.id === 'pumpkin') {
    ellipse(ctx, cx, baseY - 16, 26, 22);
    ctx.strokeStyle = '#C05A1E';
    ctx.lineWidth = 2;
    for (const off of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + off, baseY - 16, 6, 20, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
  } else if (crop.id === 'moonmelon') {
    ellipse(ctx, cx, baseY - 16, 24, 22);
    ctx.strokeStyle = '#5E8A6B';
    ctx.lineWidth = 3;
    for (const off of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(cx + off, baseY - 36);
      ctx.quadraticCurveTo(cx + off + 4, baseY - 16, cx + off, baseY + 4);
      ctx.stroke();
    }
    // A gold star on the season's prize.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx, baseY - 16, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ripe sparkle.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ellipse(ctx, cx + 20, baseY - 34, 2, 2);
  ellipse(ctx, cx - 22, baseY - 28, 2, 2);
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const r = bedRect(index);
  // Raised wooden edge.
  ctx.fillStyle = PALETTE.bedWood;
  rr(ctx, r.x - 4, r.y - 4, r.width + 8, r.height + 8, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWoodDark;
  rr(ctx, r.x - 4, r.y + r.height - 12, r.width + 8, 10, 5);
  ctx.fill();
  // Soil: dry pale, damp dark, or rich composted earth.
  ctx.fillStyle = SOIL_COLORS[soilKind(bed)];
  rr(ctx, r.x, r.y, r.width, r.height, 6);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (i * r.height) / 4);
    ctx.lineTo(r.x + r.width - 10, r.y + (i * r.height) / 4);
    ctx.stroke();
  }
  const cx = r.x + r.width / 2;
  const baseY = r.y + r.height - 18;
  if (bed.withered && bed.crop) {
    ctx.strokeStyle = '#7A5A33';
    ctx.lineWidth = 3;
    for (const off of [-20, 0, 20]) {
      ctx.beginPath();
      ctx.moveTo(cx + off, baseY);
      ctx.quadraticCurveTo(cx + off + 6, baseY - 14, cx + off - 4, baseY - 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#3B2F23';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('withered, click to clear', cx, r.y + 18);
    return;
  }
  if (bed.crop) drawPlant(ctx, bed.crop, cx, baseY);
  if (bed.weed) {
    ctx.strokeStyle = '#4E7A3A';
    ctx.lineWidth = 3;
    const wx = r.x + 26;
    const wy = r.y + r.height - 8;
    for (const [dx, h] of [[-8, 26], [0, 34], [8, 24]]) {
      ctx.beginPath();
      ctx.moveTo(wx + dx, wy);
      ctx.lineTo(wx + dx + 3, wy - h);
      ctx.stroke();
    }
    ctx.fillStyle = '#3B2F23';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('weed', wx + 14, wy - 20);
  }
  if (bed.crop && bed.crop.id === 'pumpkin' && !isRipe(bed.crop) && bed.moisture < 30) {
    ctx.fillStyle = PALETTE.water;
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('thirsty!', cx, r.y + 18);
  }
  if (bed.crop && isRipe(bed.crop) && !bed.crow) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ripe, click to harvest', cx, r.y + 18);
  }
  if (bed.crow) {
    const spot = crowSpot(index);
    drawCrow(ctx, spot.x, spot.y, false);
    ctx.fillStyle = '#3B2F23';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('crow! click to shoo', cx, r.y + r.height - 4);
  }
}

function drawStall(ctx, state) {
  const s = STALL;
  ctx.fillStyle = '#FFF6E0';
  rr(ctx, s.x, s.y, s.width, s.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, s.x, s.y, s.width, s.height, 10);
  ctx.stroke();
  // Striped awning.
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.terracotta : PALETTE.cream;
    ctx.fillRect(s.x + 8 + i * 38, s.y + 8, 38, 26);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED STALL', s.x + s.width / 2, s.y + 58);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Click a packet below to buy', s.x + s.width / 2, s.y + 78);
  ctx.fillText('a seed. Keys 1-5 pick one.', s.x + s.width / 2, s.y + 96);
  // Seed sacks.
  const sackColors = ['#D94F3D', '#E67E22', '#C0392B', '#E67E22', '#BFE3D0'];
  CROP_ORDER.forEach((id, i) => {
    const x = s.x + 34 + i * 48;
    const y = s.y + 132;
    ctx.fillStyle = sackColors[i];
    ellipse(ctx, x, y, 16, 20);
    ctx.fillStyle = '#FFF6E0';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText(String(state.seeds[id]), x, y + 5);
  });
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Trebuchet MS, sans-serif';
  ctx.fillText('seeds in hand', s.x + s.width / 2, s.y + 168);
}

function drawCompost(ctx, state) {
  const c = COMPOST;
  ctx.fillStyle = '#FFF6E0';
  rr(ctx, c.x, c.y, c.width, c.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, c.x, c.y, c.width, c.height, 10);
  ctx.stroke();
  // The heap: rich dark mound with flecks.
  ctx.fillStyle = '#5E4632';
  ctx.beginPath();
  ctx.moveTo(c.x + 30, c.y + 140);
  ctx.quadraticCurveTo(c.x + 140, c.y + 30, c.x + 250, c.y + 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7A9B6D';
  ellipse(ctx, c.x + 100, c.y + 80, 5, 4);
  ellipse(ctx, c.x + 170, c.y + 70, 5, 4);
  ellipse(ctx, c.x + 140, c.y + 100, 4, 3);
  ctx.fillStyle = '#D9B98A';
  ellipse(ctx, c.x + 120, c.y + 110, 4, 3);
  ellipse(ctx, c.x + 185, c.y + 105, 4, 3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMPOST HEAP', c.x + c.width / 2, c.y + 28);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Click the heap, then an empty bed', c.x + c.width / 2, c.y + 48);
  ctx.fillText('to enrich it (5 coins). Rich soil', c.x + c.width / 2, c.y + 66);
  ctx.fillText('holds water and grows faster.', c.x + c.width / 2, c.y + 84);
  if (state.tool === 'compost') {
    ctx.fillStyle = PALETTE.terracotta;
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText('Compost picked up, click a bed!', c.x + c.width / 2, c.y + 168);
  }
}

function drawMina(ctx, state) {
  const m = state.mina;
  const bob = m.walking ? Math.sin(Date.now() / 90) * 2 : 0;
  const x = m.x;
  const y = m.y + bob;
  const watering = m.waterT >= 0;
  const S = 1.35; // Mina reads small against the beds at 1:1, so draw her bigger.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(S, S);
  // Legs.
  ctx.fillStyle = '#6B4A2B';
  ctx.fillRect(-9, 8, 7, 14);
  ctx.fillRect(2, 8, 7, 14);
  // Dress.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-13, -8);
  ctx.lineTo(13, -8);
  ctx.lineTo(17, 12);
  ctx.lineTo(-17, 12);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(-9, -6, 18, 16);
  // Arm and the watering can, always in hand.
  const canX = 20 * m.faceX;
  ctx.strokeStyle = '#E8B98A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8 * m.faceX, -4);
  ctx.lineTo(canX, 0);
  ctx.stroke();
  ctx.fillStyle = '#7A9B8A';
  ctx.fillRect(canX - 10, -8, 20, 14);
  ctx.fillStyle = '#5E7A6E';
  ctx.fillRect(canX - 13, -10, 5, 6);
  // Spout, tilted down while watering.
  ctx.strokeStyle = '#5E7A6E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(canX + (m.faceX > 0 ? 10 : -10), -2);
  ctx.lineTo(canX + (m.faceX > 0 ? 22 : -22), watering ? 8 : 2);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#E8B98A';
  ellipse(ctx, 0, -18, 10, 10);
  ctx.fillStyle = '#E8C96A';
  ellipse(ctx, 0, -24, 18, 6);
  ctx.beginPath();
  ctx.arc(0, -26, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(-10, -27, 20, 3);
  // Droplets while watering: an arc from the can tip toward the bed being watered,
  // drawn in Mina's own coordinates so they land on the right bed.
  if (watering) {
    ctx.fillStyle = PALETTE.water;
    const bed = state.beds[m.waterBed];
    if (bed) {
      const r = bedRect(m.waterBed);
      // Target on the bed's near edge, in Mina's local coordinates.
      const tx = (r.x + r.width / 2 - x) / S;
      const ty = (r.y + r.height - 14 - y) / S;
      const canTipX = 20 * m.faceX + (m.faceX > 0 ? 22 : -22);
      const canTipY = 8;
      for (let i = 0; i < 6; i += 1) {
        const p = ((m.waterT * 1.6 + i * 0.17) % 1);
        const dx = canTipX + (tx - canTipX) * p;
        const dy = canTipY + (ty - canTipY) * p - Math.sin(p * Math.PI) * 10;
        ellipse(ctx, dx, dy, 3, 4);
      }
      ctx.fillStyle = 'rgba(127, 179, 213, 0.7)';
      ellipse(ctx, tx, ty, 12, 4);
      ellipse(ctx, tx - 16, ty + 2, 7, 3);
      ellipse(ctx, tx + 16, ty + 2, 7, 3);
    }
  }
  ctx.restore();
}

function drawEffects(ctx, state) {
  state.effects.forEach((e) => {
    if (e.t < 0) return;
    const p = Math.min(1, e.t / 0.9);
    if (e.type === 'puff') {
      ctx.fillStyle = `rgba(217, 185, 138, ${0.8 * (1 - p)})`;
      ellipse(ctx, e.x, e.y, 8 + p * 22, 5 + p * 10);
    } else if (e.type === 'drop') {
      ctx.fillStyle = PALETTE.water;
      ellipse(ctx, e.x, e.y + p * 26, 3, 5);
    } else if (e.type === 'coin') {
      ctx.font = 'bold 22px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF8E7';
      ctx.strokeText(e.text, e.x, e.y - p * 34);
      ctx.fillStyle = '#8A6B12';
      ctx.fillText(e.text, e.x, e.y - p * 34);
    } else if (e.type === 'shoo') {
      ctx.fillStyle = PALETTE.terracotta;
      ctx.font = 'bold 18px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(e.text, e.x, e.y - p * 26);
    }
  });
}

function drawTopHud(ctx, state) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, VIEW.width, 72);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 70, VIEW.width, 2);
  // Title.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Goldenrow Garden', 24, 32);
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(seasonLabel(state.day), 24, 54);
  // Calendar strip: 10 days, current lit, last day flagged.
  const cell = 34;
  const gap = 4;
  const total = SEASON_DAYS * cell + (SEASON_DAYS - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  const y = 19;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const x = startX + (d - 1) * (cell + gap);
    const current = d === state.day;
    const past = d < state.day;
    ctx.fillStyle = current ? PALETTE.gold : past ? '#E8D9B8' : '#FFF';
    rr(ctx, x, y, cell, cell, 6);
    ctx.fill();
    ctx.strokeStyle = current ? '#8A6B12' : PALETTE.hudEdge;
    ctx.lineWidth = current ? 2.5 : 1.5;
    rr(ctx, x, y, cell, cell, 6);
    ctx.stroke();
    ctx.fillStyle = current ? '#3B2F23' : PALETTE.inkSoft;
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cell / 2, y + 23);
    if (d === SEASON_DAYS) {
      ctx.fillStyle = PALETTE.terracotta;
      ctx.font = 'bold 9px Trebuchet MS, sans-serif';
      ctx.fillText('END', x + cell / 2, y - 6);
    }
  }
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('season', startX + total / 2, y + cell + 14);
  // Coins.
  ctx.fillStyle = PALETTE.gold;
  ellipse(ctx, 940, 36, 13, 13);
  ctx.fillStyle = '#8A6B12';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.fillText('$', 940, 41);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(state.coins), 960, 44);
  // Mute button.
  ctx.fillStyle = '#FFF';
  rr(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.width, MUTE_BUTTON.height, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'X' : 'S', MUTE_BUTTON.x + 20, MUTE_BUTTON.y + 29);
  // End Day button.
  ctx.fillStyle = PALETTE.teal;
  rr(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.width, END_DAY_BUTTON.height, 8);
  ctx.fill();
  ctx.fillStyle = '#FFF';
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.fillText('End Day  (Space)', END_DAY_BUTTON.x + 70, END_DAY_BUTTON.y + 29);
  // Hint line under the bar.
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillText('Click a bed to plant, water or harvest  |  Keys 1-5 pick a seed  |  Click a crow to shoo it, a weed to pull it', VIEW.width / 2, 88);
}

function drawBottomHud(ctx, state) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 596, VIEW.width, 124);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 596, VIEW.width, 2);
  // Seed packets.
  CROP_ORDER.forEach((id, i) => {
    const def = CROPS[id];
    const x = PACKET.x + i * (PACKET.width + PACKET.gap);
    const y = PACKET.y;
    const selected = state.selectedSeed === id && state.tool === 'seed';
    ctx.fillStyle = selected ? '#FFF3D0' : '#FFF';
    rr(ctx, x, y, PACKET.width, PACKET.height, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.hudEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, PACKET.width, PACKET.height, 8);
    ctx.stroke();
    ctx.fillStyle = def.fruit;
    ellipse(ctx, x + 24, y + 24, 11, 11);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(def.name, x + 42, y + 22);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px Trebuchet MS, sans-serif';
    ctx.fillText(`${def.key}  ${def.blurb}`, x + 10, y + 44);
    ctx.fillText(`${def.days} day${def.days > 1 ? 's' : ''} to ripe`, x + 10, y + 60);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText(`x${state.seeds[id]} seeds`, x + 10, y + 80);
    ctx.fillStyle = state.coins >= def.cost ? PALETTE.teal : PALETTE.inkSoft;
    ctx.textAlign = 'right';
    ctx.fillText(`buy ${def.cost}c`, x + PACKET.width - 10, y + 80);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px Trebuchet MS, sans-serif';
    ctx.fillText(`sells ${def.sell}c`, x + 10, y + 94);
  });
  // Harvest basket.
  ctx.fillStyle = '#FFF';
  rr(ctx, BASKET.x, BASKET.y, BASKET.width, BASKET.height, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, BASKET.x, BASKET.y, BASKET.width, BASKET.height, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText("Today's harvest basket", BASKET.x + 14, BASKET.y + 22);
  const count = basketCount(state);
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  if (count === 0) {
    ctx.fillText('Empty, harvest a ripe crop to fill it.', BASKET.x + 14, BASKET.y + 48);
  } else {
    const parts = CROP_ORDER.filter((id) => state.basket[id] > 0).map((id) => `${state.basket[id]} ${CROPS[id].name.toLowerCase()}`);
    ctx.fillText(parts.join('  •  '), BASKET.x + 14, BASKET.y + 48);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`Season so far: ${seasonCount(state)} crops, ${state.coinsEarned} coins earned`, BASKET.x + 14, BASKET.y + 72);
  if (state.messageT > 0 && state.message) {
    ctx.fillStyle = PALETTE.terracotta;
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText(state.message, BASKET.x + 14, BASKET.y + 92);
  }
}

function drawSummary(ctx, state) {
  const lines = state.seasonOver ? seasonLines(state) : summaryLines(state.summary);
  const title = state.seasonOver ? 'Season complete!' : `Morning of day ${state.day}`;
  const sub = state.seasonOver ? 'The season is over. Mina hangs up her watering can.' : 'Overnight in the garden';
  const w = 560;
  const h = 110 + lines.length * 24;
  // The season shot keeps the summary in a corner so the crow on the last pumpkin
  // stays visible; any other morning shows it centred.
  const x = state.summaryPos === 'corner' ? 60 : (VIEW.width - w) / 2;
  const y = state.summaryPos === 'corner' ? 330 : (VIEW.height - h) / 2;
  const cx = x + w / 2;
  ctx.fillStyle = 'rgba(59, 47, 35, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.cream;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, cx, y + 42);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillText(sub, cx, y + 66);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Trebuchet MS, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, y + 96 + i * 24);
  });
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 14px Trebuchet MS, sans-serif';
  ctx.fillText(state.seasonOver ? 'Press R to play the season again' : 'Click or press Space to start the day', cx, y + h - 18);
}

export function render(ctx, state) {
  drawSky(ctx);
  drawGrass(ctx);
  drawFence(ctx);
  for (let i = 0; i < state.beds.length; i += 1) drawBed(ctx, state, i);
  // A crow watches from the fence post, top right corner, below the HUD bar.
  drawCrow(ctx, GARDEN.x + GARDEN.width - 41, GARDEN.y - 10, false);
  drawStall(ctx, state);
  drawCompost(ctx, state);
  drawMina(ctx, state);
  drawEffects(ctx, state);
  drawTopHud(ctx, state);
  drawBottomHud(ctx, state);
  if (state.summary || state.seasonOver) drawSummary(ctx, state);
}
