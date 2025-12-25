import { apiService, TOKEN_KEY } from './apiService.js';
import { CustomerController } from './js/controllers/CustomerController.js';
import { CustomerView } from './js/views/CustomerView.js';

const headerEl = document.getElementById('app-header');
const mainContent = document.getElementById('main-content');
const logoutBtn = document.getElementById('logout-btn');
const navLinks = () => document.querySelectorAll('.nav-link');

const state = {
  parsedItems: [],
  selectedCustomerId: '',
  customers: [],
  products: [],
};

const formatCurrency = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return '-';
  return num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

const pages = {
  dashboard: () => renderDashboard(),
  orders: () => renderOrderEntryPage(),
  weekly: () => renderWeekly(),
  products: () => renderProductManagerPage(),
  customers: () => renderCustomerPage(),
  pricing: () => renderPricingPage(),
  billing: () => renderBilling(),
  profit: () => renderProfit(),
};

function hasToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

function setActiveNav(pageId) {
  navLinks().forEach((btn) => {
    const isActive = btn.dataset.page === pageId;
    btn.classList.toggle('active', isActive);
  });
}

function renderLogin() {
  headerEl.classList.add('hidden');
  mainContent.innerHTML = `
    <section class="auth-container">
      <div class="auth-card">
        <h1>Giriş Yap</h1>
        <p>Hesabınıza erişmek için kullanıcı adı ve şifrenizi girin.</p>
        <form id="login-form">
          <div class="form-group">
            <label for="username">Kullanıcı Adı</label>
            <input id="username" name="username" type="text" autocomplete="username" required>
          </div>
          <div class="form-group">
            <label for="password">Şifre</label>
            <input id="password" name="password" type="password" autocomplete="current-password" required>
          </div>
          <button id="login-submit" class="primary-btn" type="submit">Giriş Yap</button>
          <div class="form-error" id="login-error"></div>
        </form>
        <div class="auth-footer">
          <p>Hesabınız yok mu? <button id="toggle-register-btn" class="link-btn" type="button">Kayıt Olun</button></p>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');
  const submitBtn = document.getElementById('login-submit');
  const toggleRegisterBtn = document.getElementById('toggle-register-btn');

  toggleRegisterBtn.addEventListener('click', renderRegister);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorEl.textContent = '';

    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const password = formData.get('password').trim();

    if (!username || !password) {
      errorEl.textContent = 'Kullanıcı adı ve şifre gereklidir.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Giriş yapılıyor...';

    try {
      const response = await apiService.post('/auth/login', { username, password });
      const token = response?.token || response?.jwt || response;

      if (!token || typeof token !== 'string') {
        throw new Error('Token alınamadı.');
      }

      apiService.authToken = token;
      renderPage('dashboard');
    } catch (err) {
      errorEl.textContent = err?.message || 'Giriş başarısız oldu.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Giriş Yap';
    }
  });
}

function renderRegister() {
  headerEl.classList.add('hidden');
  mainContent.innerHTML = `
    <section class="auth-container">
      <div class="auth-card">
        <h1>Kayıt Ol</h1>
        <p>Yeni bir hesap oluşturmak için bilgilerinizi girin.</p>
        <form id="register-form">
          <div class="form-group">
            <label for="reg-username">Kullanıcı Adı</label>
            <input id="reg-username" name="username" type="text" autocomplete="username" required>
          </div>
          <div class="form-group">
            <label for="reg-email">Email</label>
            <input id="reg-email" name="email" type="email" autocomplete="email" required>
          </div>
          <div class="form-group">
            <label for="reg-password">Şifre</label>
            <input id="reg-password" name="password" type="password" autocomplete="new-password" required>
          </div>
          <div class="form-group">
            <label for="reg-password-confirm">Şifre (Tekrar)</label>
            <input id="reg-password-confirm" name="password-confirm" type="password" autocomplete="new-password" required>
          </div>
          <button id="register-submit" class="primary-btn" type="submit">Kayıt Ol</button>
          <div class="form-error" id="register-error"></div>
          <div class="form-success" id="register-success"></div>
        </form>
        <div class="auth-footer">
          <p>Zaten hesabınız var mı? <button id="toggle-login-btn" class="link-btn" type="button">Giriş Yapın</button></p>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('register-form');
  const errorEl = document.getElementById('register-error');
  const successEl = document.getElementById('register-success');
  const submitBtn = document.getElementById('register-submit');
  const toggleLoginBtn = document.getElementById('toggle-login-btn');

  toggleLoginBtn.addEventListener('click', renderLogin);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorEl.textContent = '';
    successEl.textContent = '';

    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password').trim();
    const passwordConfirm = formData.get('password-confirm').trim();

    // Validasyon
    if (!username || !email || !password || !passwordConfirm) {
      errorEl.textContent = 'Tüm alanları doldurunuz.';
      return;
    }

    if (password !== passwordConfirm) {
      errorEl.textContent = 'Şifreler eşleşmiyor.';
      return;
    }

    if (password.length < 6) {
      errorEl.textContent = 'Şifre en az 6 karakter olmalıdır.';
      return;
    }

    if (!email.includes('@')) {
      errorEl.textContent = 'Geçerli bir email adı girin.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Kayıt yapılıyor...';

    try {
      const response = await apiService.post('/auth/register', { username, email, password });

      if (response?.success) {
        successEl.textContent = response.message || 'Kayıt başarıyla tamamlandı. Giriş yapınız.';
        form.reset();
        
        // 2 saniye sonra giriş sayfasına yönlendir
        setTimeout(() => {
          renderLogin();
        }, 2000);
      } else {
        errorEl.textContent = response?.message || 'Kayıt başarısız oldu.';
      }
    } catch (err) {
      errorEl.textContent = err?.message || 'Kayıt sırasında bir hata oluştu.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kayıt Ol';
    }
  });
}
function renderDashboard() {
  mainContent.innerHTML = `
    <section class="dashboard">
      <div class="hero-card">
        <h2>Hoş geldiniz</h2>
        <p>Giriş yaptığınız için teşekkürler. Aşağıdaki kısayollardan işlemlerinize başlayın.</p>
      </div>
      <h3 class="section-title">Hızlı erişim</h3>
      <div class="tiles">
        <button class="tile tile-btn" data-page="orders">
          <h3>Sipariş Giriş</h3>
          <p>Yeni sipariş detaylarını hızla ekleyin.</p>
        </button>
        <button class="tile tile-btn" data-page="weekly">
          <h3>Haftalık Toplamlar</h3>
          <p>Haftalık satış ve sipariş özetlerini görün.</p>
        </button>
        <button class="tile tile-btn" data-page="products">
          <h3>Ürün Yönetimi</h3>
          <p>Ürün listesi ve stok ayarlarını yönetin.</p>
        </button>
        <button class="tile tile-btn" data-page="customers">
          <h3>Müşteri Yönetimi</h3>
          <p>Satış yapacağımız şirketleri yönetin.</p>
        </button>
        <button class="tile tile-btn" data-page="pricing">
          <h3>Fiyatlandırma</h3>
          <p>Alış ve satış fiyatlarını yönetin.</p>
        </button>
        <button class="tile tile-btn" data-page="profit">
          <h3>Kâr Analizi</h3>
          <p>Tarih aralığına göre toplam satış, maliyet ve kâr.</p>
        </button>
      </div>
    </section>
  `;

  // Tile butonlarına event listener'ı ekle
  mainContent.querySelectorAll('.tile-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const page = btn.dataset.page;
      if (page) {
        renderPage(page);
      }
    });
  });
}

