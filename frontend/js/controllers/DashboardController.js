/**
 * DashboardController
 * Dashboard sayfası için controller
 */
import { BaseController } from './BaseController.js';

export class DashboardController extends BaseController {
  constructor(view) {
    super(view);
  }

  init() {
    this.view.render();
    this.attachEvents();
  }

  attachEvents() {
    const tiles = document.querySelectorAll('.tile-btn');
    tiles.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const page = btn.dataset.page;
        if (page) {
          window.dispatchEvent(new CustomEvent('navigate', { detail: { page } }));
        }
      });
    });
  }
}
