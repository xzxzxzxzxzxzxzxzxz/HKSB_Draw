import { TALENT_POOLS } from '../data/talents.js';

/**
 * 渲染角色框右上角天赋图标
 * @param {'sur'|'hun'} faction
 * @param {string[]|null|undefined} talentIds
 *   null/undefined = 尚未抽取（隐藏）
 *   []             = 抽到四选 0（已抽取但无图标）
 *   ['id1', ...]   = 1~2 个天赋
 */
export function renderTalentIcons(faction, talentIds) {
  const pool = TALENT_POOLS[faction];
  if (!pool) return '';

  if (talentIds == null) {
    return `<div class="talent-row hidden"></div>`;
  }

  const icons = talentIds
    .map((id) => {
      const talent = pool.talents.find((t) => t.id === id);
      if (!talent) return '';
      return `<img class="talent-icon" src="${pool.base}${talent.file}" alt="${talent.name}" title="${talent.name}" />`;
    })
    .join('');

  return `<div class="talent-row">${icons}</div>`;
}