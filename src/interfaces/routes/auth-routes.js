const express = require('express');
const { body, query } = require('express-validator');

class AuthRoutes {
  constructor(authController, authMiddleware, validationMiddleware) {
    this._authController = authController;
    this._authMiddleware = authMiddleware;
    this._validationMiddleware = validationMiddleware;
    this._router = express.Router();
    
    this._initializeRoutes();
  }

  _initializeRoutes() {
    // Public routes
    this._router.post(
      '/register',
      [
        body('email').isEmail().normalizeEmail(),
        body('password').isLength({ min: 6 })
          .withMessage('Password must be at least 6 characters long'),
        body('firstName').notEmpty().isLength({ min: 1, max: 100 }).trim(),
        body('lastName').notEmpty().isLength({ min: 1, max: 100 }).trim(),
        body('phoneNumber').optional().isMobilePhone().trim()
      ],
      this._validationMiddleware.validateRequest,
      this._authController.register.bind(this._authController)
    );

    this._router.post(
      '/login',
      [
        body('email').isEmail().normalizeEmail(),
        body('password').notEmpty()
      ],
      this._validationMiddleware.validateRequest,
      this._authController.login.bind(this._authController)
    );

    this._router.post(
      '/refresh-token',
      [
        body('refreshToken').optional().isJWT()
      ],
      this._validationMiddleware.validateRequest,
      this._authController.refreshToken.bind(this._authController)
    );

    // Protected routes (require authentication)
    this._router.post(
      '/logout',
      this._authMiddleware.authenticate,
      this._authController.logout.bind(this._authController)
    );

    this._router.post(
      '/change-password',
      this._authMiddleware.authenticate,
      [
        body('currentPassword').notEmpty(),
        body('newPassword').isLength({ min: 6 })
          .withMessage('New password must be at least 6 characters long')
      ],
      this._validationMiddleware.validateRequest,
      this._authController.changePassword.bind(this._authController)
    );

    this._router.get(
      '/me',
      this._authMiddleware.authenticate,
      this._authController.getProfile.bind(this._authController)
    );

    // Service health check
    this._router.get('/health', (req, res) => {
      res.json({
        success: true,
        message: 'Auth service is healthy',
        timestamp: new Date().toISOString(),
        service: 'user-service-auth'
      });
    });
  }

  getRouter() {
    return this._router;
  }
}

module.exports = AuthRoutes;