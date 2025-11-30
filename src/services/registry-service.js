const ServiceRegistry = require('../models/service-registry');

class RegistryService {
  constructor() {
    this.registry = new ServiceRegistry();
    this.startCleanupInterval();
  }

  registerService(serviceName, serviceVersion, serviceIp, servicePort) {
    return this.registry.registerService(serviceName, serviceVersion, serviceIp, servicePort);
  }

  unregisterService(serviceName, serviceVersion, serviceIp, servicePort) {
    return this.registry.unregisterService(serviceName, serviceVersion, serviceIp, servicePort);
  }

  discoverService(serviceName, serviceVersion) {
    return this.registry.getService(serviceName, serviceVersion);
  }

  getAllServices() {
    return this.registry.getAllServices();
  }

  getServiceById(serviceId) {
    for (const service of this.registry.services.values()) {
      if (service.id === serviceId) {
        return service;
      }
    }
    return null;
  }

  updateServiceHealth(serviceId) {
    return this.registry.updateHealthCheck(serviceId);
  }

  startCleanupInterval() {
    // Clean up expired services every 60 seconds
    setInterval(() => {
      const cleanedCount = this.registry.cleanupExpiredServices();
      if (cleanedCount > 0) {
        console.log(`Cleaned up ${cleanedCount} expired services`);
      }
    }, 60000);
  }

  getRegistryStats() {
    const totalServices = this.registry.services.size;
    const activeServices = this.registry.getAllServices().length;
    
    return {
      totalServices,
      activeServices,
      expiredServices: totalServices - activeServices
    };
  }
}

module.exports = new RegistryService();