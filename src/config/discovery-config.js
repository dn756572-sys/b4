module.exports = {
  // Service Registry Configuration
  registry: {
    timeout: 30, // Service timeout in seconds
    cleanupInterval: 60, // Cleanup interval in seconds
    maxServices: 1000 // Maximum services to register
  },

  // Health Check Configuration
  healthCheck: {
    interval: 30000, // 30 seconds
    timeout: 5000, // 5 seconds timeout for health checks
    retries: 3 // Number of retries for health checks
  },

  // Service Discovery Configuration
  discovery: {
    protocol: 'http',
    loadBalancing: 'round-robin', // round-robin, least-connections, random
    cacheDuration: 5000 // 5 seconds cache for service lookups
  },

  // Security Configuration
  security: {
    apiKey: process.env.SERVICE_DISCOVERY_API_KEY || 'default-secret-key',
    requireAuthentication: process.env.NODE_ENV === 'production'
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: 'json'
  }
};