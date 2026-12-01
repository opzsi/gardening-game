// The season calendar: one season of 10 days, shown as a strip across the top of the
// HUD with each day marked, the current day lit, and the season's end flagged.
import { CROP_ORDER, CROPS, SEASON_DAYS } from './config.js';

export function seasonLabel(day) {
  if (day >= SEASON_DAYS) return 'Last day';
  return `Day ${day} of ${SEASON_DAYS}`;
}

/** One line per morning-summary row: grew, ripened, withered, weeds, crows. */
export function summaryLines(summary) {
  const lines = [];
  const tally = (list) => {
    const counts = {};
    list.forEach((id) => {
      counts[id] = (counts[id] || 0) + 1;
    });
    return Object.entries(counts).map(([id, n]) => `${n} ${CROPS[id].name.toLowerCase()}${n > 1 ? 's' : ''}`);
  };
  if (summary.grew.length > 0) lines.push(`Grew: ${tally(summary.grew).join(', ')}`);
  if (summary.ripened.length > 0) lines.push(`Ripened: ${tally(summary.ripened).join(', ')}`);
  if (summary.withered.length > 0) lines.push(`Withered: ${tally(summary.withered).join(', ')}`);
  if (summary.ate.length > 0) lines.push(`Crows ate: ${tally(summary.ate).join(', ')}`);
  if (summary.weeds > 0) lines.push(`${summary.weeds} weed${summary.weeds > 1 ? 's' : ''} sprouted, click to pull`);
  if (summary.crows > 0) lines.push('A crow landed on a ripe bed, click it to shoo');
  if (lines.length === 0) lines.push('A quiet night. The garden waits for you.');
  return lines;
}

export function seasonLines(state) {
  const total = CROP_ORDER.reduce((sum, id) => sum + state.season[id], 0);
  const lines = [`Season harvest: ${total} crop${total === 1 ? '' : 's'}`];
  CROP_ORDER.forEach((id) => {
    if (state.season[id] > 0) lines.push(`${CROPS[id].name}: ${state.season[id]}`);
  });
  lines.push(`Coins earned: ${state.coinsEarned}`);
  lines.push(`Coins in hand: ${state.coins}`);
  return lines;
}
