class User {
  constructor({ userId, email, passwordHash, firstName, lastName, phoneNumber, isActive, isEmailVerified, createdAt, updatedAt }) {
    this._userId = userId;
    this._email = email;
    this._passwordHash = passwordHash;
    this._firstName = firstName;
    this._lastName = lastName;
    this._phoneNumber = phoneNumber;
    this._isActive = isActive ?? true;
    this._isEmailVerified = isEmailVerified ?? false;
    this._createdAt = createdAt || new Date();
    this._updatedAt = updatedAt || new Date();
  }

  // Getters
  get userId() { return this._userId; }
  get email() { return this._email; }
  get passwordHash() { return this._passwordHash; }
  get firstName() { return this._firstName; }
  get lastName() { return this._lastName; }
  get fullName() { return `${this._firstName} ${this._lastName}`; }
  get phoneNumber() { return this._phoneNumber; }
  get isActive() { return this._isActive; }
  get isEmailVerified() { return this._isEmailVerified; }
  get createdAt() { return this._createdAt; }
  get updatedAt() { return this._updatedAt; }

  // Business logic methods
  verifyEmail() {
    this._isEmailVerified = true;
    this._updatedAt = new Date();
  }

  deactivate() {
    this._isActive = false;
    this._updatedAt = new Date();
  }

  activate() {
    this._isActive = true;
    this._updatedAt = new Date();
  }

  updateProfile({ firstName, lastName, phoneNumber }) {
    if (firstName) this._firstName = firstName;
    if (lastName) this._lastName = lastName;
    if (phoneNumber) this._phoneNumber = phoneNumber;
    this._updatedAt = new Date();
  }

  changePassword(newPasswordHash) {
    this._passwordHash = newPasswordHash;
    this._updatedAt = new Date();
  }

  // Validation
  validate() {
    const errors = [];
    if (!this._email) errors.push('Email is required');
    if (!this._passwordHash) errors.push('Password hash is required');
    if (!this._firstName) errors.push('First name is required');
    if (!this._lastName) errors.push('Last name is required');
    return errors;
  }

  toJSON() {
    return {
      userId: this._userId,
      email: this._email,
      firstName: this._firstName,
      lastName: this._lastName,
      fullName: this.fullName,
      phoneNumber: this._phoneNumber,
      isActive: this._isActive,
      isEmailVerified: this._isEmailVerified,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt
    };
  }
}

module.exports = User;