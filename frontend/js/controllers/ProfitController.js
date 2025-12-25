/**
 * ProfitController
 * Kâr analizi için controller
 */
import { BaseController } from './BaseController.js';

export class ProfitController extends BaseController {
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
    this.loadSalesSummary();
  }

  attachEvents() {
    const filterBtn = document.getElementById('pa-filter');
    if (filterBtn) {
      filterBtn.addEventListener('click', () => {
        const startInput = document.getElementById('pa-start-date');
        const endInput = document.getElementById('pa-end-date');
        
        if (startInput && endInput) {
          this.startDate = startInput.value;
          this.endDate = endInput.value;
          this.loadSalesSummary();
        }
      });
    }
  }

  async loadSalesSummary() {
    const body = document.getElementById('pa-body');
    if (body) {
      body.innerHTML = '<div class="muted">Yükleniyor...</div>';
    }

    try {
      const url = `/api/v1/orders/sales-summary?startDate=${this.startDate}&endDate=${this.endDate}`;
      const summary = await this.apiService.get(url);
      
      this.view.renderSalesSummary(summary, this.startDate, this.endDate);
    } catch (error) {
      this.handleError(error, 'Veriler alınamadı.');
    }
  }
}
