/**
 * BillingView
 * Faturalama sayfası için view
 */
import { BaseView } from './BaseView.js';

export class BillingView extends BaseView {
  constructor(container) {
    super(container);
  }

  /**
   * Faturalama sayfasını render eder
   */
  renderBillingPage() {
    const html = `
      <div class="hero-card">
        <h2>Faturalama</h2>
        <p>Fatura oluşturma ve gönderme işlemleri buraya gelecek.</p>
      </div>
      <div class="card" style="margin-top: 20px;">
        <h3>Yakında Eklenecek Özellikler</h3>
        <ul style="line-height: 2;">
          <li>Fatura oluşturma</li>
          <li>Fatura düzenleme</li>
          <li>Fatura yazdırma</li>
          <li>E-Fatura entegrasyonu</li>
          <li>Fatura geçmişi</li>
        </ul>
      </div>
    `;
    this.render(html);
  }
}