function renderWeekly() {
  setActiveNav('weekly');
  
  // Varsayılan tarih aralığı (son 7 gün)
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  mainContent.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <h2>Haftalık Toplamlar</h2>
      </div>
      
      <div class="inline-form" style="margin-bottom: 20px;">
        <div class="form-group">
          <label for="start-date">Başlangıç Tarihi</label>
          <input id="start-date" type="date" class="file-input" value="${startDate.toISOString().split('T')[0]}" />
        </div>
        <div class="form-group">
          <label for="end-date">Bitiş Tarihi</label>
          <input id="end-date" type="date" class="file-input" value="${endDate.toISOString().split('T')[0]}" />
        </div>
        <div class="form-group" style="display: flex; align-items: flex-end;">
          <button class="primary-btn" id="filter-weekly" style="width: 100%;">Filtrele</button>
        </div>
      </div>
      
      <div id="weekly-body" class="stack"></div>
    </div>
  `;

  document.getElementById('filter-weekly').addEventListener('click', () => {
    const start = document.getElementById('start-date').value;
    const end = document.getElementById('end-date').value;
    loadWeeklySummary(start, end);
  });
  
  // İlk yüklemede varsayılan tarihlerle yükle
  loadWeeklySummary(startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]);
}

function renderProfit() {
  setActiveNav('profit');

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);

  mainContent.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <h2>Kâr Analizi</h2>
      </div>
      <div class="inline-form" style="margin-bottom: 20px;">
        <div class="form-group">
          <label for="pa-start-date">Başlangıç Tarihi</label>
          <input id="pa-start-date" type="date" class="file-input" value="${startDate.toISOString().split('T')[0]}" />
        </div>
        <div class="form-group">
          <label for="pa-end-date">Bitiş Tarihi</label>
          <input id="pa-end-date" type="date" class="file-input" value="${endDate.toISOString().split('T')[0]}" />
        </div>
        <div class="form-group" style="display: flex; align-items: flex-end;">
          <button class="primary-btn" id="pa-filter" style="width: 100%;">Filtrele</button>
        </div>
      </div>

      <div id="pa-body" class="stack"></div>
    </div>
  `;

  document.getElementById('pa-filter').addEventListener('click', () => {
    const start = document.getElementById('pa-start-date').value;
    const end = document.getElementById('pa-end-date').value;
    loadSalesSummary(start, end);
  });

  loadSalesSummary(startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]);
}

