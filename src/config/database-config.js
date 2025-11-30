const databaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_NAME || 'UserServiceDB',
  username: process.env.DB_USERNAME || 'sa',
  password: process.env.DB_PASSWORD || '123456',
  
  // Connection pool settings
  poolMax: parseInt(process.env.DB_POOL_MAX) || 5,
  poolMin: parseInt(process.env.DB_POOL_MIN) || 0,
  poolAcquire: parseInt(process.env.DB_POOL_ACQUIRE) || 30000,
  poolIdle: parseInt(process.env.DB_POOL_IDLE) || 10000,
  
  // Sequelize options
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  sync: process.env.DB_SYNC === 'true',
  
  // JWT configuration
  jwt: {
    secretKey: process.env.JWT_SECRET || 'food-ordering-secret-key-default-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    issuer: process.env.JWT_ISSUER || 'food-ordering-service',
    audience: process.env.JWT_AUDIENCE || 'food-ordering-app'
  },
  
  // Password hashing configuration
  password: {
    saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS) || 12
  },
  
  // App configuration
  port: parseInt(process.env.PORT) || 3002,
  environment: process.env.NODE_ENV || 'development',
  
  // CORS configuration
  cors: {
    origins: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173'
    ]
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },
  
  // Service discovery
  serviceDiscovery: {
    url: process.env.SERVICE_DISCOVERY_URL || 'http://localhost:3001',
    serviceName: 'user-service',
    version: '1.0.0'
  },
  
  // Notification service
  notification: {
    url: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3006',
    timeout: parseInt(process.env.NOTIFICATION_TIMEOUT) || 5000
  }
};

// Validate required configuration
if (!databaseConfig.jwt.secretKey) {
  console.warn('⚠️ JWT_SECRET is not set, using default key. This is insecure for production!');
}

if (databaseConfig.password.saltRounds < 10) {
  console.warn('⚠️ Password salt rounds should be at least 10 for security');
}

module.exports = databaseConfig;