export function createInitialState() {
  return {
    preMatch: {
      locked: false,
      bo: 'BO3',
      homeTeam: '主队',
      awayTeam: '客队'
    },
    current: {
      game: 1,
      half: 1, // 1 上半场, 2 下半场
      group: 'homeSur' // 'homeSur' 主求生/客监管 | 'awaySur' 客求生/主监管
    },
    // 每个 Game 上半场锁定的组别
    gameGroups: {},
    // 'draw' | 'rerollSelf' | 'rerollOpponent' | 'confirm'
    phase: 'draw',
    slots: {
      'sur-0': { role: null, talentIds: null },
      'sur-1': { role: null, talentIds: null },
      'sur-2': { role: null, talentIds: null },
      'sur-3': { role: null, talentIds: null },
      'hun-0': { role: null, talentIds: null }
    },
    // 四份独立全局 Ban 池，按 Game 记录
    // key: homeSur | homeHun | awaySur | awayHun
    globalBans: {
      homeSur: {},
      homeHun: {},
      awaySur: {},
      awayHun: {}
    },
    // 重抽次数：按队伍独立计算
    rerolls: {
      home: { totalUsed: 0, halfUsed: {} },
      away: { totalUsed: 0, halfUsed: {} }
    }
  };
}

export const state = createInitialState();

export function getAllSlots() {
  return ['sur-0', 'sur-1', 'sur-2', 'sur-3', 'hun-0'];
}

export function getSlotFaction(slot) {
  return slot.startsWith('sur') ? 'sur' : 'hun';
}

export function getSurTeam(state) {
  return state.current.group === 'homeSur' ? 'home' : 'away';
}

export function getHunTeam(state) {
  return state.current.group === 'homeSur' ? 'away' : 'home';
}

export function getTeamName(state, team) {
  return team === 'home' ? state.preMatch.homeTeam : state.preMatch.awayTeam;
}

export function getSlotTeam(state, slot) {
  return getSlotFaction(slot) === 'sur' ? getSurTeam(state) : getHunTeam(state);
}

export function getPoolKey(team, faction) {
  return `${team}${faction === 'sur' ? 'Sur' : 'Hun'}`;
}

export function getSlotPoolKey(state, slot) {
  return getPoolKey(getSlotTeam(state, slot), getSlotFaction(slot));
}

export function getRerollLimitTotal(state, team) {
  return state.preMatch.bo === 'BO5' ? 3 : 2;
}

export function getHalfKey(state) {
  return `${state.current.game}-${state.current.half}`;
}

export function getGameCount(state) {
  return state.preMatch.bo === 'BO5' ? 5 : 3;
}

export function isGameGroupLocked(state, game = state.current.game) {
  return !!state.gameGroups[game];
}