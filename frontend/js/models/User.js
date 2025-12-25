/**
 * User Model
 * Kullanıcı verilerini temsil eder
 */
export class User {
  constructor(data = {}) {
    this.username = data.username || '';
    this.email = data.email || '';
    this.token = data.token || '';
  }

  isLoggedIn() {
    return Boolean(this.token);
  }

  toJSON() {
    return {
      username: this.username,
      email: this.email,
      token: this.token
    };
  }
}
