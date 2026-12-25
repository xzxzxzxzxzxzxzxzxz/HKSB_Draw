import { getHalfKey, getRerollLimitTotal, getSlotTeam } from './bpState.js';

export function getInitiatorTeam(state, slot) {
  const slotTeam = getSlotTeam(state, slot);
  if (state.phase === 'rerollSelf') return slotTeam;
  if (state.phase === 'rerollOpponent') {
    return slotTeam === 'home' ? 'away' : 'home';
  }
  return slotTeam;
}

export function canReroll(state, slot) {
  if (state.phase !== 'rerollSelf' && state.phase !== 'rerollOpponent') {
    return { ok: false, reason: '当前不在重抽阶段' };
  }
  if (!state.slots[slot]?.role) {
    return { ok: false, reason: '该位置尚未抽取角色' };
  }

  const initiator = getInitiatorTeam(state, slot);
  const record = state.rerolls[initiator];
  const totalLimit = getRerollLimitTotal(state, initiator);
  const halfKey = getHalfKey(state);

  if (record.totalUsed >= totalLimit) {
    return { ok: false, reason: '该队整场重抽次数已用完' };
  }
  if ((record.halfUsed[halfKey] || 0) >= 1) {
    return { ok: false, reason: '该队本半场重抽次数已用完' };
  }

  return { ok: true, initiator };
}

export function markRerollUsed(state, team) {
  const record = state.rerolls[team];
  const halfKey = getHalfKey(state);
  record.totalUsed += 1;
  record.halfUsed[halfKey] = (record.halfUsed[halfKey] || 0) + 1;
}