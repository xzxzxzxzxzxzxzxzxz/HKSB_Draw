export function renderStatusBar({
  phaseText = '角色抽取',
  bo = 'BO3',
  game = 1,
  half = 1,
  surTeam = '主队',
  hunTeam = '客队',
  canSwitchSide = false,
  showSkipSelf = false,
  showSkipOpponent = false,
  canConfirm = false,
  rerollInfo = ''
}) {
  const halfText = half === 1 ? '上半场' : '下半场';

  return `
    <div class="status-left">
      <span class="status-phase">${phaseText}</span>
      <span class="status-sep">|</span>
      <span>${bo}</span>
      <span class="status-sep">|</span>
      <span>Game ${game} ${halfText}</span>
      ${rerollInfo ? `<span class="status-sep">|</span><span class="reroll-info">${rerollInfo}</span>` : ''}
    </div>

    <div class="status-center">
      <span class="status-matchup">求生 ${surTeam} vs ${hunTeam} 监管</span>
      ${
        canSwitchSide
          ? `<button class="switch-btn" type="button" data-action="switch-side">切换阵营</button>`
          : ''
      }
      ${
        showSkipSelf
          ? `<button class="switch-btn" type="button" data-action="skip-self">跳过己方重抽</button>`
          : ''
      }
      ${
        showSkipOpponent
          ? `<button class="switch-btn" type="button" data-action="skip-opponent">跳过对方重抽</button>`
          : ''
      }
    </div>

    <div class="status-right">
      <button class="confirm-btn" type="button" data-action="confirm-lineup" ${canConfirm ? '' : 'disabled'}>
        确认阵容
      </button>
    </div>
  `;
}