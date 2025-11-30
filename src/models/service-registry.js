const { v4: uuidv4 } = require('uuid');

class ServiceRegistry {
  constructor() {
    this.services = new Map();
    this.timeout = 30; // 30 seconds timeout
  }

  registerService(serviceName, serviceVersion, serviceIp, servicePort) {
    const serviceId = uuidv4();
    const key = this._createServiceKey(serviceName, serviceVersion, serviceIp, servicePort);
    
    const service = {
      id: serviceId,
      name: serviceName,
      version: serviceVersion,
      ip: serviceIp,
      port: servicePort,
      timestamp: Math.floor(Date.now() / 1000),
      lastHealthCheck: Date.now(),
      status: 'UP'
    };

    this.services.set(key, service);
    console.log(`Service registered: ${serviceName} v${serviceVersion} at ${serviceIp}:${servicePort}`);
    
    return serviceId;
  }

  unregisterService(serviceName, serviceVersion, serviceIp, servicePort) {
    const key = this._createServiceKey(serviceName, serviceVersion, serviceIp, servicePort);
    const service = this.services.get(key);
    
    if (service) {
      this.services.delete(key);
      console.log(`Service unregistered: ${serviceName} v${serviceVersion} at ${serviceIp}:${servicePort}`);
      return true;
    }
    
    return false;
  }

  getService(serviceName, serviceVersion) {
    const matchingServices = [];
    
    for (const [key, service] of this.services.entries()) {
      if (service.name === serviceName && service.version === serviceVersion) {
        if (this._isServiceActive(service)) {
          matchingServices.push(service);
        }
      }
    }

    if (matchingServices.length === 0) {
      return null;
    }

    // Simple round-robin load balancing
    const index = Math.floor(Math.random() * matchingServices.length);
    return matchingServices[index];
  }

  getAllServices() {
    const activeServices = [];
    
    for (const service of this.services.values()) {
      if (this._isServiceActive(service)) {
        activeServices.push(service);
      }
    }
    
    return activeServices;
  }

  updateHealthCheck(serviceId) {
    for (const [key, service] of this.services.entries()) {
      if (service.id === serviceId) {
        service.lastHealthCheck = Date.now();
        service.status = 'UP';
        return true;
      }
    }
    return false;
  }

  cleanupExpiredServices() {
    const now = Math.floor(Date.now() / 1000);
    let cleanedCount = 0;

    for (const [key, service] of this.services.entries()) {
      if (now - service.timestamp > this.timeout) {
        this.services.delete(key);
        cleanedCount++;
        console.log(`Service expired: ${service.name} v${service.version}`);
      }
    }

    return cleanedCount;
  }

  _createServiceKey(serviceName, serviceVersion, serviceIp, servicePort) {
    return `${serviceName}:${serviceVersion}:${serviceIp}:${servicePort}`;
  }

  _isServiceActive(service) {
    const now = Math.floor(Date.now() / 1000);
    return (now - service.timestamp) < this.timeout && service.status === 'UP';
  }
}

module.exports = ServiceRegistry;