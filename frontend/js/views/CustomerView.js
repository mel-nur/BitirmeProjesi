/**
 * CustomerView
 * Müşteri şirket yönetimi sayfası için view
 */
import { BaseView } from './BaseView.js';

export class CustomerView extends BaseView {
  constructor(container) {
    super(container);
  }

  render() {
    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Müşteri Şirket Yönetimi</h2>
          <button class="primary-btn" id="add-customer-btn">Yeni Müşteri Ekle</button>
        </div>
        <div id="customers-list" class="stack"></div>
      </div>

      <!-- Modal -->
      <div id="customer-modal" class="hidden">
        <div class="modal-overlay" id="customer-modal-overlay"></div>
        <div class="modal-content">
          <div class="flex-between">
            <h3>Müşteri Ekle</h3>
            <button class="close-btn" id="customer-close-btn" type="button">&times;</button>
          </div>
          <form id="customer-form">
            <div class="form-group">
              <label for="customer-name">Şirket Adı *</label>
              <input 
                id="customer-name" 
                name="name" 
                type="text" 
                placeholder="Örn: ABC Şirketi" 
                required
              >
            </div>
            <div class="form-group">
              <label for="customer-tax-id">Vergi Kimlik Numarası</label>
              <input 
                id="customer-tax-id" 
                name="taxId" 
                type="text" 
                placeholder="Örn: 1234567890"
              >
            </div>
            <div style="margin-top: 16px; display: flex; gap: 8px;">
              <button class="primary-btn" id="customer-save-btn" type="button">Kaydet</button>
              <button class="secondary-btn" id="customer-cancel-btn" type="button">İptal</button>
            </div>
            <div id="customer-status" class="status-text" style="margin-top: 8px;"></div>
          </form>
        </div>
      </div>
    `;
    super.render(html);
  }

  /**
   * Müşterileri tablo olarak göster
   */
  displayCustomers(customers) {
    const container = document.getElementById('customers-list');
    if (!container) return;

    if (!Array.isArray(customers) || customers.length === 0) {
      container.innerHTML = '<div class="muted">Henüz müşteri kaydı yok.</div>';
      return;
    }

    const html = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Şirket Adı</th>
              <th>Vergi Kimlik Numarası</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map((customer) => this.renderCustomerRow(customer)).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.innerHTML = html;
  }

  /**
   * Müşteri satırını render et
   */
  renderCustomerRow(customer) {
    return `
      <tr>
        <td>${this.escapeHtml(customer.name || '-')}</td>
        <td>${this.escapeHtml(customer.taxId || '-')}</td>
        <td>
          <div class="action-buttons">
            <button 
              class="icon-btn customer-edit-btn" 
              data-customer-id="${customer.id}"
              title="Düzenle"
            >
              ✎
            </button>
            <button 
              class="icon-btn danger customer-delete-btn" 
              data-customer-id="${customer.id}"
              title="Sil"
            >
              🗑
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  /**
   * Modal'ı göster
   */
  showModal() {
    const modal = document.getElementById('customer-modal');
    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  /**
   * Modal'ı gizle
   */
  hideModal() {
    const modal = document.getElementById('customer-modal');
    const form = document.getElementById('customer-form');
    if (modal) {
      modal.classList.add('hidden');
    }
    if (form) {
      form.reset();
    }
    const statusEl = document.getElementById('customer-status');
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.className = 'status-text';
    }
  }

  /**
   * Formu doldur
   */
  populateForm(customer) {
    const form = document.getElementById('customer-form');
    if (!form) return;

    form.reset();
    const nameInput = document.getElementById('customer-name');
    const taxIdInput = document.getElementById('customer-tax-id');

    if (nameInput) nameInput.value = customer.name || '';
    if (taxIdInput) taxIdInput.value = customer.taxId || '';
  }

  /**
   * HTML kaçış
   */
  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return String(text).replace(/[&<>"']/g, (m) => map[m]);
  }
}
