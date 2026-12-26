import { renderPreMatchForm } from './components/PreMatchForm.js';
import { renderStatusBar } from './components/StatusBar.js';
import { renderHistoryPanel } from './components/HistoryPanel.js';
import { renderCharacterCard } from './components/CharacterCard.js';

import {
  state,
  getAllSlots,
  getSlotFaction,
  getSurTeam,
  getHunTeam,
  getTeamName,
  getGameCount,
  getRerollLimitTotal
} from './core/bpState.js';
import { getLegalRoles } from './core/drawEngine.js';
import { canReroll } from './core/rerollEngine.js';
import { getGameBanList } from './core/globalBan.js';
import {
  initPreMatch,
  switchSide,
  drawSlot,
  rerollSlot,
  skipSelfReroll,
  skipOpponentReroll,
  confirmLineup,
  updateBanSlot,
  manualChangeSlot,
  isAllSlotsFilled
} from './core/bpController.js';

import { SURVIVORS } from './data/survivors.js';
import { HUNTERS } from './data/hunters.js';

const prematchLayer = document.getElementById('prematch-layer');
const bpPage = document.getElementById('bp-page');
const statusBarEl = document.getElementById('status-bar');
const historySurEl = document.getElementById('history-sur');
const historyHunEl = document.getElementById('history-hun');
const cardsRowEl = document.getElementById('cards-row');
const modalLayer = document.getElementById('modal-layer');

let modalContext = null;

const PHASE_TEXT = {
  draw: '角色抽取',
  rerollSelf: '己方重抽',
  rerollOpponent: '对方重抽',
  confirm: '确认阵容'
};

function getDisplayGameCount() {
  return Math.max(getGameCount(state), state.current.game);
}

function renderStatus() {
  const surTeam = getSurTeam(state);
  const hunTeam = getHunTeam(state);
  const surName = getTeamName(state, surTeam);
  const hunName = getTeamName(state, hunTeam);

  const canSwitch =
    state.current.half === 1 && !state.gameGroups[state.current.game];

  const canConfirm = isAllSlotsFilled() && state.phase !== 'draw';

  const homeTotal = state.rerolls.home.totalUsed;
  const awayTotal = state.rerolls.away.totalUsed;
  const limit = getRerollLimitTotal(state, 'home');

  statusBarEl.innerHTML = renderStatusBar({
    phaseText: PHASE_TEXT[state.phase] || state.phase,
    bo: state.preMatch.bo,
    game: state.current.game,
    half: state.current.half,
    surTeam: surName,
    hunTeam: hunName,
    canSwitchSide: canSwitch,
    showSkipSelf: state.phase === 'rerollSelf',
    showSkipOpponent: state.phase === 'rerollOpponent',
    canConfirm,
    rerollInfo: `重抽 主${homeTotal}/${limit} 客${awayTotal}/${limit}`
  });
}

function renderHistory() {
  const gameCount = getDisplayGameCount();
  const surPool = `${getSurTeam(state)}Sur`;
  const hunPool = `${getHunTeam(state)}Hun`;

  const surHistory = {};
  const hunHistory = {};

  for (let g = 1; g <= gameCount; g++) {
    surHistory[g] = getGameBanList(state, surPool, g).filter(Boolean);
    hunHistory[g] = getGameBanList(state, hunPool, g).filter(Boolean);
  }

  const { surHtml, hunHtml } = renderHistoryPanel({
    gameCount,
    surHistory,
    hunHistory
  });

  historySurEl.innerHTML = surHtml;
  historyHunEl.innerHTML = hunHtml;
}

function renderCards(animatedSlot = null) {
  for (const slot of getAllSlots()) {
    const el = cardsRowEl.querySelector(`[data-slot="${slot}"]`);
    if (!el) continue;

    const faction = getSlotFaction(slot);
    const charState = state.slots[slot];

    let btnText = '抽取';
    let btnDisabled = false;

    if (state.phase === 'draw') {
      if (charState?.role) {
        btnText = '已抽取';
        btnDisabled = true;
      } else {
        btnText = '抽取';
        btnDisabled = false;
      }
    } else if (state.phase === 'rerollSelf' || state.phase === 'rerollOpponent') {
      btnText = state.phase === 'rerollSelf' ? '重抽' : '对方重抽';
      const check = canReroll(state, slot);
      btnDisabled = !check.ok;
    } else {
      btnText = '已锁定';
      btnDisabled = true;
    }

    el.innerHTML = renderCharacterCard({
      slot,
      faction,
      charState,
      btnText,
      btnDisabled,
      animate: slot === animatedSlot
    });
  }
}

function renderAll(animatedSlot = null) {
  renderStatus();
  renderHistory();
  renderCards(animatedSlot);
}

function closeModal() {
  modalContext = null;
  modalLayer.classList.add('hidden');
  modalLayer.innerHTML = '';
}

