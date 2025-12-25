/**
 * ProductView
 * Ürün yönetimi sayfası için view
 */
import { BaseView } from './BaseView.js';

export class ProductView extends BaseView {
  constructor(container) {
    super(container);
  }

  renderProductList(products) {
    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Ürün Yönetimi</h2>
          <button class="primary-btn" id="add-product-btn">Yeni Ürün Ekle</button>
        </div>
        <div id="product-table-container">
          ${this.renderProductTable(products)}
        </div>
      </div>
    `;
    this.render(html);
  }

  /**
   * Şirket bazlı siparişleri render eder
   */
  renderOrdersByCompany() {
    const html = `
      <div class="card" style="margin-top:12px;">
        <div class="flex-between">
          <h2>Okunan Siparişler (Şirket Bazlı)</h2>
          <button class="secondary-btn" id="refresh-orders">Yenile</button>
        </div>
        <div id="orders-by-company" class="stack"></div>
      </div>
      <div id="order-edit-modal" class="hidden">
        <div class="modal-overlay" id="modal-overlay"></div>
        <div class="modal-content">
          <h3>Sipariş Kalemini Düzenle</h3>
          <div id="edit-form"></div>
          <div style="margin-top: 16px; display: flex; gap: 8px;">
            <button class="primary-btn" id="save-item-btn">Kaydet</button>
            <button class="secondary-btn" id="cancel-edit-btn">İptal</button>
          </div>
          <div id="edit-status" class="status-text" style="margin-top: 8px;"></div>
        </div>
      </div>
    `;
    this.render(html);
  }

  /**
   * Şirket siparişlerini göster
   */
  displayCompanyOrders(groupedOrders) {
    const container = document.getElementById('orders-by-company');
    if (!container) return;

    if (!Array.isArray(groupedOrders) || groupedOrders.length === 0) {
      container.innerHTML = '<div class="muted">Kayıtlı sipariş bulunamadı.</div>';
      return;
    }

    container.innerHTML = groupedOrders.map(group => this.renderCompanyOrdersGroup(group)).join('');
  }

  /**
   * Bir şirketin siparişlerini render eder
   */
  renderCompanyOrdersGroup(group) {
    const rows = (group.orders || []).map((o) => {
      const itemsHtml = (o.items || []).map((it, idx) => {
        const qty = Number(it.quantity) || 0;
        const unitPrice = Number(it.unitPrice ?? 0);
        const lineTotal = Number(it.lineTotal ?? unitPrice * qty);
        const unitLabel = it.unit ? it.unit : 'ADET';
        const priceText = ` × ${this.formatCurrency(unitPrice)} = ${this.formatCurrency(lineTotal)}`;
        return `<span data-order-id="${o.id}" data-item-idx="${idx}" data-item-id="${it.id || ''}" class="order-item">${it.productName || '-'} - ${qty} ${unitLabel}${priceText}</span>`;
      }).join('<br>');
      
      const dateText = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';
      const fallbackTotal = (o.items || []).reduce((sum, it) => {
        const qty = Number(it.quantity) || 0;
        const price = Number(it.unitPrice ?? 0);
        return sum + qty * price;
      }, 0);
      const orderTotal = Number(o.orderTotal ?? fallbackTotal);
      const orderTotalText = this.formatCurrency(orderTotal);
      
      return `
        <tr>
          <td>#${o.id}</td>
          <td>${dateText}</td>
          <td class="items-cell" data-order-id="${o.id}">${itemsHtml || '-'}</td>
          <td style="text-align:right;">${orderTotalText}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="stack">
        <h3>${group.companyName}</h3>
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Sipariş ID</th>
                <th>Tarih</th>
                <th>Kalemler</th>
                <th style="text-align:right;">Toplam Tutar (TL)</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /**
   * Sipariş kalemi düzenleme modalını açar
   */
  openOrderItemModal(item) {
    const modal = document.getElementById('order-edit-modal');
    const formEl = document.getElementById('edit-form');
    
    if (!modal || !formEl) return;

    formEl.innerHTML = `
      <div class="form-group">
        <label>Ürün Adı</label>
        <input type="text" id="item-name" value="${item.productName || ''}" disabled class="file-input">
      </div>
      <div class="form-group">
        <label>Birim</label>
        <input type="text" id="item-unit" value="${item.unit || 'ADET'}" class="file-input">
      </div>
      <div class="form-group">
        <label>Miktar</label>
        <input type="number" id="item-qty" value="${item.quantity || 0}" class="file-input">
      </div>
      <div class="form-group">
        <label>Birim Fiyatı (TL)</label>
        <input type="number" id="item-price" value="${(Number(item.unitPrice) || 0).toFixed(2)}" step="0.01" class="file-input">
      </div>
    `;

    modal.classList.remove('hidden');
  }

  /**
   * Modalı kapat
   */
  closeOrderItemModal() {
    const modal = document.getElementById('order-edit-modal');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  /**
   * Modal durum mesajı göster
   */
  showModalStatus(message, isError = false) {
    const statusEl = document.getElementById('edit-status');
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.classList.remove('error-text', 'success-text');
      statusEl.classList.add(isError ? 'error-text' : 'success-text');
    }
  }

  /**
   * Modal form verilerini al
   */
  getModalFormData() {
    return {
      unit: document.getElementById('item-unit')?.value.trim() || '',
      quantity: Number(document.getElementById('item-qty')?.value) || 0,
      unitPrice: Number(document.getElementById('item-price')?.value) || 0
    };
  }

  renderProductTable(products) {
    if (!products || products.length === 0) {
      return '<div class="muted">Henüz ürün bulunmuyor.</div>';
    }

    let rows = '';
    products.forEach(product => {
      rows += `
        <tr>
          <td>${product.name || '-'}</td>
          <td>${product.barcode || '-'}</td>
          <td>${product.category || '-'}</td>
          <td>${this.formatCurrency(product.purchasePrice)}</td>
          <td>${this.formatCurrency(product.sellingPrice)}</td>
          <td>${product.stock || 0}</td>
          <td>
            <button class="secondary-btn edit-product-btn" data-id="${product.id}">Düzenle</button>
            <button class="danger-btn delete-product-btn" data-id="${product.id}">Sil</button>
          </td>
        </tr>
      `;
    });

    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>Ürün Adı</th>
            <th>Barkod</th>
            <th>Kategori</th>
            <th>Alış Fiyatı</th>
            <th>Satış Fiyatı</th>
            <th>Stok</th>
            <th>İşlemler</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;
  }

  formatCurrency(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '-';
    return '₺' + num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