async function loadSalesSummary(startDate, endDate) {
  const body = document.getElementById('pa-body');
  if (!body) return;
  body.innerHTML = '<div class="muted">Yükleniyor...</div>';

  try {
    const url = `/api/v1/orders/sales-summary?startDate=${startDate}&endDate=${endDate}`;
    const summary = await apiService.get(url);

    if (!summary) {
      body.innerHTML = '<div class="muted">Veri bulunamadı.</div>';
      return;
    }

    const qty = summary.totalQuantity || 0;
    const revenue = formatCurrency(summary.totalRevenue || 0);
    const cost = formatCurrency(summary.totalCost || 0);
    const profit = formatCurrency(summary.totalProfit || 0);

    body.innerHTML = `
      <p class="muted" style="margin: 0 0 12px;">
        ${startDate} - ${endDate} tarihleri arası özet
      </p>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-title">Toplam Satılan Miktar</div>
          <div class="kpi-value">${qty}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Satış</div>
          <div class="kpi-value">₺ ${revenue}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Maliyet</div>
          <div class="kpi-value">₺ ${cost}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Toplam Kâr</div>
          <div class="kpi-value ${Number(summary.totalProfit) < 0 ? 'error-text' : 'success-text'}">₺ ${profit}</div>
        </div>
      </div>
    `;
  } catch (err) {
    body.innerHTML = `<div class="error-text">Veriler alınamadı: ${err?.message || ''}</div>`;
  }
}

async function loadWeeklySummary(startDate, endDate) {
  const body = document.getElementById('weekly-body');
  if (!body) return;
  body.innerHTML = '<div class="muted">Yükleniyor...</div>';

  try {
    // Tarihe göre filtrelenmiş ürün toplamlarını çek
    const url = `/api/v1/orders/product-totals?startDate=${startDate}&endDate=${endDate}`;
    const productTotals = await apiService.get(url);
    
    if (!Array.isArray(productTotals) || !productTotals.length) {
      body.innerHTML = '<div class="muted">Seçilen tarih aralığında sipariş bulunamadı.</div>';
      return;
    }

    const rows = productTotals
      .map(
        (p) => `
          <tr>
            <td>${p.productName || '-'}</td>
            <td><strong>${p.totalQuantity || 0}</strong></td>
          </tr>`
      )
      .join('');

    body.innerHTML = `
      <p class="muted" style="margin: 0 0 12px;">
        ${startDate} - ${endDate} tarihleri arasındaki ürün toplamları
      </p>
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Ürün Adı</th>
              <th>Toplam Miktar</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="muted" style="margin-top: 12px;">
        Toplam <strong>${productTotals.length}</strong> farklı ürün
      </p>
    `;
  } catch (err) {
    body.innerHTML = `<div class="error-text">Veriler alınamadı: ${err?.message || ''}</div>`;
  }
}

