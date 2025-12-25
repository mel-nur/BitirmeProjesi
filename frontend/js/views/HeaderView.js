/**
 * HeaderView
 * Sayfa başlığı ve navigasyon için view
 */
export class HeaderView {
  constructor(headerElement) {
    this.headerElement = headerElement;
  }

  show() {
    if (this.headerElement) {
      this.headerElement.classList.remove('hidden');
    }
  }

  hide() {
    if (this.headerElement) {
      this.headerElement.classList.add('hidden');
    }
  }

  setActiveNav(pageId) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((btn) => {
      const isActive = btn.dataset.page === pageId;
      btn.classList.toggle('active', isActive);
    });
  }
}
