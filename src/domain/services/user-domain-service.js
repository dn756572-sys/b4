class UserDomainService {
  constructor(userRepository, addressRepository) {
    this._userRepository = userRepository;
    this._addressRepository = addressRepository;
  }

  async isEmailUnique(email) {
    const existingUser = await this._userRepository.findByEmail(email);
    return !existingUser;
  }

  async validateUserRegistration(userData) {
    const errors = [];

    // Check email uniqueness
    const isEmailUnique = await this.isEmailUnique(userData.email);
    if (!isEmailUnique) {
      errors.push('Email already exists');
    }

    // Validate password strength
    try {
      new Password(userData.password, false);
    } catch (error) {
      errors.push(error.message);
    }

    return errors;
  }

  async canUserModifyAddress(userId, addressId) {
    const address = await this._addressRepository.findById(addressId);
    return address && address.userId === userId;
  }

  async getUserWithAddresses(userId) {
    const user = await this._userRepository.findById(userId);
    if (!user) return null;

    const addresses = await this._addressRepository.findByUserId(userId);
    return { user, addresses };
  }

  async setDefaultAddress(userId, addressId) {
    // Unset all other addresses as default
    await this._addressRepository.unsetAllDefaults(userId);
    
    // Set the specified address as default
    await this._addressRepository.setAsDefault(addressId);
  }
}

module.exports = UserDomainService;