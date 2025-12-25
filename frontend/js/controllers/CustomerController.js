/**
 * CustomerController
 * Müşteri şirket yönetimi için controller
 */
import { BaseController } from './BaseController.js';

export class CustomerController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
    this.customers = [];
    this.editingCustomerId = null;
  }

  async init() {
    await this.loadCustomers();
    this.attachEvents();
  }

  /**
   * Tüm müşteri şirketlerini yükle
   */
  async loadCustomers() {
    const container = document.getElementById('customers-list');
    if (!container) return;

    container.innerHTML = '<div class="muted">Yükleniyor...</div>';

    try {
      this.customers = await this.apiService.get('/api/v1/customers');
      if (!Array.isArray(this.customers)) {
        this.customers = [];
      }
      this.view.displayCustomers(this.customers);
      this.attachCustomerEvents();
    } catch (error) {
      this.handleError(error, 'Müşteriler alınamadı');
      container.innerHTML = `<div class="error-text">Müşteriler alınamadı: ${error?.message || ''}</div>`;
    }
  }

  /**
   * Ana event'leri ekle
   */
  attachEvents() {
    const addBtn = document.getElementById('add-customer-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.showAddForm());
    }

    const modal = document.getElementById('customer-modal');
    const overlay = document.getElementById('customer-modal-overlay');
    const closeBtn = document.getElementById('customer-close-btn');
    const saveBtn = document.getElementById('customer-save-btn');
    const cancelBtn = document.getElementById('customer-cancel-btn');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }

    if (overlay) {
      overlay.addEventListener('click', () => this.closeModal());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.closeModal());
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.handleSaveCustomer());
    }
  }

  /**
   * Müşteri satır event'lerini ekle
   */
  attachCustomerEvents() {
    const editBtns = document.querySelectorAll('.customer-edit-btn');
    const deleteBtns = document.querySelectorAll('.customer-delete-btn');

    editBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const customerId = e.currentTarget.dataset.customerId;
        this.showEditForm(customerId);
      });
    });

    deleteBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const customerId = e.currentTarget.dataset.customerId;
        if (confirm('Bu müşeriyi silmek istediğinizden emin misiniz?')) {
          this.deleteCustomer(customerId);
        }
      });
    });
  }

  /**
   * Yeni müşteri ekleme formunu göster
   */
  showAddForm() {
    this.editingCustomerId = null;
    this.view.showModal();
    this.view.populateForm({
      id: null,
      name: '',
      taxId: '',
    });
    document.querySelector('#customer-modal h3').textContent = 'Yeni Müşteri Ekle';
  }

  /**
   * Müşteri düzenleme formunu göster
   */
  showEditForm(customerId) {
    const customer = this.customers.find((c) => c.id === Number(customerId));
    if (!customer) {
      alert('Müşteri bulunamadı');
      return;
    }

    this.editingCustomerId = customerId;
    this.view.showModal();
    this.view.populateForm(customer);
    document.querySelector('#customer-modal h3').textContent = 'Müşteri Düzenle';
  }

  /**
   * Müşteri formunu kaydet
   */
  async handleSaveCustomer() {
    const form = document.getElementById('customer-form');
    if (!form) return;

    const formData = new FormData(form);
    const customer = {
      name: formData.get('name')?.trim() || '',
      taxId: formData.get('taxId')?.trim() || '',
    };

    if (!customer.name) {
      alert('Müşteri adı gereklidir');
      return;
    }

    const statusEl = document.getElementById('customer-status');
    if (statusEl) {
      statusEl.textContent = 'Kaydediliyor...';
      statusEl.className = 'status-text info';
    }

    try {
      if (this.editingCustomerId) {
        // PUT - Güncelle
        customer.id = this.editingCustomerId;
        await this.apiService.put(`/api/v1/customers/${this.editingCustomerId}`, customer);
        this.handleSuccess('Müşteri güncellendi');
      } else {
        // POST - Yeni
        await this.apiService.post('/api/v1/customers', customer);
        this.handleSuccess('Müşteri eklendi');
      }
      this.closeModal();
      await this.loadCustomers();
    } catch (error) {
      const errorMsg = error?.message || 'Hata oluştu';
      if (statusEl) {
        statusEl.textContent = errorMsg;
        statusEl.className = 'status-text error';
      }
      this.handleError(error, 'Müşteri kaydedilemedi');
    }
  }

  /**
   * Müşteri sil
   */
  async deleteCustomer(customerId) {
    try {
      await this.apiService.delete(`/api/v1/customers/${customerId}`);
      this.handleSuccess('Müşteri silindi');
      await this.loadCustomers();
    } catch (error) {
      this.handleError(error, 'Müşteri silinemedi');
    }
  }

  /**
   * Modal'ı kapat
   */
  closeModal() {
    this.view.hideModal();
    this.editingCustomerId = null;
  }
}
