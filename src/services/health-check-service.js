const registryService = require('./registry-service');
const axios = require('axios');

class HealthCheckService {
  constructor() {
    this.healthCheckInterval = 30000; // 30 seconds
    this.startHealthChecks();
  }

  async performHealthCheck(service) {
    try {
      const healthUrl = `http://${service.ip}:${service.port}/health`;
      const response = await axios.get(healthUrl, { timeout: 5000 });
      
      if (response.status === 200) {
        registryService.updateServiceHealth(service.id);
        return { status: 'UP', responseTime: response.duration };
      } else {
        return { status: 'DOWN', error: `HTTP ${response.status}` };
      }
    } catch (error) {
      console.error(`Health check failed for ${service.name}: ${error.message}`);
      return { status: 'DOWN', error: error.message };
    }
  }

  async checkAllServices() {
    const services = registryService.getAllServices();
    const healthResults = [];

    for (const service of services) {
      const healthResult = await this.performHealthCheck(service);
      healthResults.push({
        service: service.name,
        version: service.version,
        endpoint: `${service.ip}:${service.port}`,
        ...healthResult
      });
    }

    return healthResults;
  }

  async updateServiceHealth(serviceId, status) {
    const service = registryService.getServiceById(serviceId);
    if (service) {
      service.status = status;
      service.lastHealthCheck = Date.now();
      return true;
    }
    return false;
  }

  async getAllServicesHealth() {
    const services = registryService.getAllServices();
    const healthStatus = await this.checkAllServices();

    return {
      timestamp: new Date().toISOString(),
      totalServices: services.length,
      healthStatus
    };
  }

  startHealthChecks() {
    setInterval(async () => {
      try {
        console.log('Performing periodic health checks...');
        const healthResults = await this.checkAllServices();
        
        const upServices = healthResults.filter(s => s.status === 'UP').length;
        const downServices = healthResults.filter(s => s.status === 'DOWN').length;
        
        console.log(`Health check completed: ${upServices} UP, ${downServices} DOWN`);
      } catch (error) {
        console.error('Health check interval error:', error);
      }
    }, this.healthCheckInterval);
  }
}

module.exports = new HealthCheckService();