/**
 * Product Model
 * Ürün verilerini temsil eder
 */
export class Product {
  constructor(data = {}) {
    this.id = data.id || '';
    this.name = data.name || '';
    this.barcode = data.barcode || '';
    this.category = data.category || '';
    this.purchasePrice = data.purchasePrice || 0;
    this.sellingPrice = data.sellingPrice || 0;
    this.stock = data.stock || 0;
  }

  getProfit() {
    return this.sellingPrice - this.purchasePrice;
  }

  getProfitMargin() {
    if (this.sellingPrice === 0) return 0;
    return ((this.sellingPrice - this.purchasePrice) / this.sellingPrice) * 100;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      barcode: this.barcode,
      category: this.category,
      purchasePrice: this.purchasePrice,
      sellingPrice: this.sellingPrice,
      stock: this.stock
    };
  }
}
