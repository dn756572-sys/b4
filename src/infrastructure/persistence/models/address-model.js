const { DataTypes } = require('sequelize');

const defineAddressModel = (sequelize) => {
  return sequelize.define('Address', {
    AddressId: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'UserId'
      }
    },
    AddressLine1: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    AddressLine2: {
      type: DataTypes.STRING(255)
    },
    City: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    State: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    ZipCode: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    Country: {
      type: DataTypes.STRING(100),
      defaultValue: 'Vietnam'
    },
    IsDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    CreatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'Addresses',
    timestamps: false,
    indexes: [
      {
        fields: ['UserId']
      },
      {
        fields: ['IsDefault']
      }
    ]
  });
};

module.exports = { defineAddressModel };