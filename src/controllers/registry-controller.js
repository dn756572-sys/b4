const registryService = require('../services/registry-service');
const { AppError } = require('../../../shared/lib/errors/app-error');

class RegistryController {
  async registerService(req, res, next) {
    try {
      const { name, version, url, healthCheckUrl } = req.body;
      
      if (!name || !version || !url) {
        throw new AppError('Missing required fields: name, version, url are required', 400);
      }

      const serviceData = {
        name,
        version,
        url,
        healthCheckUrl: healthCheckUrl || `${url}/health`,
        metadata: req.body.metadata || {}
      };

      const serviceId = await registryService.registerService(serviceData);

      res.status(201).json({
        success: true,
        message: 'Service registered successfully',
        data: {
          serviceId,
          ...serviceData
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async unregisterService(req, res, next) {
    try {
      const { name, version, url } = req.body;
      
      if (!name || !version || !url) {
        throw new AppError('Missing required fields: name, version, url are required', 400);
      }

      const success = await registryService.unregisterService(name, version, url);

      if (!success) {
        throw new AppError('Service not found', 404);
      }

      res.json({
        success: true,
        message: 'Service unregistered successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async discoverService(req, res, next) {
    try {
      const { serviceName, serviceVersion } = req.params;
      
      if (!serviceName || !serviceVersion) {
        throw new AppError('Missing required parameters: serviceName, serviceVersion', 400);
      }

      const service = await registryService.discoverService(serviceName, serviceVersion);

      if (!service) {
        throw new AppError(`Service ${serviceName} v${serviceVersion} not found`, 404);
      }

      res.json({
        success: true,
        data: service
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllServices(req, res, next) {
    try {
      const services = await registryService.getAllServices();
      
      res.json({
        success: true,
        data: services,
        count: services.length
      });
    } catch (error) {
      next(error);
    }
  }

  async getService(req, res, next) {
    try {
      const { name, version } = req.params;
      
      if (!name || !version) {
        throw new AppError('Missing required parameters: name, version', 400);
      }

      const services = await registryService.getAllServices();
      const service = services.find(s => 
        s.name === name && s.version === version
      );

      if (!service) {
        throw new AppError(`Service ${name} v${version} not found`, 404);
      }

      res.json({
        success: true,
        data: service
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RegistryController();