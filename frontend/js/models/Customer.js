/**
 * Customer Model
 * Müşteri verilerini temsil eder
 */
export class Customer {
  constructor(data = {}) {
    this.id = data.id || '';
    this.companyName = data.companyName || '';
    this.contactPerson = data.contactPerson || '';
    this.email = data.email || '';
    this.phone = data.phone || '';
    this.address = data.address || '';
  }

  toJSON() {
    return {
      id: this.id,
      companyName: this.companyName,
      contactPerson: this.contactPerson,
      email: this.email,
      phone: this.phone,
      address: this.address
    };
  }
}
