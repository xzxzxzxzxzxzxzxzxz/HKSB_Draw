import { getAllSlots, getSlotPoolKey } from './bpState.js';

export function getGameBanList(state, poolKey, game) {
  const max = poolKey.endsWith('Sur') ? 4 : 1;
  const arr = state.globalBans[poolKey]?.[game] || [];
  return Array.from({ length: max }, (_, i) => arr[i] || null);
}

export function setGameBanList(state, poolKey, game, list) {
  if (!state.globalBans[poolKey]) state.globalBans[poolKey] = {};
  const max = poolKey.endsWith('Sur') ? 4 : 1;
  const normalized = Array.from({ length: max }, (_, i) => list?.[i] || null);
  state.globalBans[poolKey][game] = normalized;
}

export function getAllUsedInPool(state, poolKey) {
  const games = state.globalBans[poolKey] || {};
  const set = new Set();
  Object.values(games).forEach((arr) => {
    (arr || []).forEach((name) => {
      if (name) set.add(name);
    });
  });
  return set;
}

export function isBannedInPool(state, poolKey, roleName) {
  return getAllUsedInPool(state, poolKey).has(roleName);
}

export function commitCurrentLineupToBans(state) {
  const game = state.current.game;
  for (const slot of getAllSlots()) {
    const role = state.slots[slot]?.role;
    if (!role) continue;

    const poolKey = getSlotPoolKey(state, slot);
    const max = poolKey.endsWith('Sur') ? 4 : 1;
    const list = getGameBanList(state, poolKey, game);

    if (!list.includes(role)) {
      const emptyIdx = list.findIndex((v) => !v);
      if (emptyIdx !== -1) {
        list[emptyIdx] = role;
      } else if (max === 1) {
        list[0] = role;
      }
      setGameBanList(state, poolKey, game, list);
    }
  }
}

/**
 * 编辑上方 Ban 槽位
 * 若与当前下方已抽角色冲突，将其重置为未抽选
 */
export function editBanSlot(state, poolKey, game, index, roleName) {
  const max = poolKey.endsWith('Sur') ? 4 : 1;
  const list = getGameBanList(state, poolKey, game);

  if (roleName) {
    // 同池其他 Game 不得重复
    for (const [g, arr] of Object.entries(state.globalBans[poolKey] || {})) {
      if (Number(g) === Number(game)) continue;
      const other = Array.from({ length: max }, (_, i) => arr?.[i] || null);
      if (other.includes(roleName)) {
        return { ok: false, reason: '该角色已在本池其他 Game 全局 Ban 中' };
      }
    }

    // 同 Game 同池其他位置不得重复
    for (let i = 0; i < max; i++) {
      if (i !== index && list[i] === roleName) {
        return { ok: false, reason: '该角色已在当前 Game 同一 Ban 池中' };
      }
    }
  }

  list[index] = roleName || null;
  setGameBanList(state, poolKey, game, list);

  const bannedSet = new Set(list.filter(Boolean));
  const resetSlots = [];

  for (const slot of getAllSlots()) {
    if (getSlotPoolKey(state, slot) !== poolKey) continue;
    const currentRole = state.slots[slot]?.role;
    if (currentRole && bannedSet.has(currentRole)) {
      state.slots[slot] = { role: null, talentIds: null };
      resetSlots.push(slot);
    }
  }

  return { ok: true, resetSlots };
}