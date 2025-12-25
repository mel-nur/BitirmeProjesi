/**
 * BaseController
 * Tüm controller'lar için temel sınıf
 */
export class BaseController {
  constructor(view, model = null) {
    this.view = view;
    this.model = model;
  }

  handleError(error, defaultMessage = 'Bir hata oluştu') {
    const message = error?.message || defaultMessage;
    console.error('Controller Error:', error);
    this.view.showError(message);
  }

  handleSuccess(message = 'Başarıyla tamamlandı') {
    console.log('Success:', message);
  }
}