function renderBilling() {
  mainContent.innerHTML = `
    <div class="hero-card">
      <h2>Faturalama</h2>
      <p>Fatura oluşturma ve gönderme işlemleri buraya gelecek.</p>
    </div>
  `;
}

function renderCustomerPage() {
  setActiveNav('customers');
  const view = new CustomerView(mainContent);
  view.render();
  const controller = new CustomerController(view, apiService);
  controller.init();
}

function renderPricingPage() {
  setActiveNav('pricing');
  mainContent.innerHTML = `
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

  document.getElementById('refresh-pricing').addEventListener('click', loadPricingProducts);
  document.getElementById('refresh-catalog').addEventListener('click', loadCatalogProducts);
  loadPricingProducts();
  loadCatalogProducts();
}

function renderOrderEntryPage() {
  setActiveNav('orders');
  mainContent.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <h2>Sipariş Girişi</h2>
        <span class="badge">AI Destekli</span>
      </div>
      <div class="stack">
        <div class="inline-form">
          <div class="form-group">
            <label for="customer-name">Müşteri Şirketi</label>
            <input id="customer-name" type="text" class="file-input" placeholder="Şirket adını girin" />
          </div>
          
          <div class="form-group">
            <label for="order-date">Sipariş Tarihi ve Saati</label>
            <input id="order-date" type="datetime-local" class="file-input" required />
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

  const customerNameEl = document.getElementById('customer-name');
  const orderDateEl = document.getElementById('order-date');
  const fileEl = document.getElementById('order-file');
  const textEl = document.getElementById('order-text');
  const analyzeBtn = document.getElementById('analyze-btn');
  const statusEl = document.getElementById('upload-status');
  const imageInputArea = document.getElementById('image-input-area');
  const textInputArea = document.getElementById('text-input-area');
  const inputMethodRadios = document.querySelectorAll('input[name="input-method"]');

  // Bugünün tarih ve saatini varsayılan olarak ayarla
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  orderDateEl.value = `${year}-${month}-${day}T${hours}:${minutes}`;

  // Giriş yöntemi değişikliğini dinle
  inputMethodRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const method = e.target.value;
      if (method === 'image') {
        imageInputArea.style.display = 'block';
        textInputArea.style.display = 'none';
      } else {
        imageInputArea.style.display = 'none';
        textInputArea.style.display = 'block';
      }
      statusEl.textContent = '';
      statusEl.classList.remove('error-text', 'success-text');
    });
  });

  analyzeBtn.addEventListener('click', async () => {
    statusEl.textContent = '';
    const customerName = (customerNameEl.value || '').trim();
    const orderDate = orderDateEl.value;
    const selectedMethod = document.querySelector('input[name="input-method"]:checked')?.value;

    if (!customerName) {
      statusEl.textContent = 'Lütfen müşteri şirket adını giriniz.';
      statusEl.classList.add('error-text'); 
      return;
    }

    if (!orderDate) {
      statusEl.textContent = 'Lütfen sipariş tarihini seçiniz.';
      statusEl.classList.add('error-text');
      return;
    }

    if (selectedMethod === 'image') {
      // Görsel ile sipariş girişi
      const files = Array.from(fileEl.files || []);
      if (!files.length) {
        statusEl.textContent = 'Lütfen en az bir görsel seçin.';
        statusEl.classList.add('error-text');
        return;
      }

      analyzeBtn.disabled = true;
      analyzeBtn.textContent = 'Yükleniyor...';
      statusEl.classList.remove('error-text', 'success-text');
      statusEl.textContent = 'Görseller analiz ediliyor...';

      try {
        const allItems = [];
        const uploadedNames = [];
        for (const f of files) {
          const fd = new FormData();
          fd.append('file', f);
          const resp = await apiService.post('/api/ai/analyze-image', fd);
          const items = resp?.parsed_items || resp?.parsedItems || [];
          if (Array.isArray(items)) {
            allItems.push(...items);
          }
          if (f?.name) uploadedNames.push(f.name);
        }

        state.parsedItems = allItems;
        state.selectedCustomerId = customerName;
        state.uploadedFileNames = uploadedNames;
        state.orderDate = orderDate;

        renderOrderConfirmationPage();
      } catch (err) {
        console.error('Analyze error:', err);
        statusEl.textContent = err?.message || 'Ayrıştırma başarısız oldu.';
        statusEl.classList.add('error-text');
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'AI ile Ayrıştır';
      }
    } else if (selectedMethod === 'text') {
      // Metin ile sipariş girişi
      const orderText = (textEl.value || '').trim();
      if (!orderText) {
        statusEl.textContent = 'Lütfen sipariş metnini girin.';
        statusEl.classList.add('error-text');
        return;
      }

      analyzeBtn.disabled = true;
      analyzeBtn.textContent = 'İşleniyor...';
      statusEl.classList.remove('error-text', 'success-text');
      statusEl.textContent = 'Metin analiz ediliyor...';

      try {
        const resp = await apiService.post('/api/v1/products/analyze-text', { text: orderText });
        const items = resp?.parsed_items || resp?.parsedItems || [];

        state.parsedItems = items;
        state.selectedCustomerId = customerName;
        state.orderDate = orderDate;
        state.uploadedFileNames = [];

        renderOrderConfirmationPage();
      } catch (err) {
        console.error('Analyze text error:', err);
        statusEl.textContent = err?.message || 'Metin ayrıştırma başarısız oldu.';
        statusEl.classList.add('error-text');
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'AI ile Ayrıştır';
      }
    }
  });
}

function renderOrderConfirmationPage() {
  setActiveNav('orders');
  if (!state.parsedItems.length) {
    mainContent.innerHTML = `
      <div class="card">
        <h2>Onay Tablosu</h2>
        <p class="muted">Önce bir dosya yükleyip ayrıştırın.</p>
        <button class="secondary-btn" id="back-to-upload">Geri dön</button>
      </div>
    `;
    document.getElementById('back-to-upload').addEventListener('click', () => renderOrderEntryPage());
    return;
  }

  const rows = state.parsedItems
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

  mainContent.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <h2>Onay Tablosu</h2>
        <span class="badge">${state.parsedItems.length} kayıt</span>
      </div>
      <p class="muted">Müşteri: <strong>${state.selectedCustomerId || '-'}</strong> | Tarih: <strong>${state.orderDate || '-'}</strong></p>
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

  mainContent.querySelectorAll('[data-index][data-field="quantity"]').forEach((cell) => {
    cell.addEventListener('blur', () => updateParsedItem(cell));
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        cell.blur();
      }
    });
  });

  document.getElementById('back-to-upload').addEventListener('click', () => renderOrderEntryPage());
  document.getElementById('confirm-btn').addEventListener('click', async () => {
    const statusEl = document.getElementById('confirm-status');
    statusEl.textContent = 'Kaydediliyor...';
    statusEl.classList.remove('error-text', 'success-text');

    try {
      const payload = {
        customerName: state.selectedCustomerId,
        orderDate: state.orderDate,
        items: state.parsedItems.map(i => ({
          productName: i.productName,
          quantity: Number(i.quantity) || 0,
          unit: i.unit || 'ADET'
        })),
        imageFileNames: Array.isArray(state.uploadedFileNames) ? state.uploadedFileNames : []
      };
      await apiService.post('/api/v1/orders', payload);
      statusEl.textContent = 'Sipariş kaydedildi.';
      statusEl.classList.add('success-text');
    } catch (err) {
      statusEl.textContent = err?.message || 'Sipariş kaydı başarısız.';
      statusEl.classList.add('error-text');
    }
  });
}

function renderProductManagerPage() {
  setActiveNav('products');
  mainContent.innerHTML = `
    <div class="card" style="margin-top:12px;">
      <div class="flex-between">
        <h2>Okunan Siparişler (Şirket Bazlı)</h2>
        <button class="secondary-btn" id="refresh-orders">Yenile</button>
      </div>
      <div id="orders-by-company" class="stack"></div>
    </div>
  `;

  document.getElementById('refresh-orders').addEventListener('click', loadOrdersByCompany);
  loadOrdersByCompany();
}

async function populateCustomers(selectEl, statusEl) {
  selectEl.innerHTML = '<option value="">Yükleniyor...</option>';
  try {
    const customers = await apiService.get('/api/v1/customers');
    state.customers = customers || [];
    if (!state.customers.length) {
      selectEl.innerHTML = '<option value="">Müşteri bulunamadı</option>';
      return;
    }
    selectEl.innerHTML = '<option value="">Müşteri seçin</option>' +
      state.customers.map((c) => `<option value="${c.id}">${c.name || c.companyName || 'Müşteri'} (#${c.id})</option>`).join('');
  } catch (err) {
    selectEl.innerHTML = '<option value="">Hata oluştu</option>';
    statusEl.textContent = err?.message || 'Müşteriler alınamadı.';
    statusEl.classList.add('error-text');
  }
}

