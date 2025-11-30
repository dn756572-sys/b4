const healthCheckService = require('../services/health-check-service');

class HealthController {
  async healthCheck(req, res) {
    try {
      const uptime = process.uptime();
      const memoryUsage = process.memoryUsage();
      
      res.json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`,
        memory: {
          rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
          external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`
        },
        environment: process.env.NODE_ENV || 'development'
      });
    } catch (error) {
      res.status(503).json({
        status: 'DOWN',
        timestamp: new Date().toISOString(),
        error: error.message
      });
    }
  }

  async serviceHealthReport(req, res, next) {
    try {
      const { serviceId } = req.params;
      const { status } = req.body;

      await healthCheckService.updateServiceHealth(serviceId, status);

      res.json({
        success: true,
        message: 'Health status updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async getServicesHealth(req, res, next) {
    try {
      const healthStatus = await healthCheckService.getAllServicesHealth();
      
      res.json({
        success: true,
        data: healthStatus
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new HealthController();