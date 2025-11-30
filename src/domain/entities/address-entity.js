class Address {
  constructor({ addressId, userId, addressLine1, addressLine2, city, state, zipCode, country, isDefault, createdAt }) {
    this._addressId = addressId;
    this._userId = userId;
    this._addressLine1 = addressLine1;
    this._addressLine2 = addressLine2;
    this._city = city;
    this._state = state;
    this._zipCode = zipCode;
    this._country = country || 'Vietnam';
    this._isDefault = isDefault || false;
    this._createdAt = createdAt || new Date();
  }

  // Getters
  get addressId() { return this._addressId; }
  get userId() { return this._userId; }
  get addressLine1() { return this._addressLine1; }
  get addressLine2() { return this._addressLine2; }
  get city() { return this._city; }
  get state() { return this._state; }
  get zipCode() { return this._zipCode; }
  get country() { return this._country; }
  get isDefault() { return this._isDefault; }
  get createdAt() { return this._createdAt; }

  get fullAddress() {
    return [
      this._addressLine1,
      this._addressLine2,
      this._city,
      this._state,
      this._zipCode,
      this._country
    ].filter(Boolean).join(', ');
  }

  // Business logic
  setAsDefault() {
    this._isDefault = true;
  }

  unsetAsDefault() {
    this._isDefault = false;
  }

  updateAddress({ addressLine1, addressLine2, city, state, zipCode, country }) {
    if (addressLine1) this._addressLine1 = addressLine1;
    if (addressLine2) this._addressLine2 = addressLine2;
    if (city) this._city = city;
    if (state) this._state = state;
    if (zipCode) this._zipCode = zipCode;
    if (country) this._country = country;
  }

  validate() {
    const errors = [];
    if (!this._addressLine1) errors.push('Address line 1 is required');
    if (!this._city) errors.push('City is required');
    if (!this._state) errors.push('State is required');
    if (!this._zipCode) errors.push('Zip code is required');
    return errors;
  }

  toJSON() {
    return {
      addressId: this._addressId,
      userId: this._userId,
      addressLine1: this._addressLine1,
      addressLine2: this._addressLine2,
      city: this._city,
      state: this._state,
      zipCode: this._zipCode,
      country: this._country,
      isDefault: this._isDefault,
      fullAddress: this.fullAddress,
      createdAt: this._createdAt
    };
  }
}

module.exports = Address;