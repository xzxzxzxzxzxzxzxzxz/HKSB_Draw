/**
 * 赛前信息录入层
 * 确认后锁定 BO / 主队 / 客队
 */
export function renderPreMatchForm({
  bo = 'BO3',
  homeTeam = '主队',
  awayTeam = '客队'
} = {}) {
  return `
    <form id="prematch-form" class="prematch-box">
      <h2>第二届“大傻杯” BP 赛前信息</h2>

      <label class="form-row">
        <span>赛制</span>
        <select name="bo">
          <option value="BO3" ${bo === 'BO3' ? 'selected' : ''}>BO3</option>
          <option value="BO5" ${bo === 'BO5' ? 'selected' : ''}>BO5</option>
        </select>
      </label>

      <label class="form-row">
        <span>主队队名</span>
        <input name="homeTeam" type="text" required value="${homeTeam}" />
      </label>

      <label class="form-row">
        <span>客队队名</span>
        <input name="awayTeam" type="text" required value="${awayTeam}" />
      </label>

      <button class="form-submit" type="submit">确认并进入 BP</button>
    </form>
  `;
}