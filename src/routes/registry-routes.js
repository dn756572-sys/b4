const express = require('express');
const router = express.Router();
const registryController = require('../controllers/registry-controller');

// Simple validation middleware since the validation file doesn't exist
const validateServiceRegistration = (req, res, next) => {
  const { name, version, url, healthCheckUrl } = req.body;
  
  if (!name || !version || !url) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Missing required fields: name, version, url are required',
        timestamp: new Date().toISOString()
      }
    });
  }

  if (typeof name !== 'string' || typeof version !== 'string' || typeof url !== 'string') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid field types: name, version, url must be strings',
        timestamp: new Date().toISOString()
      }
    });
  }

  next();
};

// Register a new service - FIXED PATH
router.post('/register', validateServiceRegistration, registryController.registerService);

// Unregister a service
router.delete('/unregister', validateServiceRegistration, registryController.unregisterService);

// Get all registered services
router.get('/services', registryController.getAllServices);

// Get service by name and version
router.get('/services/:name/:version', registryController.getService);

// Get services by name
router.get('/services/:name', registryController.getServicesByName);
// THÊM route này
router.post('/v1/registry/register', registryController.registerService);
// Health check endpoint for registry
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service registry is healthy',
    timestamp: new Date().toISOString()
  });
});

// Service discovery endpoint
router.get('/discover/:serviceName', registryController.discoverService);

module.exports = router;