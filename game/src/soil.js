// Soil: moisture, compost and withering. Water and soil carry between days: moisture
// drains a little overnight and a watered bed stays damp into the next day.
import { DAMP_AT, MOISTURE_DRAIN, MOISTURE_DRAIN_COMPOST, WITHER_DRY_DAYS } from './config.js';

export function isDamp(bed) {
  return bed.moisture >= DAMP_AT;
}

export function soilKind(bed) {
  if (bed.composted) return 'compost';
  return isDamp(bed) ? 'damp' : 'dry';
}

/** Overnight moisture drain; composted soil holds water longer. */
export function drainOvernight(bed) {
  const drain = bed.composted ? MOISTURE_DRAIN_COMPOST : MOISTURE_DRAIN;
  bed.moisture = Math.max(0, bed.moisture - drain);
  if (bed.crop && !isDamp(bed)) bed.dryDays += 1;
  else bed.dryDays = 0;
}

/** A planted crop withers after two dry days running. */
export function withersTonight(bed) {
  return bed.crop && !bed.withered && bed.dryDays >= WITHER_DRY_DAYS;
}
