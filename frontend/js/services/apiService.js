/**
 * API Service - Backend ile HTTP iletişimi için merkezi servis
 * 
 * Bu servis şu özellikleri sağlar:
 * - JWT token bazlı kimlik doğrulama
 * - Otomatik header yönetimi
 * - Hata yakalama ve kullanıcı bilgilendirme
 * - Public ve private endpoint ayrımı
 * - JSON ve FormData desteği
 * 
 * @class ApiService
 */

// Varsayılan API base URL'i - production'da window.API_BASE_URL ile override edilebilir
const DEFAULT_API_BASE = window.API_BASE_URL || '';

// Authentication gerektirmeyen public GET endpoint'leri
// Şu anda boş - tüm endpoint'ler authentication gerektiriyor
const PUBLIC_GET_PATHS = new Set([
  // /api/v1/products artık authentication gerektiriyor (company_id filtreleme için)
  // /api/v1/products/catalog da authentication gerektiriyor
]);

// Debug mod - development için console log'ları açık, production'da kapalı olmalı
const DEBUG_MODE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

class ApiService {
  /**
   * ApiService constructor
   * @param {string} baseUrl - API'nin base URL'i (ör: http://localhost:8080)
   */
  constructor(baseUrl = DEFAULT_API_BASE) {
    this.baseUrl = baseUrl ? baseUrl.replace(/\/$/, '') : '';
  }

  /**
   * JWT token getter - localStorage'dan token'ı okur
   * @returns {string|null} JWT token veya null
   */
  get authToken() {
    return localStorage.getItem('jwtToken');
  }

  /**
   * JWT token setter - localStorage'a token'ı yazar
   * @param {string|null} token - Kaydedilecek JWT token (null ise siler)
   */
  set authToken(token) {
    if (token) {
      localStorage.setItem('jwtToken', token);
    } else {
      localStorage.removeItem('jwtToken');
    }
  }

  /**
   * HTTP request yapma metodu - tüm HTTP işlemleri bu metot üzerinden gider
   * 
   * @param {string} path - API endpoint path'i (ör: /api/v1/products)
   * @param {Object} options - Fetch API options
   * @param {string} options.method - HTTP metodu (GET, POST, PUT, DELETE)
   * @param {Object} options.headers - Ek HTTP header'ları
   * @param {Object|FormData} options.body - Request body
   * @returns {Promise<any>} API response'u (JSON parse edilmiş veya text)
   * @throws {Error} HTTP hata durumlarında veya network hatalarında
   */
  async request(path, options = {}) {
    const url = this.#buildUrl(path);
    const headers = { ...(options.headers || {}) };
    const method = (options.method || 'GET').toUpperCase();
    const rawPath = typeof path === 'string' ? path : '';
    const isPublicGet = method === 'GET' && PUBLIC_GET_PATHS.has(rawPath);

    // FormData değilse JSON olarak işaretle
    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    }

    // Public endpoint değilse ve token varsa Authorization header'ı ekle
    if (this.authToken && !isPublicGet) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    // Debug mode'da request detaylarını logla
    if (DEBUG_MODE) {
      console.log(`[API] ${method} ${url}`, {
        hasToken: !!this.authToken,
      headers,
      bodyType: options.body instanceof FormData ? 'FormData' : typeof options.body
    });

    }

    const response = await fetch(url, { ...options, method, headers });
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : await response.text();

    // Debug mode'da response detaylarını logla
    if (DEBUG_MODE) {
      console.log(`[API] Response ${response.status} ${response.statusText}`, { payload });
    }

    // 401/403 durumunda kullanıcıyı login sayfasına yönlendir
    if ((response.status === 401 || response.status === 403) && !isPublicGet) {
      console.error(`[AUTH ERROR] Status ${response.status}. Token was:`, this.authToken ? this.authToken.substring(0, 30) + '...' : 'NONE');
      this.authToken = null;
      try {
        window.dispatchEvent(new CustomEvent('auth-required', { detail: { path } }));
      } catch {}
      throw new Error('Oturum süresi doldu veya yetkisiz erişim. Lütfen tekrar giriş yapın.');
    }

    if (!response.ok) {
      const message = (payload && (payload.message || payload.error)) || 'İstek başarısız oldu.';
      throw new Error(message);
    }

    return payload;
  }

  get(path, options = {}) {
    return this.request(path, { ...options, method: 'GET' });
  }

  post(path, body, options = {}) {
    return this.request(path, { ...options, method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) });
  }

  put(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PUT', body: JSON.stringify(body) });
  }

  delete(path, options = {}) {
    return this.request(path, { ...options, method: 'DELETE' });
  }

  #buildUrl(path) {
    if (!path) return this.baseUrl;
    const normalized = path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
    return normalized;
  }
}

export const apiService = new ApiService();
export const TOKEN_KEY = 'jwtToken';
export const setApiBaseUrl = (baseUrl) => {
  apiService.baseUrl = baseUrl.replace(/\/$/, '');
};
