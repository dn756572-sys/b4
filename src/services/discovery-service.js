const registryService = require('./registry-service');

class DiscoveryService {
  async discoverServiceWithFallback(serviceName, serviceVersion, maxRetries = 3) {
    let retries = 0;
    
    while (retries < maxRetries) {
      try {
        const service = await registryService.discoverService(serviceName, serviceVersion);
        
        if (service) {
          return service;
        }
        
        retries++;
        if (retries < maxRetries) {
          await this._sleep(1000); // Wait 1 second before retry
        }
      } catch (error) {
        retries++;
        if (retries < maxRetries) {
          await this._sleep(1000);
        }
      }
    }
    
    throw new Error(`Service ${serviceName} v${serviceVersion} not available after ${maxRetries} retries`);
  }

  async getServiceEndpoints(serviceName, serviceVersion) {
    const allServices = registryService.getAllServices();
    return allServices.filter(service => 
      service.name === serviceName && service.version === serviceVersion
    );
  }

  async getServiceLoad(serviceName, serviceVersion) {
    const endpoints = await this.getServiceEndpoints(serviceName, serviceVersion);
    
    // Simple load calculation based on recent health checks
    return endpoints.map(endpoint => ({
      ...endpoint,
      loadScore: this._calculateLoadScore(endpoint)
    })).sort((a, b) => a.loadScore - b.loadScore);
  }

  async getOptimalService(serviceName, serviceVersion) {
    const servicesWithLoad = await this.getServiceLoad(serviceName, serviceVersion);
    
    if (servicesWithLoad.length === 0) {
      return null;
    }
    
    // Return the service with the lowest load score
    return servicesWithLoad[0];
  }

  _calculateLoadScore(service) {
    // Simple load scoring based on response time and uptime
    const timeSinceLastCheck = Date.now() - service.lastHealthCheck;
    const freshnessScore = Math.max(0, 1 - (timeSinceLastCheck / 30000)); // 30 seconds max
    
    // In a real system, you might include actual load metrics
    return 1 - freshnessScore; // Lower score = better
  }

  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getServiceDiscoveryStats() {
    const stats = registryService.getRegistryStats();
    const allServices = registryService.getAllServices();
    
    const servicesByType = {};
    allServices.forEach(service => {
      if (!servicesByType[service.name]) {
        servicesByType[service.name] = [];
      }
      servicesByType[service.name].push(service);
    });

    return {
      ...stats,
      servicesByType,
      discoveryProtocol: 'HTTP/REST',
      heartbeatInterval: '30s',
      cleanupInterval: '60s'
    };
  }
}

module.exports = new DiscoveryService();