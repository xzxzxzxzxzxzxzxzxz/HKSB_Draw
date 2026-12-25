// 天赋池与组合（四选 0 / 1 / 2，共 11 种）
// 四选 0 权重 1.2，其余 10 种权重 1；每个角色独立抽取，可重复

const SUR_TALENTS = [
  { id: 'BorrowedTime', name: '回光返照', file: 'BorrowedTime.png' },
  { id: 'FlywheelEffect', name: '飞轮效应', file: 'FlywheelEffect.png' },
  { id: 'KneeJerkReflex', name: '膝跳反射', file: 'KneeJerkReflex.png' },
  { id: 'TideTurner', name: '化险为夷', file: 'TideTurner.png' }
];

const HUN_TALENTS = [
  { id: 'ConfinedSpace', name: '禁闭空间', file: 'ConfinedSpace.png' },
  { id: 'Detention', name: '挽留', file: 'Detention.png' },
  { id: 'Insolence', name: '张狂', file: 'Insolence.png' },
  { id: 'TrumpCard', name: '底牌', file: 'TrumpCard.png' }
];

function buildCombos(talents) {
  const combos = [];

  // 四选 0：1 种，权重 1.2
  combos.push({ ids: [], weight: 1.2 });

  // 四选 1：4 种，权重 1
  for (let i = 0; i < talents.length; i++) {
    combos.push({ ids: [talents[i].id], weight: 1 });
  }

  // 四选 2：6 种，权重 1
  for (let i = 0; i < talents.length; i++) {
    for (let j = i + 1; j < talents.length; j++) {
      combos.push({ ids: [talents[i].id, talents[j].id], weight: 1 });
    }
  }

  return combos;
}

export const TALENT_POOLS = {
  sur: {
    base: '/assets/talent/sur/white/',
    talents: SUR_TALENTS,
    combos: buildCombos(SUR_TALENTS)
  },
  hun: {
    base: '/assets/talent/hun/white/',
    talents: HUN_TALENTS,
    combos: buildCombos(HUN_TALENTS)
  }
};