module.exports = {
  port: process.env.USER_SERVICE_PORT || 3002,
  environment: process.env.NODE_ENV || 'development',
  version: '1.0.0',
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 1433,
    database: process.env.USER_DB_NAME || 'UserServiceDB',
    username: process.env.DB_USERNAME || 'sa',
    password: process.env.DB_PASSWORD || '123456',
    encrypt: process.env.DB_ENCRYPT || false,
    trustServerCertificate: process.env.DB_TRUST_CERT || true,
    poolMax: 10,
    poolMin: 0,
    poolAcquire: 30000,
    poolIdle: 10000,
        logging: process.env.DB_LOGGING || (process.env.NODE_ENV === 'development'), // SỬA DÒNG NÀY
    sync: process.env.DB_SYNC || false
  },
  
  jwt: {
    secretKey: process.env.JWT_SECRET || 'your-super-secret-jwt-key-for-user-service',
    issuer: 'food-ordering-user-service',
    audience: 'food-ordering-app',
    expiresIn: '24h',
    refreshTokenExpiresIn: '7d'
  },
  
  password: {
    saltRounds: 12
  },
  
  cors: {
    origins: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000']
  },
  
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100 // limit each IP to 100 requests per windowMs
  },
  
  notification: {
    serviceAuthToken: process.env.SERVICE_AUTH_TOKEN || 'service-auth-token'
  }
};