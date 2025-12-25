/**
 * PricingView
 * Fiyatlandırma sayfası için view
 */
import { BaseView } from './BaseView.js';

export class PricingView extends BaseView {
  constructor(container) {
    super(container);
  }

  /**
   * Ana fiyatlandırma sayfasını render eder
   */
  renderPricingPage() {
    const html = `
      <div class="card">
        <div class="flex-between">
          <div>
            <h2>Fiyatlandırma</h2>
            <p class="muted" style="margin:4px 0 0;">Ürünlerin alış/satış fiyatlarını güncelleyin. Hücreye tıklayıp değeri yazın, Enter ile kaydedilir.</p>
          </div>
          <button class="secondary-btn" id="refresh-pricing">Yenile</button>
        </div>
        <div id="pricing-body" class="stack"></div>
      </div>
      <div class="card" style="margin-top:12px;">
        <div class="flex-between">
          <div>
            <h3>Data Kataloğu (products.json)</h3>
            <p class="muted" style="margin:4px 0 0;">AI servisinde kullanılan tüm ürün isimleri</p>
          </div>
          <button class="secondary-btn" id="refresh-catalog">Yenile</button>
        </div>
        <div id="catalog-body" class="stack"></div>
      </div>
    `;
    this.render(html);
  }

  /**
   * Fiyatlandırma tablosunu render eder - Database'deki ürünlerin fiyatlarını düzenlenebilir tabloda gösterir
   * @param {Array} products - Render edilecek ürün listesi
   */
  renderPricingTable(products) {
    const container = document.getElementById('pricing-body');
    if (!container) return;

    if (!products || products.length === 0) {
      container.innerHTML = '<div class="muted">Ürün bulunamadı.</div>';
      return;
    }

    const rows = products
      .map((p) => {
        const profit = (Number(p.salePrice) || 0) - (Number(p.purchasePrice) || 0);
        return `
          <tr>
            <td>${p.id}</td>
            <td>${p.name || '-'}</td>
            <td contenteditable="true" data-id="${p.id}" data-field="purchasePrice" data-status-id="pricing-status">${p.purchasePrice ?? ''}</td>
            <td contenteditable="true" data-id="${p.id}" data-field="salePrice" data-status-id="pricing-status">${p.salePrice ?? ''}</td>
            <td>${profit.toFixed(2)}</td>
          </tr>`;
      })
      .join('');

    container.innerHTML = `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ürün</th>
              <th>Alış Fiyatı</th>
              <th>Satış Fiyatı</th>
              <th>Birim Kar</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="table-footer">Hücreye yeni değeri yazın, Enter ile kaydedilir.</div>
      <div id="pricing-status" class="status-text"></div>
    `;
  }

  /**
   * Katalog tablosunu render eder - AI servisten gelen ürün isimleriyle database'deki ürünleri eşleştirir
   * @param {Array<string>} catalogProducts - AI servisinden gelen ürün isimleri
   * @param {Array<Object>} existingProducts - Database'de mevcut ürünler (fiyat bilgileriyle)
   */
  renderCatalogTable(catalogProducts, existingProducts) {
    const container = document.getElementById('catalog-body');
    if (!container) return;

    if (!catalogProducts || catalogProducts.length === 0) {
      container.innerHTML = '<div class="muted">Katalog boş.</div>';
      return;
    }

    const rows = catalogProducts
      .map((name, idx) => {
        // Ürün ismini büyük-küçük harf duyarsız olarak eşleştir
        const existing = (existingProducts || []).find(
          (p) => String(p.name || '').toUpperCase() === String(name || '').toUpperCase()
        );
        const purchaseVal = existing?.purchasePrice ?? '';
        const saleVal = existing?.salePrice ?? '';
        const btnLabel = existing ? 'Güncelle' : 'Kaydet';
        return `
        <tr>
          <td>${idx + 1}</td>
          <td>${name}</td>
          <td><input type="text" class="inline-input" data-catalog-name="${encodeURIComponent(name)}" data-field="purchasePrice" value="${purchaseVal}"></td>
          <td><input type="text" class="inline-input" data-catalog-name="${encodeURIComponent(name)}" data-field="salePrice" value="${saleVal}"></td>
          <td><button class="primary-btn small" data-action="save-catalog" data-name="${encodeURIComponent(name)}">${btnLabel}</button></td>
        </tr>`;
      })
      .join('');

    container.innerHTML = `
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Ürün Adı</th>
              <th>Alış Fiyatı</th>
              <th>Satış Fiyatı</th>
              <th>Aksiyon</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div id="catalog-status" class="status-text"></div>
    `;
  }

  /**
   * Fiyatlandırma yükleniyor göster
   */
  showPricingLoading() {
    const container = document.getElementById('pricing-body');
    if (container) {
      container.innerHTML = '<div class="muted">Yükleniyor...</div>';
    }
  }

  /**
   * Katalog yükleniyor göster
   */
  showCatalogLoading() {
    const container = document.getElementById('catalog-body');
    if (container) {
      container.innerHTML = '<div class="muted">Yükleniyor...</div>';
    }
  }

  /**
   * Durum mesajını göster
   */
  showStatus(statusId, message, isError = false) {
    const statusEl = document.getElementById(statusId);
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.classList.remove('error-text', 'success-text');
      statusEl.classList.add(isError ? 'error-text' : 'success-text');
    }
  }
}
