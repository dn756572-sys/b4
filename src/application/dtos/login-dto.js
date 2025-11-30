class LoginDTO {
  constructor(email, password) {
    this.email = email;
    this.password = password;
  }

  validate() {
    const errors = [];
    
    if (!this.email) errors.push('Email is required');
    if (!this.password) errors.push('Password is required');

    return errors;
  }

  toJSON() {
    return {
      email: this.email
    };
  }
}

module.exports = LoginDTO;