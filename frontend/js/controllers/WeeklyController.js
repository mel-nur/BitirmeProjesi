/**
 * WeeklyController
 * Haftalık toplamlar için controller
 */
import { BaseController } from './BaseController.js';

export class WeeklyController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
    this.startDate = '';
    this.endDate = '';
  }

  init() {
    // Varsayılan tarih aralığı (son 7 gün)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    this.startDate = startDate.toISOString().split('T')[0];
    this.endDate = endDate.toISOString().split('T')[0];

    this.view.render(this.startDate, this.endDate);
    this.attachEvents();
    this.loadWeeklySummary();
  }

  attachEvents() {
    const filterBtn = document.getElementById('filter-weekly');
    if (filterBtn) {
      filterBtn.addEventListener('click', () => {
        const startInput = document.getElementById('start-date');
        const endInput = document.getElementById('end-date');
        
        if (startInput && endInput) {
          this.startDate = startInput.value;
          this.endDate = endInput.value;
          this.loadWeeklySummary();
        }
      });
    }
  }

  async loadWeeklySummary() {
    const body = document.getElementById('weekly-body');
    if (body) {
      body.innerHTML = '<div class="muted">Yükleniyor...</div>';
    }

    try {
      const url = `/api/v1/orders/product-totals?startDate=${this.startDate}&endDate=${this.endDate}`;
      const productTotals = await this.apiService.get(url);
      
      this.view.renderWeeklySummary(productTotals || [], this.startDate, this.endDate);
    } catch (error) {
      this.handleError(error, 'Veriler alınamadı.');
    }
  }
}
