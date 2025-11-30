const { Sequelize } = require('sequelize');

class SQLServerClient {
  constructor(config) {
    // SỬA: Validate và set default config
    this._config = this._validateConfig(config);
    this._sequelize = null;
    this._isConnected = false;
  }

  _validateConfig(config) {
    if (!config) {
      throw new Error('Database configuration is required');
    }

    // Set default values
    const validatedConfig = {
      host: config.host || 'localhost',
      port: config.port || 1433,
      database: config.database || 'UserServiceDB',
      username: config.username || 'sa',
      password: config.password || '123456',
      poolMax: config.poolMax || 5,
      poolMin: config.poolMin || 0,
      poolAcquire: config.poolAcquire || 30000,
      poolIdle: config.poolIdle || 10000,
      logging: config.logging || false,
      sync: config.sync || false
    };

    console.log('✅ Validated database config:', {
      host: validatedConfig.host,
      port: validatedConfig.port,
      database: validatedConfig.database,
      username: validatedConfig.username,
      poolMax: validatedConfig.poolMax
    });

    return validatedConfig;
  }

  async connect() {
    try {
      console.log(`🔌 Attempting to connect to SQL Server: ${this._config.host}:${this._config.port}`);
      console.log(`📊 Database: ${this._config.database}`);
      console.log(`👤 Username: ${this._config.username}`);

      // SỬA: Sử dụng config đã validate
      this._sequelize = new Sequelize(
        this._config.database,
        this._config.username,
        this._config.password,
        {
          host: this._config.host,
          port: this._config.port,
          dialect: 'mssql',
          dialectOptions: {
            options: {
              encrypt: false,
              trustServerCertificate: true,
              enableArithAbort: true,
              connectTimeout: 30000,
              requestTimeout: 30000,
              cancelTimeout: 5000,
              packetSize: 4096,
              useUTC: false,
              validateBulkLoadParameters: true,
              tdsVersion: '7_4'
            }
          },
          pool: {
            max: this._config.poolMax,
            min: this._config.poolMin,
            acquire: this._config.poolAcquire,
            idle: this._config.poolIdle,
            evict: 10000
          },
          logging: this._config.logging,
          retry: {
            max: 3,
            match: [
              /ConnectionError/,
              /SequelizeConnectionError/,
              /ECONNREFUSED/,
              /ETIMEDOUT/,
              /Login failed/,
              /Connection lost/
            ],
            backoffBase: 1000,
            backoffExponent: 1.5
          },
          define: {
            timestamps: false,
            freezeTableName: true
          },
          timezone: '+07:00',
          benchmark: false,
          typeValidation: true
        }
      );

      // Thêm event handlers
      this._sequelize.addHook('afterConnect', (connection) => {
        console.log('✅ SQL Server connection established successfully.');
      });

      this._sequelize.addHook('afterDisconnect', (connection) => {
        console.log('🔌 SQL Server connection closed.');
        this._isConnected = false;
      });

      // Test authentication với retry logic
      await this._authenticateWithRetry();
      
      this._isConnected = true;
      console.log('✅ SQL Server authentication successful.');

      // Define models
      this._defineModels();

      return this._sequelize;
    } catch (error) {
      console.error('❌ Unable to connect to SQL Server:', error.message);
      
      // Cung cấp thông báo lỗi chi tiết
      if (error.message.includes('Login failed')) {
        console.error('\n🔧 SQL SERVER CONNECTION TROUBLESHOOTING');
        console.error('=============================================');
        console.error('1. Kiểm tra SQL Server đang chạy');
        console.error('2. Kiểm tra user "sa" và password "123456"');
        console.error('3. Kiểm tra SQL Server Configuration Manager');
        console.error('4. Thử kết nối với SQL Server Management Studio');
        console.error('5. Port mặc định: 1433');
        console.error('=============================================\n');
      }
      
      throw error;
    }
  }

  // Authentication với retry logic
  async _authenticateWithRetry() {
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔐 Authentication attempt ${attempt}/${maxRetries}...`);
        await this._sequelize.authenticate();
        return; // Thành công, thoát khỏi hàm
      } catch (error) {
        console.error(`❌ Authentication attempt ${attempt} failed:`, error.message);
        
        if (attempt === maxRetries) {
          throw error; // Ném lỗi sau lần thử cuối
        }
        
        // Chờ trước khi thử lại
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        console.log(`⏳ Waiting ${delay}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  _defineModels() {
    const { DataTypes } = require('sequelize');
    
    // Định nghĩa User model
    const User = this._sequelize.define('User', {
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

    // Định nghĩa UserProfile model
    const UserProfile = this._sequelize.define('UserProfile', {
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

    // Định nghĩa Address model
    const Address = this._sequelize.define('Address', {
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

    // Định nghĩa UserRole model
    const UserRole = this._defineUserRoleModel();

    // Định nghĩa associations
    User.hasOne(UserProfile, { foreignKey: 'UserId', as: 'profile' });
    UserProfile.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

    User.hasMany(Address, { foreignKey: 'UserId', as: 'addresses' });
    Address.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

    User.hasMany(UserRole, { foreignKey: 'UserId', as: 'roles' });
    UserRole.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

    // Lưu models trong sequelize instance để dễ truy cập
    this._sequelize.models = {
      User,
      UserProfile,
      Address,
      UserRole
    };
  }

  _defineUserRoleModel() {
    const { DataTypes } = require('sequelize');
    
    return this._sequelize.define('UserRole', {
      RoleId: {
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
      RoleName: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
          isIn: [['Customer', 'Admin', 'Manager']]
        }
      },
      CreatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    }, {
      tableName: 'UserRoles',
      timestamps: false,
      indexes: [
        {
          fields: ['UserId']
        }
      ]
    });
  }

  getDB() {
    if (!this._isConnected) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this._sequelize;
  }

  async disconnect() {
    if (this._sequelize) {
      await this._sequelize.close();
      this._isConnected = false;
      console.log('SQL Server connection closed.');
    }
  }

  async healthCheck() {
    try {
      await this._sequelize.authenticate();
      return { status: 'healthy', timestamp: new Date() };
    } catch (error) {
      return { status: 'unhealthy', error: error.message, timestamp: new Date() };
    }
  }

  getTransaction() {
    return this._sequelize.transaction();
  }

  // Helper method để kiểm tra kết nối nhanh
  async testConnection() {
    try {
      const result = await this._sequelize.query('SELECT 1 as test');
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Method để lấy thông tin config (cho debugging)
  getConfig() {
    return {
      host: this._config.host,
      port: this._config.port,
      database: this._config.database,
      username: this._config.username,
      isConnected: this._isConnected
    };
  }
}

module.exports = SQLServerClient;