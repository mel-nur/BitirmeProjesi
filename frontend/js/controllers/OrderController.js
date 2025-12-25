/**
 * OrderController
 * Sipariş giriş işlemlerini yönetir
 */
import { BaseController } from './BaseController.js';
import { Order } from '../models/Order.js';
import { appState } from '../models/AppState.js';

export class OrderController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
    this.parsedItems = [];
    this.uploadedFileNames = [];
  }

  /**
   * Controller başlat
   */
  init() {
    this.view.renderOrderEntryPage();
    this.loadCustomers();
    this.attachEvents();
  }

  /**
   * Müşterileri yükle ve dropdown'u doldur
   */
  async loadCustomers() {
    try {
      const customers = await this.apiService.get('/api/v1/customers');
      if (Array.isArray(customers)) {
        const select = document.getElementById('customer-name');
        if (select) {
          // Mevcut seçenekleri temizle
          select.innerHTML = '<option value="">Müşteri seçin...</option>';
          // Müşteri seçeneklerini ekle
          customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.name;
            option.textContent = customer.name;
            select.appendChild(option);
          });
        }
      }
    } catch (error) {
      console.error('Müşteriler yüklenemedi:', error);
    }
  }

  /**
   * Event listener'ları ekle
   */
  attachEvents() {
    const analyzeBtn = document.getElementById('analyze-btn');
    const inputMethodRadios = document.querySelectorAll('input[name="input-method"]');

    // Giriş yöntemi değişikliğini dinle
    inputMethodRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.view.toggleInputMethod(e.target.value);
        this.view.clearStatus();
      });
    });

    // AI ile ayrıştır butonu
    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', () => this.handleAnalyze());
    }
  }

  /**
   * Analiz işlemini başlat (görsel veya metin)
   */
  async handleAnalyze() {
    this.view.clearStatus();
    const formValues = this.view.getFormValues();

    // Validasyon
    if (!formValues.customerName) {
      this.view.showStatus('Lütfen müşteri şirket adını giriniz.', true);
      return;
    }

    if (!formValues.orderDate) {
      this.view.showStatus('Lütfen sipariş tarihini seçiniz.', true);
      return;
    }

    if (formValues.selectedMethod === 'image') {
      await this.handleImageAnalysis(formValues);
    } else {
      await this.handleTextAnalysis(formValues);
    }
  }

  /**
   * Görsel analizi
   */
  async handleImageAnalysis(formValues) {
    if (!formValues.files.length) {
      this.view.showStatus('Lütfen en az bir görsel seçin.', true);
      return;
    }

    const analyzeBtn = document.getElementById('analyze-btn');
    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.textContent = 'Yükleniyor...';
    }

    this.view.showStatus('Görseller analiz ediliyor...');

    try {
      const allItems = [];
      const uploadedNames = [];

      for (const file of formValues.files) {
        const formData = new FormData();
        formData.append('file', file);
        const resp = await this.apiService.post('/api/ai/analyze-image', formData);
        const items = resp?.parsed_items || resp?.parsedItems || [];
        
        if (Array.isArray(items)) {
          allItems.push(...items);
        }
        if (file?.name) {
          uploadedNames.push(file.name);
        }
      }

      this.parsedItems = allItems;
      this.uploadedFileNames = uploadedNames;
      appState.setParsedItems(allItems);

      // Onay sayfasına geç
      this.showConfirmationPage(formValues.customerName, formValues.orderDate);
    } catch (error) {
      console.error('Analyze error:', error);
      this.view.showStatus(error?.message || 'Ayrıştırma başarısız oldu.', true);
    } finally {
      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'AI ile Ayrıştır';
      }
    }
  }

  /**
   * Metin analizi
   */
  async handleTextAnalysis(formValues) {
    if (!formValues.orderText) {
      this.view.showStatus('Lütfen sipariş metnini girin.', true);
      return;
    }

    const analyzeBtn = document.getElementById('analyze-btn');
    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.textContent = 'İşleniyor...';
    }

    this.view.showStatus('Metin analiz ediliyor...');

    try {
      const resp = await this.apiService.post('/api/v1/products/analyze-text', { 
        text: formValues.orderText 
      });
      const items = resp?.parsed_items || resp?.parsedItems || [];

      this.parsedItems = items;
      this.uploadedFileNames = [];
      appState.setParsedItems(items);

      // Onay sayfasına geç
      this.showConfirmationPage(formValues.customerName, formValues.orderDate);
    } catch (error) {
      console.error('Analyze text error:', error);
      this.view.showStatus(error?.message || 'Metin ayrıştırma başarısız oldu.', true);
    } finally {
      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'AI ile Ayrıştır';
      }
    }
  }

  /**
   * Onay sayfasını göster
   */
  showConfirmationPage(customerName, orderDate) {
    this.view.renderOrderConfirmationPage(
      this.parsedItems, 
      customerName, 
      orderDate, 
      this.uploadedFileNames
    );
    this.attachConfirmationEvents(customerName, orderDate);
  }

  /**
   * Onay sayfası event'lerini ekle
   */
  attachConfirmationEvents(customerName, orderDate) {
    // Geri dön butonu
    const backBtn = document.getElementById('back-to-upload');
    if (backBtn) {
      backBtn.addEventListener('click', () => this.init());
    }

    // Onayla butonu
    const confirmBtn = document.getElementById('confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => 
        this.handleConfirmOrder(customerName, orderDate)
      );
    }

    // Düzenlenebilir hücreler
    document.querySelectorAll('[data-index][data-field="quantity"]').forEach((cell) => {
      cell.addEventListener('blur', () => this.updateParsedItem(cell));
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          cell.blur();
        }
      });
    });
  }

  /**
   * Parse edilmiş item'ı güncelle
   */
  updateParsedItem(cell) {
    const idx = Number(cell.dataset.index);
    const value = cell.textContent.trim();
    const asNumber = Number(value);

    if (Number.isNaN(asNumber) || asNumber < 0) {
      cell.textContent = this.parsedItems[idx]?.quantity ?? '';
      return;
    }

    if (this.parsedItems[idx]) {
      this.parsedItems[idx].quantity = asNumber;
      appState.setParsedItems(this.parsedItems);
    }
  }

  /**
   * Siparişi onayla ve kaydet
   */
  async handleConfirmOrder(customerName, orderDate) {
    const statusEl = document.getElementById('confirm-status');
    if (statusEl) {
      statusEl.textContent = 'Kaydediliyor...';
      statusEl.classList.remove('error-text', 'success-text');
    }

    try {
      const payload = {
        customerName: customerName,
        orderDate: orderDate,
        items: this.parsedItems.map(i => ({
          productName: i.productName,
          quantity: Number(i.quantity) || 0,
          unit: i.unit || 'ADET'
        })),
        imageFileNames: Array.isArray(this.uploadedFileNames) ? this.uploadedFileNames : []
      };

      await this.apiService.post('/api/v1/orders', payload);
      
      if (statusEl) {
        statusEl.textContent = 'Sipariş başarıyla kaydedildi!';
        statusEl.classList.add('success-text');
      }

      // 2 saniye sonra formu temizle
      setTimeout(() => {
        this.init();
      }, 2000);
    } catch (error) {
      console.error('Confirm error:', error);
      if (statusEl) {
        statusEl.textContent = error?.message || 'Sipariş kaydı başarısız.';
        statusEl.classList.add('error-text');
      }
    }
  }
}
