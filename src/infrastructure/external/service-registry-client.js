const axios = require('axios');
const { logger } = require('../../../../shared/lib/logging/logger');

class ServiceRegistryClient {
  constructor() {
    this.discoveryServiceUrl = process.env.SERVICE_DISCOVERY_URL || 'http://localhost:3000';
    this.client = axios.create({
      baseURL: this.discoveryServiceUrl,
      timeout: 5000
    });
  }

  async registerService(serviceInfo) {
    try {
      const response = await this.client.post('/api/registry/register', serviceInfo);
      logger.info('Service registered successfully', { service: serviceInfo.name });
      return response.data;
    } catch (error) {
      logger.error('Failed to register service', { 
        service: serviceInfo.name, 
        error: error.message 
      });
      throw error;
    }
  }

  async unregisterService(serviceName, version, url) {
    try {
      await this.client.delete('/api/registry/unregister', {
        data: { name: serviceName, version, url }
      });
      logger.info('Service unregistered successfully', { service: serviceName });
    } catch (error) {
      logger.error('Failed to unregister service', { 
        service: serviceName, 
        error: error.message 
      });
      throw error;
    }
  }

  async discoverService(serviceName) {
    try {
      const response = await this.client.get(`/api/discovery/services/${serviceName}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to discover service', { 
        service: serviceName, 
        error: error.message 
      });
      throw error;
    }
  }

  async healthCheck() {
    try {
      await this.client.get('/health');
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new ServiceRegistryClient();