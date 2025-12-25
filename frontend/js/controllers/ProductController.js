/**
 * ProductController
 * Ürün yönetimi için controller
 */
import { BaseController } from './BaseController.js';
import { Product } from '../models/Product.js';
import { appState } from '../models/AppState.js';

export class ProductController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
    this.groupedOrders = [];
    this.currentEditingItem = null;
  }

  async init() {
    await this.loadOrdersByCompany();
  }

  /**
   * Şirket bazlı siparişleri yükle
   */
  async loadOrdersByCompany() {
    this.view.renderOrdersByCompany();
    this.attachOrdersEvents();
    
    const container = document.getElementById('orders-by-company');
    if (!container) return;
    
    container.innerHTML = '<div class="muted">Yükleniyor...</div>';

    try {
      const grouped = await this.apiService.get('/api/v1/orders/by-company');
      this.groupedOrders = Array.isArray(grouped) ? grouped : [];
      
      this.view.displayCompanyOrders(this.groupedOrders);
      this.attachOrderItemEvents();
    } catch (error) {
      this.handleError(error, 'Siparişler alınamadı');
      container.innerHTML = `<div class="error-text">Siparişler alınamadı: ${error?.message || ''}</div>`;
    }
  }

  /**
   * Sipariş sayfası event'lerini ekle
   */
  attachOrdersEvents() {
    const refreshBtn = document.getElementById('refresh-orders');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.loadOrdersByCompany());
    }

    // Modal event'leri
    const saveBtn = document.getElementById('save-item-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    const overlay = document.getElementById('modal-overlay');

    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.handleSaveOrderItem());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.view.closeOrderItemModal());
    }

    if (overlay) {
      overlay.addEventListener('click', () => this.view.closeOrderItemModal());
    }
  }

  /**
   * Sipariş kalemlerine click event ekle
   */
  attachOrderItemEvents() {
    document.querySelectorAll('.order-item').forEach((span) => {
      span.style.cursor = 'pointer';
      span.addEventListener('click', (e) => {
        const orderId = Number(span.dataset.orderId);
        const itemIdx = Number(span.dataset.itemIdx);
        const itemId = span.dataset.itemId;
        this.openOrderItemEditor(orderId, itemIdx, itemId);
      });
    });
  }

  /**
   * Sipariş kalemi editörünü aç
   */
  async openOrderItemEditor(orderId, itemIdx, itemId) {
    // Siparişi bul
    let targetOrder = null;
    for (const group of this.groupedOrders) {
      for (const order of group.orders) {
        if (order.id === orderId) {
          targetOrder = order;
          break;
        }
      }
      if (targetOrder) break;
    }

    if (!targetOrder || !targetOrder.items || !targetOrder.items[itemIdx]) {
      alert('Sipariş kalemi bulunamadı.');
      return;
    }

    const item = targetOrder.items[itemIdx];
    
    // Item ID'yi sakla
    this.currentEditingItem = {
      orderId: orderId,
      itemId: item.id || itemId,
      itemIdx: itemIdx
    };

    if (!this.currentEditingItem.itemId) {
      alert('Sipariş kalemi ID bulunamadı.');
      return;
    }

    // Modalı aç
    this.view.openOrderItemModal(item);
  }

  /**
   * Sipariş kalemini kaydet
   */
  async handleSaveOrderItem() {
    if (!this.currentEditingItem) {
      this.view.showModalStatus('Düzenlenecek kalem bulunamadı.', true);
      return;
    }

    const formData = this.view.getModalFormData();
    
    // Validasyon
    if (!formData.unit) {
      this.view.showModalStatus('Birim adı boş olamaz.', true);
      return;
    }

    if (Number.isNaN(formData.quantity) || formData.quantity < 0) {
      this.view.showModalStatus('Miktar geçersiz.', true);
      return;
    }

    if (Number.isNaN(formData.unitPrice) || formData.unitPrice < 0) {
      this.view.showModalStatus('Fiyat geçersiz.', true);
      return;
    }

    this.view.showModalStatus('Kaydediliyor...');

    try {
      await this.apiService.put(
        `/api/v1/products/orders/${this.currentEditingItem.orderId}/items/${this.currentEditingItem.itemId}`,
        formData
      );

      this.view.showModalStatus('Güncellendi!', false);
      
      setTimeout(() => {
        this.view.closeOrderItemModal();
        this.loadOrdersByCompany();
      }, 1000);
    } catch (error) {
      this.handleError(error, 'Güncelleme başarısız');
      this.view.showModalStatus(error?.message || 'Güncelleme başarısız.', true);
    }
  }

  async loadProducts() {
    this.view.showLoading('Ürünler yükleniyor...');

    try {
      const productsData = await this.apiService.get('/api/v1/products');
      const products = (productsData || []).map(data => new Product(data));
      
      appState.setProducts(products);
      this.view.renderProductList(products);
      this.attachEvents();
    } catch (error) {
      this.handleError(error, 'Ürünler yüklenirken hata oluştu.');
    }
  }

  attachEvents() {
    const addBtn = document.getElementById('add-product-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.handleAddProduct());
    }

    const editButtons = document.querySelectorAll('.edit-product-btn');
    editButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.dataset.id;
        this.handleEditProduct(productId);
      });
    });

    const deleteButtons = document.querySelectorAll('.delete-product-btn');
    deleteButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.dataset.id;
        this.handleDeleteProduct(productId);
      });
    });
  }

  handleAddProduct() {
    // Bu metod modal veya form açabilir
    alert('Yeni ürün ekleme özelliği yakında eklenecek.');
  }

  handleEditProduct(productId) {
    // Bu metod modal veya form açabilir
    alert(`Ürün düzenleme özelliği yakında eklenecek. ID: ${productId}`);
  }

  async handleDeleteProduct(productId) {
    if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await this.apiService.delete(`/api/v1/products/${productId}`);
      await this.loadProducts();
    } catch (error) {
      this.handleError(error, 'Ürün silinirken hata oluştu.');
    }
  }
}
