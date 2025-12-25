/**
 * OrderView
 * Sipariş giriş sayfası için view
 */
import { BaseView } from './BaseView.js';

export class OrderView extends BaseView {
  constructor(container) {
    super(container);
  }

  /**
   * Sipariş giriş sayfasını render eder
   */
  renderOrderEntryPage() {
    // Bugünün tarih ve saatini varsayılan olarak hazırla
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const defaultDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;

    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Sipariş Girişi</h2>
          <span class="badge">AI Destekli</span>
        </div>
        <div class="stack">
          <div class="inline-form">
            <div class="form-group">
              <label for="customer-name">Müşteri Şirketi</label>
              <select id="customer-name" class="file-input">
                <option value="">Müşteri seçin...</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="order-date">Sipariş Tarihi ve Saati</label>
              <input id="order-date" type="datetime-local" class="file-input" value="${defaultDateTime}" required />
            </div>
          </div>
          
          <!-- Sipariş Girdi Yöntem Seçimi -->
          <div class="form-group">
            <label>Sipariş Giriş Yöntemi</label>
            <div style="display: flex; gap: 12px; margin-top: 8px;">
              <label style="display: flex; align-items: center; gap: 8px;">
                <input type="radio" name="input-method" value="image" checked />
                <span>Görsel Yükleme</span>
              </label>
              <label style="display: flex; align-items: center; gap: 8px;">
                <input type="radio" name="input-method" value="text" />
                <span>Metin ile Giriş</span>
              </label>
            </div>
          </div>
          
          <!-- Görsel Yükleme Alanı -->
          <div id="image-input-area" class="inline-form">
            <div class="form-group">
              <label for="order-file">Ürün Görselleri (birden fazla seçilebilir)</label>
              <input id="order-file" type="file" class="file-input" accept=".jpg,.jpeg,.png,.pdf" multiple />
            </div>
          </div>
          
          <!-- Metin Giriş Alanı -->
          <div id="text-input-area" class="inline-form" style="display: none;">
            <div class="form-group">
              <label for="order-text">Sipariş Metni</label>
              <textarea id="order-text" class="file-input" rows="8" placeholder="Sipariş bilgilerini girin. Örnek:\n\nDomates 10 KG\nBiber 5 KG\nPatates 10 KG"></textarea>
              <small style="color: #666; font-size: 12px; margin-top: 4px; display: block;">Her satıra bir ürün yazın. Format: Ürün Adı Miktar Birim</small>
            </div>
          </div>
          
          <div class="flex-between">
            <button id="analyze-btn" class="primary-btn" style="max-width:220px">AI ile Ayrıştır</button>
            <div id="upload-status" class="status-text"></div>
          </div>
        </div>
      </div>
    `;
    this.render(html);
  }

  /**
   * Sipariş onay sayfasını render eder
   */
  renderOrderConfirmationPage(parsedItems, customerName, orderDate, uploadedFileNames) {
    if (!parsedItems || parsedItems.length === 0) {
      const html = `
        <div class="card">
          <h2>Onay Tablosu</h2>
          <p class="muted">Önce bir dosya yükleyip ayrıştırın.</p>
          <button class="secondary-btn" id="back-to-upload">Geri dön</button>
        </div>
      `;
      this.render(html);
      return;
    }

    const rows = parsedItems
      .map(
        (item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${item.productName || '-'}</td>
            <td contenteditable="true" data-index="${idx}" data-field="quantity">${item.quantity ?? ''}</td>
            <td>${item.unit || ''}</td>
          </tr>`
      )
      .join('');

    const html = `
      <div class="card">
        <div class="flex-between">
          <h2>Onay Tablosu</h2>
          <span class="badge">${parsedItems.length} kayıt</span>
        </div>
        <p class="muted">Müşteri: <strong>${customerName || '-'}</strong> | Tarih: <strong>${orderDate || '-'}</strong></p>
        <p class="muted">Miktar hücreleri düzenlenebilir. Gerekirse düzeltip kaydedin.</p>
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ürün</th>
                <th>Miktar</th>
                <th>Birim</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="flex-between" style="margin-top:12px;">
          <button class="secondary-btn" id="back-to-upload">Geri dön</button>
          <button class="primary-btn" id="confirm-btn" style="max-width:220px;">Onayla</button>
        </div>
        <div id="confirm-status" class="status-text"></div>
      </div>
    `;
    this.render(html);
  }

  /**
   * Görsel/metin input alanlarını göster/gizle
   */
  toggleInputMethod(method) {
    const imageArea = document.getElementById('image-input-area');
    const textArea = document.getElementById('text-input-area');
    
    if (method === 'image') {
      if (imageArea) imageArea.style.display = 'block';
      if (textArea) textArea.style.display = 'none';
    } else {
      if (imageArea) imageArea.style.display = 'none';
      if (textArea) textArea.style.display = 'block';
    }
  }

  /**
   * Durum mesajı göster
   */
  showStatus(message, isError = false) {
    const statusEl = document.getElementById('upload-status') || document.getElementById('confirm-status');
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.classList.remove('error-text', 'success-text');
      statusEl.classList.add(isError ? 'error-text' : 'success-text');
    }
  }

  /**
   * Durum mesajını temizle
   */
  clearStatus() {
    const statusEls = ['upload-status', 'confirm-status'];
    statusEls.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = '';
        el.classList.remove('error-text', 'success-text');
      }
    });
  }

  /**
   * Durum mesajını temizle
   */
  clearStatus() {
    const statusEls = ['upload-status', 'confirm-status'];
    statusEls.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = '';
        el.classList.remove('error-text', 'success-text');
      }
    });
  }

  /**
   * Form değerlerini al
   */
  getFormValues() {
    return {
      customerName: document.getElementById('customer-name')?.value.trim() || '',
      orderDate: document.getElementById('order-date')?.value || '',
      orderText: document.getElementById('order-text')?.value.trim() || '',
      files: Array.from(document.getElementById('order-file')?.files || []),
      selectedMethod: document.querySelector('input[name="input-method"]:checked')?.value || 'image'
    };
  }

  showParsedItems(items) {
    const section = document.getElementById('parsed-items-section');
    const list = document.getElementById('parsed-items-list');
    
    if (section) section.classList.remove('hidden');
    
    if (list && items.length > 0) {
      let html = '<table class="data-table"><thead><tr><th>Ürün</th><th>Miktar</th><th>Birim Fiyat</th></tr></thead><tbody>';
      items.forEach(item => {
        html += `
          <tr>
            <td>${item.productName || '-'}</td>
            <td>${item.quantity || 0}</td>
            <td>${this.formatCurrency(item.unitPrice)}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';
      list.innerHTML = html;
    }
  }

  showCustomerSelection(customers) {
    const section = document.getElementById('customer-selection-section');
    const select = document.getElementById('customer-select');
    
    if (section) section.classList.remove('hidden');
    
    if (select && customers.length > 0) {
      let options = '<option value="">Müşteri seçiniz</option>';
      customers.forEach(customer => {
        options += `<option value="${customer.id}">${customer.companyName}</option>`;
      });
      select.innerHTML = options;
    }
  }

  showOrderActions() {
    const section = document.getElementById('order-actions-section');
    if (section) section.classList.remove('hidden');
  }

  formatCurrency(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return '-';
    return '₺' + num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