function openSlotPicker(slot) {
  const faction = getSlotFaction(slot);
  const legal = getLegalRoles(state, slot);
  modalContext = { type: 'slot', slot };

  modalLayer.innerHTML = `
    <div class="modal-box role-picker">
      <div class="modal-header">
        <h3>选择角色（${faction === 'sur' ? '求生者' : '监管者'}）</h3>
        <button class="modal-close" type="button" data-action="close-modal">×</button>
      </div>
      <div class="role-grid">
        ${legal
          .map(
            (r) => `
          <button class="role-item" type="button" data-action="pick-role" data-role="${r.name}">
            <img src="/assets/${faction === 'sur' ? 'surHeader' : 'hunHeader'}/${r.name}.webp" alt="${r.name}" />
            <span>${r.name}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>
  `;
  modalLayer.classList.remove('hidden');
}

function openBanPicker({ poolKey, game, index, faction }) {
  const max = poolKey.endsWith('Sur') ? 4 : 1;
  const currentList = getGameBanList(state, poolKey, game);
  const currentRole = currentList[index] || null;

  const usedOtherGames = new Set();
  for (const [g, arr] of Object.entries(state.globalBans[poolKey] || {})) {
    if (Number(g) === Number(game)) continue;
    (arr || []).forEach((n) => n && usedOtherGames.add(n));
  }

  const usedOtherSlots = new Set();
  for (let i = 0; i < max; i++) {
    if (i !== index && currentList[i]) usedOtherSlots.add(currentList[i]);
  }

  const base = faction === 'sur' ? SURVIVORS : HUNTERS;
  const candidates = base.filter((r) => {
    if (usedOtherGames.has(r.name)) return false;
    if (usedOtherSlots.has(r.name)) return false;
    return true;
  });

  modalContext = { type: 'ban', poolKey, game, index, faction };

  modalLayer.innerHTML = `
    <div class="modal-box role-picker">
      <div class="modal-header">
        <h3>编辑 Game ${game} ${faction === 'sur' ? '求生' : '监管'} 全局 Ban</h3>
        <button class="modal-close" type="button" data-action="close-modal">×</button>
      </div>
      ${
        currentRole
          ? `<button class="clear-ban-btn" type="button" data-action="clear-ban">清空此 Ban 位</button>`
          : ''
      }
      <div class="role-grid">
        ${candidates
          .map(
            (r) => `
          <button class="role-item ${r.name === currentRole ? 'active' : ''}" type="button"
            data-action="pick-ban" data-role="${r.name}">
            <img src="/assets/${faction === 'sur' ? 'surHeader' : 'hunHeader'}/${r.name}.webp" alt="${r.name}" />
            <span>${r.name}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>
  `;
  modalLayer.classList.remove('hidden');
}

function showPreMatch() {
  prematchLayer.classList.remove('hidden');
  bpPage.style.display = 'none';
  prematchLayer.innerHTML = renderPreMatchForm();
}

function startBp() {
  prematchLayer.classList.add('hidden');
  bpPage.style.display = 'flex';
  renderAll();
}

// 赛前表单
prematchLayer.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const bo = form.bo.value;
  const homeTeam = form.homeTeam.value.trim() || '主队';
  const awayTeam = form.awayTeam.value.trim() || '客队';

  initPreMatch({ bo, homeTeam, awayTeam });
  startBp();
});

// 状态栏事件
statusBarEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;

  if (action === 'switch-side') {
    switchSide();
    renderAll();
  } else if (action === 'skip-self') {
    skipSelfReroll();
    renderAll();
  } else if (action === 'skip-opponent') {
    skipOpponentReroll();
    renderAll();
  } else if (action === 'confirm-lineup') {
    if (!isAllSlotsFilled()) return;
    if (!window.confirm(`确认当前半场阵容并写入全局 Ban？`)) return;
    confirmLineup();
    renderAll();
  }
});

// 角色位事件
cardsRowEl.addEventListener('click', (e) => {
  const drawBtn = e.target.closest('[data-action="draw"]');
  if (drawBtn) {
    const card = drawBtn.closest('[data-slot]');
    if (!card) return;
    const slot = card.dataset.slot;
    let res = null;

    if (state.phase === 'draw') {
      res = drawSlot(slot);
    } else if (state.phase === 'rerollSelf' || state.phase === 'rerollOpponent') {
      res = rerollSlot(slot);
    }

    renderAll(res?.ok ? slot : null);
    return;
  }

  const media = e.target.closest('[data-action="edit-char"]');
  if (media) {
    const card = media.closest('[data-slot]');
    if (!card) return;
    openSlotPicker(card.dataset.slot);
  }
});

// 上方 Ban 区事件
function bindHistoryEvents(container) {
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="edit-ban"]');
    if (!btn) return;

    const side = btn.dataset.side;
    const game = Number(btn.dataset.game);
    const index = Number(btn.dataset.index);

    const surTeam = getSurTeam(state);
    const hunTeam = getHunTeam(state);
    const poolKey = side === 'sur' ? `${surTeam}Sur` : `${hunTeam}Hun`;

    openBanPicker({
      poolKey,
      game,
      index,
      faction: side
    });
  });
}
bindHistoryEvents(historySurEl);
bindHistoryEvents(historyHunEl);

// 弹窗事件
modalLayer.addEventListener('click', (e) => {
  const closeBtn = e.target.closest('[data-action="close-modal"]');
  if (closeBtn || e.target === modalLayer) {
    closeModal();
    return;
  }

  const pickRole = e.target.closest('[data-action="pick-role"]');
  if (pickRole && modalContext?.type === 'slot') {
    const slot = modalContext.slot;
    const res = manualChangeSlot(slot, pickRole.dataset.role);
    closeModal();
    renderAll(res?.ok ? slot : null);
    return;
  }

  const pickBan = e.target.closest('[data-action="pick-ban"]');
  if (pickBan && modalContext?.type === 'ban') {
    const res = updateBanSlot(
      modalContext.poolKey,
      modalContext.game,
      modalContext.index,
      pickBan.dataset.role
    );
    if (!res.ok) {
      window.alert(res.reason || '编辑失败');
      return;
    }
    closeModal();
    renderAll();
    return;
  }

  const clearBan = e.target.closest('[data-action="clear-ban"]');
  if (clearBan && modalContext?.type === 'ban') {
    updateBanSlot(
      modalContext.poolKey,
      modalContext.game,
      modalContext.index,
      null
    );
    closeModal();
    renderAll();
  }
});

showPreMatch();