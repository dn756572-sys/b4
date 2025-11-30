class AddressRepository {
  constructor(db) {
    this._db = db;
    this._Address = db.models.Address;
  }

  async findById(addressId) {
    try {
      const addressModel = await this._Address.findByPk(addressId);
      if (!addressModel) return null;

      const AddressEntity = require('../../../domain/entities/address-entity');
      return new AddressEntity(addressModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to find address by ID: ${error.message}`);
    }
  }

  async findByUserId(userId) {
    try {
      const addressModels = await this._Address.findAll({
        where: { UserId: userId },
        order: [['IsDefault', 'DESC'], ['CreatedAt', 'DESC']]
      });

      const AddressEntity = require('../../../domain/entities/address-entity');
      return addressModels.map(model => new AddressEntity(model.toJSON()));
    } catch (error) {
      throw new Error(`Failed to find addresses by user ID: ${error.message}`);
    }
  }

  async save(addressEntity) {
    try {
      const addressData = addressEntity.toJSON();
      
      const [addressModel, created] = await this._Address.upsert({
        AddressId: addressData.addressId,
        UserId: addressData.userId,
        AddressLine1: addressData.addressLine1,
        AddressLine2: addressData.addressLine2,
        City: addressData.city,
        State: addressData.state,
        ZipCode: addressData.zipCode,
        Country: addressData.country,
        IsDefault: addressData.isDefault,
        CreatedAt: addressData.createdAt
      });

      return new (require('../../../domain/entities/address-entity'))(addressModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to save address: ${error.message}`);
    }
  }

  async update(addressEntity) {
    try {
      const addressData = addressEntity.toJSON();
      
      const [affectedCount] = await this._Address.update({
        AddressLine1: addressData.addressLine1,
        AddressLine2: addressData.addressLine2,
        City: addressData.city,
        State: addressData.state,
        ZipCode: addressData.zipCode,
        Country: addressData.country,
        IsDefault: addressData.isDefault
      }, {
        where: { AddressId: addressData.addressId }
      });

      if (affectedCount === 0) {
        throw new Error('Address not found for update');
      }

      return addressEntity;
    } catch (error) {
      throw new Error(`Failed to update address: ${error.message}`);
    }
  }

  async delete(addressId) {
    try {
      const affectedCount = await this._Address.destroy({
        where: { AddressId: addressId }
      });

      return affectedCount > 0;
    } catch (error) {
      throw new Error(`Failed to delete address: ${error.message}`);
    }
  }

  async unsetAllDefaults(userId) {
    try {
      const [affectedCount] = await this._Address.update({
        IsDefault: false
      }, {
        where: { UserId: userId, IsDefault: true }
      });

      return affectedCount;
    } catch (error) {
      throw new Error(`Failed to unset default addresses: ${error.message}`);
    }
  }

  async setAsDefault(addressId) {
    try {
      const [affectedCount] = await this._Address.update({
        IsDefault: true
      }, {
        where: { AddressId: addressId }
      });

      return affectedCount > 0;
    } catch (error) {
      throw new Error(`Failed to set address as default: ${error.message}`);
    }
  }

  async getDefaultAddress(userId) {
    try {
      const addressModel = await this._Address.findOne({
        where: { UserId: userId, IsDefault: true }
      });

      if (!addressModel) return null;

      const AddressEntity = require('../../../domain/entities/address-entity');
      return new AddressEntity(addressModel.toJSON());
    } catch (error) {
      throw new Error(`Failed to get default address: ${error.message}`);
    }
  }
}

module.exports = AddressRepository;