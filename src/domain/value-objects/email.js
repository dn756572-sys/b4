class Email {
  constructor(value) {
    if (!this.isValid(value)) {
      throw new Error('Invalid email address');
    }
    this._value = value.toLowerCase().trim();
  }

  get value() {
    return this._value;
  }

  isValid(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  equals(other) {
    return other instanceof Email && this._value === other._value;
  }

  toString() {
    return this._value;
  }

  toJSON() {
    return this._value;
  }
}

module.exports = Email;