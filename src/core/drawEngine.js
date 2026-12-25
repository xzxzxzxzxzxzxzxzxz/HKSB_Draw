import { SURVIVORS } from '../data/survivors.js';
import { HUNTERS } from '../data/hunters.js';
import { getAllUsedInPool } from './globalBan.js';
import {
  getAllSlots,
  getSlotFaction,
  getSlotPoolKey
} from './bpState.js';
import { weightedPick } from './probability.js';
import { drawTalentCombo } from './talentEngine.js';

export function getLegalRoles(state, slot) {
  const faction = getSlotFaction(slot);
  const poolKey = getSlotPoolKey(state, slot);
  const banned = getAllUsedInPool(state, poolKey);

  // 同一当前阵容四个求生者不得重复；排除当前槽位自己，使重抽可抽回原角色
  const lineupUsed = new Set();
  if (faction === 'sur') {
    for (const s of getAllSlots()) {
      if (s === slot) continue;
      if (getSlotFaction(s) !== 'sur') continue;
      const role = state.slots[s]?.role;
      if (role) lineupUsed.add(role);
    }
  }

  const base = faction === 'sur' ? SURVIVORS : HUNTERS;
  return base.filter((item) => {
    if (banned.has(item.name)) return false;
    if (lineupUsed.has(item.name)) return false;
    return true;
  });
}

export function executeDraw(state, slot) {
  const faction = getSlotFaction(slot);
  const legal = getLegalRoles(state, slot);
  if (!legal.length) return { ok: false, reason: '合法角色池为空' };

  const picked = weightedPick(legal, (r) => r.weight ?? 1);
  state.slots[slot] = {
    role: picked.name,
    talentIds: drawTalentCombo(faction)
  };

  return { ok: true, slot, role: picked.name };
}

export function executeReroll(state, slot) {
  return executeDraw(state, slot);
}

export function executeManualRoleChange(state, slot, roleName) {
  const faction = getSlotFaction(slot);
  const legal = getLegalRoles(state, slot);
  const found = legal.find((r) => r.name === roleName);
  if (!found) return { ok: false, reason: '该角色不在合法池中' };

  state.slots[slot] = {
    role: roleName,
    talentIds: drawTalentCombo(faction)
  };
  return { ok: true, slot, role: roleName };
}