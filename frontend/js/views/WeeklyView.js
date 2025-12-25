/**
 * WeeklyView
 * Haftalık toplamlar sayfası için view
 */
import { BaseView } from './BaseView.js';

export class WeeklyView extends BaseView {
  constructor(container) {
    super(container);
  }

  render(startDate, endDate) {
    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Haftalık Toplamlar</h2>
        </div>
        
        <div class="inline-form" style="margin-bottom: 20px;">
          <div class="form-group">
            <label for="start-date">Başlangıç Tarihi</label>
            <input id="start-date" type="date" class="file-input" value="${startDate}" />
          </div>
          <div class="form-group">
            <label for="end-date">Bitiş Tarihi</label>
            <input id="end-date" type="date" class="file-input" value="${endDate}" />
          </div>
          <div class="form-group" style="display: flex; align-items: flex-end;">
            <button class="primary-btn" id="filter-weekly" style="width: 100%;">Filtrele</button>
          </div>
        </div>
        
        <div id="weekly-body" class="stack"></div>
      </div>
    `;
    super.render(html);
  }

  renderWeeklySummary(productTotals, startDate, endDate) {
    const body = document.getElementById('weekly-body');
    if (!body) return;

    if (!productTotals || productTotals.length === 0) {
      body.innerHTML = '<div class="muted">Bu tarih aralığında veri bulunamadı.</div>';
      return;
    }

    let rows = '';
    productTotals.forEach(item => {
      rows += `
        <tr>
          <td style="text-align: center;">${item.productName || '-'}</td>
          <td style="text-align: center;">${item.totalQuantity || 0}</td>
        </tr>
      `;
    });

    body.innerHTML = `
      <p class="muted" style="margin: 0 0 12px;">${startDate} - ${endDate} tarihleri arası ürün toplamları</p>
      <table class="data-table">
        <thead>
          <tr>
            <th style="text-align: center;">Ürün Adı</th>
            <th style="text-align: center;">Toplam Miktar</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;
  }

  formatCurrency(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '-';
    return '₺' + num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
