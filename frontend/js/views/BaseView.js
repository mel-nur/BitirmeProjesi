/**
 * BaseView
 * Tüm view'ler için temel sınıf
 */
export class BaseView {
  constructor(container) {
    this.container = container;
  }

  render(html) {
    if (this.container) {
      this.container.innerHTML = html;
    }
  }

  clear() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }

  showLoading(message = 'Yükleniyor...') {
    this.render(`<div class="muted">${message}</div>`);
  }

  showError(message) {
    this.render(`<div class="error-text">${message}</div>`);
  }

  showSuccess(message) {
    this.render(`<div class="success-text">${message}</div>`);
  }
}
