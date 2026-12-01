// Crop definitions, growth stages and ripening. A crop is planted on a bed and grows
// in fractions of a day; a weed on the bed halves the day's growth.
import { CROPS } from './config.js';

export const STAGE = { SEED: 0, SPROUT: 1, LEAVES: 2, FRUIT: 3, RIPE: 4 };

export function cropDef(id) {
  return CROPS[id];
}

/** Growth stage from days grown against the crop's days to ripen. */
export function growthStage(crop) {
  const def = cropDef(crop.id);
  const p = crop.growth / def.days;
  if (crop.growth >= def.days) return STAGE.RIPE;
  if (p >= 0.72) return STAGE.FRUIT;
  if (p >= 0.45) return STAGE.LEAVES;
  if (p >= 0.18) return STAGE.SPROUT;
  return STAGE.SEED;
}

export function isRipe(crop) {
  return crop && crop.growth >= cropDef(crop.id).days;
}

export function stageName(crop) {
  return ['seed', 'sprout', 'leaves', 'fruit', 'ripe'][growthStage(crop)];
}

/** How much one night of growth adds, in days. Weeds halve it. */
export function nightGrowth(bed) {
  if (!bed.crop) return 0;
  return bed.weed ? 0.5 : 1;
}

/** A pumpkin stalls when its bed is dry: it gains nothing that night. */
export function stallsTonight(bed) {
  return bed.crop && bed.crop.id === 'pumpkin' && bed.moisture < 30;
}
