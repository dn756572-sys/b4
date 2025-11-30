class GetUserAddressesQuery {
  constructor(userId) {
    this.userId = userId;
    this.timestamp = new Date();
  }

  validate() {
    const errors = [];
    
    if (!this.userId) errors.push('User ID is required');
    
    return errors;
  }

  toJSON() {
    return {
      userId: this.userId,
      timestamp: this.timestamp
    };
  }
}

module.exports = GetUserAddressesQuery;