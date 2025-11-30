const { DataTypes } = require('sequelize');

const defineUserModel = (sequelize) => {
  return sequelize.define('User', {
    UserId: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    PasswordHash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    FirstName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    LastName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    PhoneNumber: {
      type: DataTypes.STRING(20)
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    IsEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    CreatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    UpdatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'Users',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['Email']
      },
      {
        fields: ['IsActive']
      }
    ]
  });
};

module.exports = { defineUserModel };