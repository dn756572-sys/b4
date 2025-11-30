class Password {
  constructor(value, isHashed = false) {
    if (!isHashed && !this.isValid(value)) {
      throw new Error('Password must be at least 8 characters long and contain uppercase, lowercase, number and special character');
    }
    this._value = value;
    this._isHashed = isHashed;
  }

  get value() {
    return this._value;
  }

  get isHashed() {
    return this._isHashed;
  }

  isValid(password) {
    if (password.length < 8) return false;
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    
    return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  }

  equals(other) {
    return other instanceof Password && this._value === other._value;
  }

  toString() {
    return this._isHashed ? '[HASHED]' : this._value;
  }

  toJSON() {
    return this._isHashed ? '[HASHED]' : this._value;
  }
}

module.exports = Password;