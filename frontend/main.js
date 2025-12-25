/**
 * Main Application
 * MVC mimarisine uygun ana uygulama dosyası
 */

// Services
import { apiService, TOKEN_KEY } from './js/services/apiService.js';

// Models
import { appState } from './js/models/AppState.js';

// Views
import { AuthView } from './js/views/AuthView.js';
import { DashboardView } from './js/views/DashboardView.js';
import { HeaderView } from './js/views/HeaderView.js';
import { ProductView } from './js/views/ProductView.js';
import { OrderView } from './js/views/OrderView.js';
import { WeeklyView } from './js/views/WeeklyView.js';
import { ProfitView } from './js/views/ProfitView.js';
import { PricingView } from './js/views/PricingView.js';
import { BillingView } from './js/views/BillingView.js';
import { CustomerView } from './js/views/CustomerView.js';

// Controllers
import { AuthController } from './js/controllers/AuthController.js';
import { DashboardController } from './js/controllers/DashboardController.js';
import { ProductController } from './js/controllers/ProductController.js';
import { OrderController } from './js/controllers/OrderController.js';
import { WeeklyController } from './js/controllers/WeeklyController.js';
import { ProfitController } from './js/controllers/ProfitController.js';
import { PricingController } from './js/controllers/PricingController.js';
import { BillingController } from './js/controllers/BillingController.js';
import { CustomerController } from './js/controllers/CustomerController.js';

/**
 * Ana Uygulama Sınıfı
 */
class App {
  constructor() {
    // DOM Elements
    this.headerEl = document.getElementById('app-header');
    this.mainContent = document.getElementById('main-content');
    this.logoutBtn = document.getElementById('logout-btn');

    // Views
    this.headerView = new HeaderView(this.headerEl);
    this.authView = new AuthView(this.mainContent);
    this.dashboardView = new DashboardView(this.mainContent);
    this.productView = new ProductView(this.mainContent);
    this.orderView = new OrderView(this.mainContent);
    this.weeklyView = new WeeklyView(this.mainContent);
    this.profitView = new ProfitView(this.mainContent);
    this.pricingView = new PricingView(this.mainContent);
    this.billingView = new BillingView(this.mainContent);
    this.customerView = new CustomerView(this.mainContent);

    // Controllers
    this.authController = new AuthController(this.authView, apiService);
    this.dashboardController = new DashboardController(this.dashboardView);
    this.productController = new ProductController(this.productView, apiService);
    this.orderController = new OrderController(this.orderView, apiService);
    this.weeklyController = new WeeklyController(this.weeklyView, apiService);
    this.profitController = new ProfitController(this.profitView, apiService);
    this.pricingController = new PricingController(this.pricingView, apiService);
    this.billingController = new BillingController(this.billingView, apiService);
    this.customerController = new CustomerController(this.customerView, apiService);

    // Current page
    this.currentPage = 'dashboard';

    this.init();
  }

  init() {
    this.attachGlobalEvents();
    this.checkAuth();
  }

  attachGlobalEvents() {
    // Logout button
    if (this.logoutBtn) {
      this.logoutBtn.addEventListener('click', () => {
        this.authController.logout();
      });
    }

    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const page = e.target.dataset.page;
        if (page) {
          this.navigateTo(page);
        }
      });
    });

    // Custom events
    window.addEventListener('auth-success', () => {
      this.navigateTo('dashboard');
    });

    window.addEventListener('auth-required', () => {
      this.showAuth();
    });

    window.addEventListener('navigate', (e) => {
      const page = e.detail?.page;
      if (page) {
        this.navigateTo(page);
      }
    });
  }

  checkAuth() {
    if (this.hasToken()) {
      this.navigateTo('dashboard');
    } else {
      this.showAuth();
    }
  }

  hasToken() {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  }

  showAuth() {
    this.headerView.hide();
    this.authController.showLogin();
  }

  navigateTo(page) {
    if (!this.hasToken()) {
      this.showAuth();
      return;
    }

    this.headerView.show();
    this.headerView.setActiveNav(page);
    this.currentPage = page;

    // Route to appropriate controller
    switch (page) {
      case 'dashboard':
        this.dashboardController.init();
        break;
      case 'orders':
        this.orderView.render();
        this.orderController.init();
        break;
      case 'weekly':
        this.weeklyView.render();
        this.weeklyController.init();
        break;
      case 'products':
        this.productView.render();
        this.productController.init();
        break;
      case 'customers':
        this.customerView.render();
        this.customerController.init();
        break;
      case 'pricing':
        this.pricingView.render();
        this.pricingController.init();
        break;
      case 'billing':
        this.billingView.render();
        this.billingController.init();
        break;
      case 'profit':
        this.profitView.render();
        this.profitController.init();
        break;
      default:
        this.dashboardController.init();
    }
  }
}

// Uygulama başlatma
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
