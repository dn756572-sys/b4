class LoginCommand {
  constructor(email, password) {
    this.email = email;
    this.password = password;
    this.timestamp = new Date();
  }

  validate() {
    const errors = [];
    
    if (!this.email) errors.push('Email is required');
    if (!this.password) errors.push('Password is required');

    try {
      new (require('../../value-objects/email'))(this.email);
    } catch (error) {
      errors.push('Invalid email format');
    }

    return errors;
  }

  toJSON() {
    return {
      email: this.email,
      timestamp: this.timestamp
    };
  }
}

module.exports = LoginCommand;