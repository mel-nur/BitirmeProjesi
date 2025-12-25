/**
 * AppState Model
 * Uygulama durumunu yöneten merkezi state
 */
export class AppState {
  constructor() {
    this.currentUser = null;
    this.parsedItems = [];
    this.selectedCustomerId = '';
    this.customers = [];
    this.products = [];
    this.listeners = [];
  }

  // State değişikliklerini dinlemek için
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // State değiştiğinde dinleyicileri bilgilendir
  notify() {
    this.listeners.forEach(listener => listener(this));
  }

  // State güncelleme metodları
  setCurrentUser(user) {
    this.currentUser = user;
    this.notify();
  }

  setParsedItems(items) {
    this.parsedItems = items;
    this.notify();
  }

  setSelectedCustomerId(id) {
    this.selectedCustomerId = id;
    this.notify();
  }

  setCustomers(customers) {
    this.customers = customers;
    this.notify();
  }

  setProducts(products) {
    this.products = products;
    this.notify();
  }

  reset() {
    this.currentUser = null;
    this.parsedItems = [];
    this.selectedCustomerId = '';
    this.customers = [];
    this.products = [];
    this.notify();
  }
}

// Singleton instance
export const appState = new AppState();
