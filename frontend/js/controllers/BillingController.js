/**
 * BillingController
 * Faturalama için controller
 */
import { BaseController } from './BaseController.js';

export class BillingController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
  }

  /**
   * Controller başlat
   */
  async init() {
    this.view.renderBillingPage();
  }
}
