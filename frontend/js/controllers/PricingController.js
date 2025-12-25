/**
 * PricingController
 * Fiyatlandırma ve katalog yönetimi için controller
 */
import { BaseController } from './BaseController.js';
import { appState } from '../models/AppState.js';

export class PricingController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
    this.products = [];
    this.catalogProducts = [];
  }

  /**
   * Controller başlat
   */
  async init() {
    this.view.renderPricingPage();
    this.attachEvents();
    await this.loadPricingProducts();
    await this.loadCatalogProducts();
  }

  /**
   * Event listener'ları ekle
   */
  attachEvents() {
    const refreshPricingBtn = document.getElementById('refresh-pricing');
    const refreshCatalogBtn = document.getElementById('refresh-catalog');

    if (refreshPricingBtn) {
      refreshPricingBtn.addEventListener('click', () => this.loadPricingProducts());
    }

    if (refreshCatalogBtn) {
      refreshCatalogBtn.addEventListener('click', () => this.loadCatalogProducts());
    }
  }

  /**
   * Fiyatlandırma ürünlerini yükle - Backend'den tüm ürünleri çeker ve tabloda gösterir
   */
  async loadPricingProducts() {
    this.view.showPricingLoading();

    try {
      const products = await this.apiService.get('/api/v1/products');
      this.products = Array.isArray(products) ? products : [];
      appState.setProducts(this.products);
      
      this.view.renderPricingTable(this.products);
      this.attachPricingTableEvents();
    } catch (error) {
      this.handleError(error, 'Ürünler alınamadı');
      const container = document.getElementById('pricing-body');
      if (container) {
        container.innerHTML = `<div class="error-text">Veriler alınamadı: ${error?.message || ''}</div>`;
      }
    }
  }

  /**
   * Katalog ürünlerini yükle - AI servisinden ürün isimlerini çeker ve mevcut ürünlerle eşleştirir
   */
  async loadCatalogProducts() {
    this.view.showCatalogLoading();

    try {
      const resp = await this.apiService.get('/api/v1/products/catalog');
      const products = Array.isArray(resp) ? resp : resp?.products;
      this.catalogProducts = Array.isArray(products) ? products : [];
      
      this.view.renderCatalogTable(this.catalogProducts, this.products);
      this.attachCatalogTableEvents();
    } catch (error) {
      this.handleError(error, 'Katalog alınamadı');
      const container = document.getElementById('catalog-body');
      if (container) {
        container.innerHTML = `<div class="error-text">Katalog alınamadı: ${error?.message || ''}</div>`;
      }
    }
  }

  /**
   * Fiyatlandırma tablosu event'lerini ekle
   */
  attachPricingTableEvents() {
    document.querySelectorAll('[data-id][data-field]').forEach((cell) => {
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          cell.blur();
        }
      });
      cell.addEventListener('blur', () => this.updateProductField(cell));
    });
  }

  /**
   * Katalog tablosu event'lerini ekle
   */
  attachCatalogTableEvents() {
    const container = document.getElementById('catalog-body');
    if (!container) return;

    container.querySelectorAll('button[data-action="save-catalog"]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = decodeURIComponent(btn.dataset.name || '');
        const inputs = container.querySelectorAll(`input[data-catalog-name="${encodeURIComponent(name)}"]`);
        
        const values = {};
        inputs.forEach((inp) => {
          values[inp.dataset.field] = inp.value.trim();
        });

        const purchaseNum = Number((values.purchasePrice || '').replace(',', '.'));
        const saleNum = Number((values.salePrice || '').replace(',', '.'));

        if (Number.isNaN(purchaseNum) || Number.isNaN(saleNum)) {
          this.view.showStatus('catalog-status', 'Geçersiz fiyat değeri', true);
          return;
        }

        try {
          await this.apiService.post('/api/v1/products/upsert-by-name', {
            name,
            purchasePrice: purchaseNum,
            salePrice: saleNum,
          });
          
          this.view.showStatus('catalog-status', `${name} fiyatı kaydedildi`, false);
          
          // Ürün listemizi tazeleyelim ki Pricing tablosu güncellensin
          await this.loadPricingProducts();
        } catch (error) {
          this.handleError(error, 'Kaydetme başarısız');
          this.view.showStatus('catalog-status', error?.message || 'Kaydetme başarısız', true);
        }
      });
    });
  }

  /**
   * Ürün alanını güncelle
   */
  async updateProductField(cell) {
    const id = Number(cell.dataset.id);
    const field = cell.dataset.field;
    const value = cell.textContent.trim();
    const statusId = cell.dataset.statusId || 'pricing-status';

    if (!value) return;

    const product = this.products.find((p) => p.id === id);
    if (!product) return;

    const numericFields = ['purchasePrice', 'salePrice', 'currentStock'];
    const isNumeric = numericFields.includes(field);

    let payloadValue;
    if (isNumeric) {
      const num = Number(value.replace(',', '.'));
      if (Number.isNaN(num)) {
        this.view.showStatus(statusId, 'Geçersiz sayı girdiniz.', true);
        return;
      }
      payloadValue = num;
    } else {
      payloadValue = value;
    }

    const payload = { ...product, [field]: payloadValue };

    try {
      await this.apiService.put(`/api/v1/products/${id}`, payload);
      this.view.showStatus(statusId, 'Güncellendi', false);
      product[field] = payloadValue;
      
      // AppState'i güncelle
      appState.setProducts(this.products);
    } catch (error) {
      this.handleError(error, 'Güncelleme başarısız');
      this.view.showStatus(statusId, error?.message || 'Güncelleme başarısız.', true);
      cell.textContent = product[field];
    }
  }
}
