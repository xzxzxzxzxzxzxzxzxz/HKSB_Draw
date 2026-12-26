import { renderTalentIcons } from './TalentIcons.js';

export function renderCharacterCard({
  slot,
  faction,
  charState,
  btnText = '抽取',
  btnDisabled = false,
  animate = false
}) {
  const name = charState?.role || null;
  const isDrawn = !!name;

  const halfDir = faction === 'sur' ? '/assets/surHalf/' : '/assets/hunHalf/';
  const portraitHtml = isDrawn
    ? `<img class="char-portrait" src="${halfDir}${name}.webp" alt="${name}" draggable="false" />`
    : '';

  const nameHtml = `<div class="char-name">${isDrawn ? name : ''}</div>`;
  const talentHtml = renderTalentIcons(
    faction,
    isDrawn ? (charState.talentIds || []) : null
  );

  const animClass = animate && isDrawn ? 'spawn-anim' : '';

  return `
    <div class="char-card ${isDrawn ? 'is-drawn' : ''} ${animClass}" data-slot="${slot}" data-faction="${faction}">
      <div class="char-media" data-action="edit-char" title="点击更改角色">
        ${portraitHtml}
        ${talentHtml}
      </div>
      ${nameHtml}
      <button class="draw-btn" data-action="draw" type="button" ${btnDisabled ? 'disabled' : ''}>
        ${btnText}
      </button>
    </div>
  `;
}