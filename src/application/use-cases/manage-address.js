class ManageAddressUseCase {
  constructor(addressRepository, userDomainService) {
    this._addressRepository = addressRepository;
    this._userDomainService = userDomainService;
  }

  async execute(userId, action, addressData = null, addressId = null) {
    switch (action) {
      case 'CREATE':
        return await this._createAddress(userId, addressData);
      
      case 'UPDATE':
        return await this._updateAddress(userId, addressId, addressData);
      
      case 'DELETE':
        return await this._deleteAddress(userId, addressId);
      
      case 'SET_DEFAULT':
        return await this._setDefaultAddress(userId, addressId);
      
      case 'LIST':
        return await this._listAddresses(userId);
      
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async _createAddress(userId, addressData) {
    const Address = require('../../domain/entities/address-entity');
    const address = new Address({
      addressId: require('crypto').randomUUID(),
      userId,
      ...addressData
    });

    const validationErrors = address.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Address validation failed: ${validationErrors.join(', ')}`);
    }

    // If this is the first address, set it as default
    const userAddresses = await this._addressRepository.findByUserId(userId);
    if (userAddresses.length === 0) {
      address.setAsDefault();
    }

    const savedAddress = await this._addressRepository.save(address);
    return savedAddress.toJSON();
  }

  async _updateAddress(userId, addressId, addressData) {
    const canModify = await this._userDomainService.canUserModifyAddress(userId, addressId);
    if (!canModify) {
      throw new Error('Address not found or access denied');
    }

    const address = await this._addressRepository.findById(addressId);
    address.updateAddress(addressData);

    const validationErrors = address.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Address validation failed: ${validationErrors.join(', ')}`);
    }

    const updatedAddress = await this._addressRepository.update(address);
    return updatedAddress.toJSON();
  }

  async _deleteAddress(userId, addressId) {
    const canModify = await this._userDomainService.canUserModifyAddress(userId, addressId);
    if (!canModify) {
      throw new Error('Address not found or access denied');
    }

    await this._addressRepository.delete(addressId);
    return { success: true, message: 'Address deleted successfully' };
  }

  async _setDefaultAddress(userId, addressId) {
    const canModify = await this._userDomainService.canUserModifyAddress(userId, addressId);
    if (!canModify) {
      throw new Error('Address not found or access denied');
    }

    await this._userDomainService.setDefaultAddress(userId, addressId);
    return { success: true, message: 'Default address updated successfully' };
  }

  async _listAddresses(userId) {
    const addresses = await this._addressRepository.findByUserId(userId);
    return addresses.map(addr => addr.toJSON());
  }
}

module.exports = ManageAddressUseCase;