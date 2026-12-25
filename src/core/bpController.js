import { state, getAllSlots } from './bpState.js';
import {
  executeDraw,
  executeReroll,
  executeManualRoleChange
} from './drawEngine.js';
import { canReroll, markRerollUsed } from './rerollEngine.js';
import {
  commitCurrentLineupToBans,
  editBanSlot
} from './globalBan.js';

function resetHalfSlots() {
  for (const slot of getAllSlots()) {
    state.slots[slot] = { role: null, talentIds: null };
  }
}

export function isAllSlotsFilled() {
  return getAllSlots().every((slot) => !!state.slots[slot]?.role);
}

export function initPreMatch({ bo, homeTeam, awayTeam }) {
  state.preMatch.bo = bo;
  state.preMatch.homeTeam = homeTeam;
  state.preMatch.awayTeam = awayTeam;
  state.preMatch.locked = true;

  state.current = { game: 1, half: 1, group: 'homeSur' };
  state.gameGroups = {};
  state.phase = 'draw';
  resetHalfSlots();
  return { ok: true };
}

export function switchSide() {
  if (state.current.half !== 1) return { ok: false, reason: '下半场不可切换阵营' };
  if (state.gameGroups[state.current.game]) {
    return { ok: false, reason: '本局阵营已锁定' };
  }

  state.current.group = state.current.group === 'homeSur' ? 'awaySur' : 'homeSur';
  resetHalfSlots();
  state.phase = 'draw';
  return { ok: true };
}

export function drawSlot(slot) {
  if (state.phase !== 'draw') return { ok: false, reason: '当前不在抽取阶段' };
  if (state.slots[slot]?.role) return { ok: false, reason: '该位置已抽取' };

  const res = executeDraw(state, slot);
  if (!res.ok) return res;

  if (isAllSlotsFilled()) {
    state.phase = 'rerollSelf';
  }
  return res;
}

export function rerollSlot(slot) {
  const check = canReroll(state, slot);
  if (!check.ok) return check;

  const res = executeReroll(state, slot);
  if (!res.ok) return res;

  markRerollUsed(state, check.initiator);
  return res;
}

export function skipSelfReroll() {
  if (state.phase !== 'rerollSelf') {
    return { ok: false, reason: '当前不在己方重抽阶段' };
  }
  state.phase = 'rerollOpponent';
  return { ok: true };
}

export function skipOpponentReroll() {
  if (state.phase !== 'rerollOpponent') {
    return { ok: false, reason: '当前不在对方重抽阶段' };
  }
  state.phase = 'confirm';
  return { ok: true };
}

export function confirmLineup() {
  if (!isAllSlotsFilled()) return { ok: false, reason: '请先抽完五个角色' };
  if (state.phase === 'draw') return { ok: false, reason: '尚未进入确认阶段' };

  commitCurrentLineupToBans(state);

  const { game, half, group } = state.current;

  if (half === 1) {
    state.gameGroups[game] = group;
    state.current.half = 2;
    state.current.group = group === 'homeSur' ? 'awaySur' : 'homeSur';
  } else {
    state.current.game = game + 1;
    state.current.half = 1;
    state.current.group = 'homeSur';
  }

  resetHalfSlots();
  state.phase = 'draw';
  return { ok: true };
}

export function updateBanSlot(poolKey, game, index, roleName) {
  const res = editBanSlot(state, poolKey, game, index, roleName);
  if (!res.ok) return res;

  if (res.resetSlots?.length) {
    state.phase = 'draw';
  }
  return res;
}

export function manualChangeSlot(slot, roleName) {
  const res = executeManualRoleChange(state, slot, roleName);
  if (!res.ok) return res;

  if (isAllSlotsFilled() && state.phase === 'draw') {
    state.phase = 'rerollSelf';
  }
  return res;
}