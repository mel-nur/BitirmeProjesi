/**
 * ProfitView
 * Kâr analizi sayfası için view
 */
import { BaseView } from './BaseView.js';

export class ProfitView extends BaseView {
  constructor(container) {
    super(container);
  }

  render(startDate, endDate) {
    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Kâr Analizi</h2>
        </div>
        <div class="inline-form" style="margin-bottom: 20px;">
          <div class="form-group">
            <label for="pa-start-date">Başlangıç Tarihi</label>
            <input id="pa-start-date" type="date" class="file-input" value="${startDate}" />
          </div>
          <div class="form-group">
            <label for="pa-end-date">Bitiş Tarihi</label>
            <input id="pa-end-date" type="date" class="file-input" value="${endDate}" />
          </div>
          <div class="form-group" style="display: flex; align-items: flex-end;">
            <button class="primary-btn" id="pa-filter" style="width: 100%;">Filtrele</button>
          </div>
        </div>

        <div id="pa-body" class="stack"></div>
      </div>
    `;
    super.render(html);
  }

  renderSalesSummary(summary, startDate, endDate) {
    const body = document.getElementById('pa-body');
    if (!body) return;

    if (!summary) {
      body.innerHTML = '<div class="muted">Veri bulunamadı.</div>';
      return;
    }

    const qty = summary.totalQuantity || 0;
    const revenue = this.formatCurrency(summary.totalRevenue || 0);
    const cost = this.formatCurrency(summary.totalCost || 0);
    const profit = this.formatCurrency(summary.totalProfit || 0);
    const profitClass = Number(summary.totalProfit) < 0 ? 'error-text' : 'success-text';

    body.innerHTML = `
      <p class="muted" style="margin: 0 0 12px;">
        ${startDate} - ${endDate} tarihleri arası özet
      </p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-title">Toplam Satılan Miktar</div>
          <div class="kpi-value">${qty}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Satış</div>
          <div class="kpi-value">₺ ${revenue}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Maliyet</div>
          <div class="kpi-value">₺ ${cost}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Kâr</div>
          <div class="kpi-value ${profitClass}">₺ ${profit}</div>
        </div>
      </div>
    `;
  }

  formatCurrency(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '-';
    return num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
