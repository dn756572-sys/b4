const express = require('express');
const router = express.Router();
const registryController = require('../controllers/registry-controller');
const discoveryController = require('../controllers/discovery-controller');

// Sửa: Thêm route GET /api/discovery/services
router.get('/services', discoveryController.getAllServices);

// Sửa: Thêm route health check cho service discovery
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'service-discovery',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Discover a specific service
router.get('/discover/:serviceName/:serviceVersion', registryController.discoverService);

// Get service details
router.get('/service/:serviceName/:serviceVersion', registryController.discoverService);

// Sửa: Thêm route để liệt kê tất cả services đã đăng ký
router.get('/registered-services', discoveryController.getRegisteredServices);

module.exports = router;