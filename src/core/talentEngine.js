import { TALENT_POOLS } from '../data/talents.js';
import { weightedPick } from './probability.js';

export function drawTalentCombo(faction) {
  const pool = TALENT_POOLS[faction];
  if (!pool || !pool.combos.length) return [];
  const picked = weightedPick(pool.combos, (c) => c.weight ?? 1);
  return picked ? [...picked.ids] : [];
}