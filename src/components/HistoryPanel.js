export function renderHistoryPanel({ gameCount, surHistory, hunHistory }) {
  const surRows = [];
  const hunRows = [];

  for (let g = 1; g <= gameCount; g++) {
    const surUsed = surHistory?.[g] || [];
    const hunUsed = hunHistory?.[g] || [];

    let surBoxes = '';
    for (let i = 0; i < 4; i++) {
      const name = surUsed[i] || null;
      surBoxes += `
        <button class="ban-box ${name ? 'filled' : ''}" type="button"
          data-action="edit-ban" data-side="sur" data-game="${g}" data-index="${i}"
          title="${name ? `Game ${g} 求生 Ban：${name}（点击修改）` : `Game ${g} 求生 Ban 空位（点击编辑）`}">
          ${name ? `<img src="/assets/surHeader/${name}.webp" alt="${name}" draggable="false" />` : ''}
        </button>
      `;
    }

    const hunName = hunUsed[0] || null;
    const hunBoxes = `
      <button class="ban-box ${hunName ? 'filled' : ''}" type="button"
        data-action="edit-ban" data-side="hun" data-game="${g}" data-index="0"
        title="${hunName ? `Game ${g} 监管 Ban：${hunName}（点击修改）` : `Game ${g} 监管 Ban 空位（点击编辑）`}">
        ${hunName ? `<img src="/assets/hunHeader/${hunName}.webp" alt="${hunName}" draggable="false" />` : ''}
      </button>
    `;

    surRows.push(`
      <div class="history-row" data-game="${g}">
        <span class="game-label">Game ${g}</span>
        <div class="ban-boxes sur-boxes">${surBoxes}</div>
      </div>
    `);

    hunRows.push(`
      <div class="history-row" data-game="${g}">
        <span class="game-label">Game ${g}</span>
        <div class="ban-boxes hun-boxes">${hunBoxes}</div>
      </div>
    `);
  }

  return { surHtml: surRows.join(''), hunHtml: hunRows.join('') };
}