async function loadOrdersByCompany() {
  const container = document.getElementById('orders-by-company');
  if (!container) return;
  container.innerHTML = '<div class="muted">Yükleniyor...</div>';
  try {
    const grouped = await apiService.get('/api/v1/orders/by-company');
    if (!Array.isArray(grouped) || !grouped.length) {
      container.innerHTML = '<div class="muted">Kayıtlı sipariş bulunamadı.</div>';
      return;
    }
    container.innerHTML = grouped.map(group => renderCompanyOrders(group)).join('');

    // Sipariş kalemlerine click handler ekle
    setTimeout(() => {
      document.querySelectorAll('.order-item').forEach((span) => {
        span.style.cursor = 'pointer';
        span.addEventListener('click', (e) => {
          const orderId = Number(span.dataset.orderId);
          const itemIdx = Number(span.dataset.itemIdx);
          openOrderItemEditor(orderId, itemIdx, grouped);
        });
      });
    }, 0);
  } catch (err) {
    container.innerHTML = `<div class="error-text">Siparişler alınamadı: ${err?.message || ''}</div>`;
  }
}

function renderCompanyOrders(group) {
  const rows = (group.orders || []).map((o) => {
    const itemsHtml = (o.items || []).map((it, idx) => {
      const qty = Number(it.quantity) || 0;
      const unitPrice = Number(it.unitPrice ?? 0);
      const lineTotal = Number(it.lineTotal ?? unitPrice * qty);
      const unitLabel = it.unit ? it.unit : 'ADET';
      const priceText = ` × ${formatCurrency(unitPrice)} = ${formatCurrency(lineTotal)}`;
      return `<span data-order-id="${o.id}" data-item-idx="${idx}" class="order-item">${it.productName || '-'} - ${qty} ${unitLabel}${priceText}</span>`;
    }).join('<br>');
    const dateText = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';
    const fallbackTotal = (o.items || []).reduce((sum, it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice ?? 0);
      return sum + qty * price;
    }, 0);
    const orderTotal = Number(o.orderTotal ?? fallbackTotal);
    const orderTotalText = formatCurrency(orderTotal);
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
    </div>
  `;
}

async function loadProducts() {
  const body = document.getElementById('products-body');
  if (!body) return;
  body.innerHTML = '<div class="muted">Yükleniyor...</div>';
  try {
    const products = await apiService.get('/api/v1/products');
    state.products = Array.isArray(products) ? products : [];
    renderProductsTable(body);
  } catch (err) {
    body.innerHTML = `<div class="error-text">Ürünler alınamadı: ${err?.message || ''}</div>`;
  }
}

async function loadPricingProducts() {
  const body = document.getElementById('pricing-body');
  if (!body) return;
  body.innerHTML = '<div class="muted">Yükleniyor...</div>';
  try {
    const products = await apiService.get('/api/v1/products');
    state.products = Array.isArray(products) ? products : [];
    renderPricingTable(body);
  } catch (err) {
    body.innerHTML = `<div class="error-text">Ürünler alınamadı: ${err?.message || ''}</div>`;
  }
}

async function loadCatalogProducts() {
  const body = document.getElementById('catalog-body');
  if (!body) return;
  body.innerHTML = '<div class="muted">Yükleniyor...</div>';
  try {
    const resp = await apiService.get('/api/v1/products/catalog');
    const products = Array.isArray(resp) ? resp : resp?.products;
    renderCatalogTable(body, Array.isArray(products) ? products : []);
  } catch (err) {
    body.innerHTML = `<div class="error-text">Katalog alınamadı: ${err?.message || ''}</div>`;
  }
}

function renderProductsTable(container) {
  if (!state.products.length) {
    container.innerHTML = '<div class="muted">Ürün bulunamadı.</div>';
    return;
  }

  const rows = state.products
    .map(
      (p) => `
        <tr>
          <td>${p.id}</td>
          <td>${p.name || '-'}</td>
          <td contenteditable="true" data-id="${p.id}" data-field="unit">${p.unit || 'ADET'}</td>
          <td contenteditable="true" data-id="${p.id}" data-field="currentStock">${p.currentStock ?? ''}</td>
          <td contenteditable="true" data-id="${p.id}" data-field="purchasePrice">${p.purchasePrice ?? ''}</td>
          <td contenteditable="true" data-id="${p.id}" data-field="salePrice">${p.salePrice ?? ''}</td>
        </tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Ürün</th>
            <th>Birim</th>
            <th>Stok</th>
            <th>Alış Fiyatı</th>
            <th>Satış Fiyatı</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="table-footer">Hücrelere tıklayıp değeri düzenleyin; Enter ile kaydedilir.</div>
    <div id="products-status" class="status-text"></div>
  `;

  container.querySelectorAll('[data-id][data-field]').forEach((cell) => {
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        cell.blur();
      }
    });
    cell.addEventListener('blur', () => updateProductField(cell));
  });
}

function renderPricingTable(container) {
  if (!state.products.length) {
    container.innerHTML = '<div class="muted">Ürün bulunamadı.</div>';
    return;
  }

  const rows = state.products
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

  container.querySelectorAll('[data-id][data-field]').forEach((cell) => {
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        cell.blur();
      }
    });
    cell.addEventListener('blur', () => updateProductField(cell));
  });
}

function renderCatalogTable(container, products = []) {
  if (!products.length) {
    container.innerHTML = '<div class="muted">Katalog boş.</div>';
    return;
  }

  const rows = products
    .map((name, idx) => {
      const existing = (state.products || []).find(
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

  container.querySelectorAll('button[data-action="save-catalog"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const name = decodeURIComponent(btn.dataset.name || '');
      const inputs = container.querySelectorAll(`input[data-catalog-name="${encodeURIComponent(name)}"]`);
      const statusEl = document.getElementById('catalog-status');
      const values = {};
      inputs.forEach((inp) => {
        values[inp.dataset.field] = inp.value.trim();
      });
      const purchaseNum = Number((values.purchasePrice || '').replace(',', '.'));
      const saleNum = Number((values.salePrice || '').replace(',', '.'));
      if (Number.isNaN(purchaseNum) || Number.isNaN(saleNum)) {
        statusEl.textContent = 'Geçersiz fiyat değeri';
        statusEl.classList.add('error-text');
        return;
      }
      try {
        await apiService.post('/api/v1/products/upsert-by-name', {
          name,
          purchasePrice: purchaseNum,
          salePrice: saleNum,
        });
        statusEl.textContent = `${name} fiyatı kaydedildi`;
        statusEl.classList.remove('error-text');
        statusEl.classList.add('success-text');
        // Ürün listemizi tazeleyelim ki Pricing tablosu güncellensin
        await loadPricingProducts();
      } catch (err) {
        statusEl.textContent = err?.message || 'Kaydetme başarısız';
        statusEl.classList.add('error-text');
      }
    });
  });
}

function updateParsedItem(cell) {
  const idx = Number(cell.dataset.index);
  const value = cell.textContent.trim();
  const asNumber = Number(value);
  if (Number.isNaN(asNumber) || asNumber < 0) {
    cell.textContent = state.parsedItems[idx]?.quantity ?? '';
    return;
  }
  if (state.parsedItems[idx]) {
    state.parsedItems[idx].quantity = asNumber;
  }
}

async function updateProductField(cell) {
  const id = Number(cell.dataset.id);
  const field = cell.dataset.field;
  const value = cell.textContent.trim();
  const statusId = cell.dataset.statusId || 'products-status';
  const statusEl = document.getElementById(statusId) || { textContent: '', classList: { add() {}, remove() {} } };

  if (!value) return;

  const product = state.products.find((p) => p.id === id);
  if (!product) return;

  const numericFields = ['purchasePrice', 'salePrice', 'currentStock'];
  const isNumeric = numericFields.includes(field);

  let payloadValue;
  if (isNumeric) {
    const num = Number(value.replace(',', '.'));
    if (Number.isNaN(num)) {
      statusEl.textContent = 'Geçersiz sayı girdiniz.';
      statusEl.classList.add('error-text');
      return;
    }
    payloadValue = num;
  } else {
    payloadValue = value;
  }

  const payload = { ...product, [field]: payloadValue };

  try {
    await apiService.put(`/api/v1/products/${id}`, payload);
    statusEl.textContent = 'Güncellendi';
    statusEl.classList.remove('error-text');
    statusEl.classList.add('success-text');
    product[field] = payloadValue;
  } catch (err) {
    statusEl.textContent = err?.message || 'Güncelleme başarısız.';
    statusEl.classList.add('error-text');
    cell.textContent = product[field];
  }
}

async function openOrderItemEditor(orderId, itemIdx, groupedOrders) {
  // Siparişi bul
  let targetOrder = null;
  for (const group of groupedOrders) {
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
  const itemId = item.id;

  if (!itemId) {
    alert('Sipariş kalemi ID bulunamadı.');
    return;
  }
  const modal = document.getElementById('order-edit-modal');
  const formEl = document.getElementById('edit-form');
  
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

  // Modal aç
  modal.classList.remove('hidden');

  const saveBtn = document.getElementById('save-item-btn');
  const cancelBtn = document.getElementById('cancel-edit-btn');
  const overlay = document.getElementById('modal-overlay');
  const statusEl = document.getElementById('edit-status');

  const closeModal = () => {
    modal.classList.add('hidden');
  };

  overlay.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);

  saveBtn.addEventListener('click', async () => {
    statusEl.textContent = 'Kaydediliyor...';
    statusEl.classList.remove('error-text', 'success-text');
    
    try {
      const newUnit = document.getElementById('item-unit').value.trim();
      const newQty = Number(document.getElementById('item-qty').value);
      const newPrice = Number(document.getElementById('item-price').value);

      if (!newUnit) {
        statusEl.textContent = 'Birim adı boş olamaz.';
        statusEl.classList.add('error-text');
        return;
      }

      if (Number.isNaN(newQty) || newQty < 0) {
        statusEl.textContent = 'Miktar geçersiz.';
        statusEl.classList.add('error-text');
        return;
      }

      if (Number.isNaN(newPrice) || newPrice < 0) {
        statusEl.textContent = 'Fiyat geçersiz.';
        statusEl.classList.add('error-text');
        return;
      }

      // Find the item ID by iterating through the original order data
      if (!itemId) {
        statusEl.textContent = 'Sipariş kalemi ID bulunamadı.';
        statusEl.classList.add('error-text');
        return;
      }

      await apiService.put(`/api/v1/products/orders/${orderId}/items/${itemId}`, {
        unit: newUnit,
        quantity: newQty,
        unitPrice: newPrice
      });

      statusEl.textContent = 'Güncellendi!';
      statusEl.classList.add('success-text');
      
      setTimeout(() => {
        closeModal();
        loadOrdersByCompany();
      }, 1000);
    } catch (err) {
      statusEl.textContent = err?.message || 'Güncelleme başarısız.';
      statusEl.classList.add('error-text');
    }
  });
}

export function renderPage(pageId = 'dashboard') {
  if (!hasToken()) {
    renderLogin();
    return;
  }

  headerEl.classList.remove('hidden');
  const safePage = pages[pageId] ? pageId : 'dashboard';
  setActiveNav(safePage);
  pages[safePage]();
}

function initNavigation() {
  navLinks().forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      renderPage(btn.dataset.page);
    });
  });

  logoutBtn.addEventListener('click', () => {
    apiService.authToken = null;
    renderPage('dashboard');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  renderPage('dashboard');
});

// Geliştirici konsolu için erişilebilir olsun
window.renderPage = renderPage;

// Kimlik doğrulama gerektiğinde otomatik login ekranına yönlendir
window.addEventListener('auth-required', () => {
  renderLogin();
});
