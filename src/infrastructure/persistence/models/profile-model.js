const { DataTypes } = require('sequelize');

const defineProfileModel = (sequelize) => {
  return sequelize.define('UserProfile', {
    ProfileId: {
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
    DateOfBirth: {
      type: DataTypes.DATEONLY
    },
    AvatarUrl: {
      type: DataTypes.STRING(500)
    },
    Preferences: {
      type: DataTypes.TEXT,
      get() {
        const rawValue = this.getDataValue('Preferences');
        return rawValue ? JSON.parse(rawValue) : {};
      },
      set(value) {
        this.setDataValue('Preferences', JSON.stringify(value || {}));
      }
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
    tableName: 'UserProfiles',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['UserId']
      }
    ]
  });
};

module.exports = { defineProfileModel };