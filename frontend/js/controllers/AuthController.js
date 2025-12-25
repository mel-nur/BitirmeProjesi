/**
 * AuthController
 * Kimlik doğrulama işlemlerini yönetir
 */
import { BaseController } from './BaseController.js';
import { User } from '../models/User.js';
import { appState } from '../models/AppState.js';

export class AuthController extends BaseController {
  constructor(view, apiService) {
    super(view);
    this.apiService = apiService;
  }

  init() {
    this.attachLoginEvents();
  }

  attachLoginEvents() {
    const form = document.getElementById('login-form');
    const toggleRegisterBtn = document.getElementById('toggle-register-btn');

    if (form) {
      form.addEventListener('submit', (e) => this.handleLogin(e));
    }

    if (toggleRegisterBtn) {
      toggleRegisterBtn.addEventListener('click', () => this.showRegister());
    }
  }

  attachRegisterEvents() {
    const form = document.getElementById('register-form');
    const toggleLoginBtn = document.getElementById('toggle-login-btn');

    if (form) {
      form.addEventListener('submit', (e) => this.handleRegister(e));
    }

    if (toggleLoginBtn) {
      toggleLoginBtn.addEventListener('click', () => this.showLogin());
    }
  }

  showLogin() {
    this.view.renderLogin();
    this.attachLoginEvents();
  }

  showRegister() {
    this.view.renderRegister();
    this.attachRegisterEvents();
  }

  async handleLogin(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const username = formData.get('username').trim();
    const password = formData.get('password').trim();

    if (!username || !password) {
      this.view.showLoginError('Kullanıcı adı ve şifre gereklidir.');
      return;
    }

    this.view.setLoginButtonState(true, 'Giriş yapılıyor...');

    try {
      const response = await this.apiService.post('/auth/login', { username, password });
      const token = response?.token || response?.jwt || response;

      if (!token || typeof token !== 'string') {
        throw new Error('Token alınamadı.');
      }

      const user = new User({ username, token });
      this.apiService.authToken = token;
      appState.setCurrentUser(user);

      // Dispatch event for app to handle navigation
      window.dispatchEvent(new CustomEvent('auth-success', { detail: { user } }));
    } catch (err) {
      this.view.showLoginError(err?.message || 'Giriş başarısız oldu.');
    } finally {
      this.view.setLoginButtonState(false, 'Giriş Yap');
    }
  }

  async handleRegister(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const username = formData.get('username').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password').trim();
    const passwordConfirm = formData.get('password-confirm').trim();

    // Validasyon
    if (!username || !email || !password || !passwordConfirm) {
      this.view.showRegisterError('Tüm alanları doldurunuz.');
      return;
    }

    if (password !== passwordConfirm) {
      this.view.showRegisterError('Şifreler eşleşmiyor.');
      return;
    }

    if (password.length < 6) {
      this.view.showRegisterError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (!email.includes('@')) {
      this.view.showRegisterError('Geçerli bir email adı girin.');
      return;
    }

    this.view.setRegisterButtonState(true, 'Kayıt yapılıyor...');

    try {
      const response = await this.apiService.post('/auth/register', { username, email, password });

      if (response?.success) {
        this.view.showRegisterSuccess(response.message || 'Kayıt başarıyla tamamlandı. Giriş yapınız.');
        event.target.reset();

        // 2 saniye sonra giriş sayfasına yönlendir
        setTimeout(() => {
          this.showLogin();
        }, 2000);
      } else {
        this.view.showRegisterError(response?.message || 'Kayıt başarısız oldu.');
      }
    } catch (err) {
      this.view.showRegisterError(err?.message || 'Kayıt sırasında bir hata oluştu.');
    } finally {
      this.view.setRegisterButtonState(false, 'Kayıt Ol');
    }
  }

  logout() {
    this.apiService.authToken = null;
    appState.reset();
    window.dispatchEvent(new CustomEvent('auth-required'));
  }
}
