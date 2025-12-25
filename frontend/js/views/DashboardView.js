/**
 * DashboardView
 * Dashboard sayfası için view
 */
import { BaseView } from './BaseView.js';

export class DashboardView extends BaseView {
  constructor(container) {
    super(container);
  }

  render() {
    const html = `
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
            <p>Satış yapacağınız şirketleri yönetin.</p>
          </button>
          <button class="tile tile-btn" data-page="pricing">
            <h3>Fiyatlandırma</h3>
            <p>Alış ve satış fiyatlarını yönetin.</p>
          </button>
          <button class="tile tile-btn" data-page="billing">
            <h3>Faturalama</h3>
            <p>Fatura oluşturma ve yönetim işlemleri.</p>
          </button>
          <button class="tile tile-btn" data-page="profit">
            <h3>Kâr Analizi</h3>
            <p>Tarih aralığına göre toplam satış, maliyet ve kâr.</p>
          </button>
        </div>
      </section>
    `;
    super.render(html);
  }
}
