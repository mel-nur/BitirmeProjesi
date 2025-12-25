/**
 * Order Model
 * Sipariş verilerini temsil eder
 */
export class Order {
  constructor(data = {}) {
    this.id = data.id || '';
    this.customerId = data.customerId || '';
    this.customerName = data.customerName || '';
    this.orderDate = data.orderDate || '';
    this.items = data.items || [];
    this.totalAmount = data.totalAmount || 0;
    this.totalCost = data.totalCost || 0;
  }

  addItem(item) {
    this.items.push(item);
    this.calculateTotals();
  }

  removeItem(index) {
    this.items.splice(index, 1);
    this.calculateTotals();
  }

  calculateTotals() {
    this.totalAmount = this.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    this.totalCost = this.items.reduce((sum, item) => sum + (item.quantity * item.purchasePrice), 0);
  }

  getProfit() {
    return this.totalAmount - this.totalCost;
  }

  toJSON() {
    return {
      id: this.id,
      customerId: this.customerId,
      customerName: this.customerName,
      orderDate: this.orderDate,
      items: this.items,
      totalAmount: this.totalAmount,
      totalCost: this.totalCost
    };
  }
}
