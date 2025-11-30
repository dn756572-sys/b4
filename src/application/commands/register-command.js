class RegisterCommand {
  constructor(email, password, firstName, lastName, phoneNumber) {
    this.email = email;
    this.password = password;
    this.firstName = firstName;
    this.lastName = lastName;
    this.phoneNumber = phoneNumber;
    this.timestamp = new Date();
  }

  validate() {
    const errors = [];
    
    if (!this.email) errors.push('Email is required');
    if (!this.password) errors.push('Password is required');
    if (!this.firstName) errors.push('First name is required');
    if (!this.lastName) errors.push('Last name is required');

    try {
      new (require('../../value-objects/email'))(this.email);
    } catch (error) {
      errors.push('Invalid email format');
    }

    try {
      new (require('../../value-objects/password'))(this.password, false);
    } catch (error) {
      errors.push(error.message);
    }

    return errors;
  }

  toJSON() {
    return {
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      phoneNumber: this.phoneNumber,
      timestamp: this.timestamp
    };
  }
}

module.exports = RegisterCommand;