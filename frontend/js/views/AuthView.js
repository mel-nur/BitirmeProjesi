/**
 * AuthView
 * Giriş ve kayıt sayfaları için view
 */
import { BaseView } from './BaseView.js';

export class AuthView extends BaseView {
  constructor(container) {
    super(container);
  }

  renderLogin() {
    const html = `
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
    this.render(html);
  }

  renderRegister() {
    const html = `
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
    this.render(html);
  }

  showLoginError(message) {
    const errorEl = document.getElementById('login-error');
    if (errorEl) errorEl.textContent = message;
  }

  showRegisterError(message) {
    const errorEl = document.getElementById('register-error');
    if (errorEl) errorEl.textContent = message;
  }

  showRegisterSuccess(message) {
    const successEl = document.getElementById('register-success');
    if (successEl) successEl.textContent = message;
  }

  setLoginButtonState(disabled, text) {
    const btn = document.getElementById('login-submit');
    if (btn) {
      btn.disabled = disabled;
      btn.textContent = text;
    }
  }

  setRegisterButtonState(disabled, text) {
    const btn = document.getElementById('register-submit');
    if (btn) {
      btn.disabled = disabled;
      btn.textContent = text;
    }
  }
}
