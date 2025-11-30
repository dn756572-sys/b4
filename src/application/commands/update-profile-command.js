class UpdateProfileCommand {
  constructor(userId, updates) {
    this.userId = userId;
    this.updates = updates;
    this.timestamp = new Date();
  }

  validate() {
    const errors = [];
    
    if (!this.userId) errors.push('User ID is required');
    
    if (this.updates.email) {
      try {
        new (require('../../value-objects/email'))(this.updates.email);
      } catch (error) {
        errors.push('Invalid email format');
      }
    }

    if (this.updates.phoneNumber && !this.isValidPhoneNumber(this.updates.phoneNumber)) {
      errors.push('Invalid phone number format');
    }

    return errors;
  }

  isValidPhoneNumber(phone) {
    const phoneRegex = /^[0-9+\-\s()]{10,}$/;
    return phoneRegex.test(phone);
  }

  toJSON() {
    return {
      userId: this.userId,
      updates: this.updates,
      timestamp: this.timestamp
    };
  }
}

module.exports = UpdateProfileCommand;