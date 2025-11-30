const express = require('express');
const { body, param, query } = require('express-validator');

class UserRoutes {
  constructor(userController, authMiddleware, validationMiddleware) {
    this._userController = userController;
    this._authMiddleware = authMiddleware;
    this._validationMiddleware = validationMiddleware;
    this._router = express.Router();
    
    this._initializeRoutes();
  }

  _initializeRoutes() {
    // Apply auth middleware to all routes
    this._router.use(this._authMiddleware.authenticate);

    // Profile routes
    this._router.get(
      '/profile',
      this._userController.getProfile.bind(this._userController)
    );

    this._router.put(
      '/profile',
      [
        body('firstName').optional().isLength({ min: 1, max: 100 }).trim(),
        body('lastName').optional().isLength({ min: 1, max: 100 }).trim(),
        body('phoneNumber').optional().isMobilePhone().trim(),
        body('dateOfBirth').optional().isISO8601(),
        body('avatarUrl').optional().isURL(),
        body('preferences').optional().isObject()
      ],
      this._validationMiddleware.validateRequest,
      this._userController.updateProfile.bind(this._userController)
    );

    // Address routes
    this._router.get(
      '/addresses',
      this._userController.getAddresses.bind(this._userController)
    );

    this._router.post(
      '/addresses',
      [
        body('addressLine1').notEmpty().isLength({ max: 255 }).trim(),
        body('addressLine2').optional().isLength({ max: 255 }).trim(),
        body('city').notEmpty().isLength({ max: 100 }).trim(),
        body('state').notEmpty().isLength({ max: 100 }).trim(),
        body('zipCode').notEmpty().isLength({ max: 20 }).trim(),
        body('country').optional().isLength({ max: 100 }).trim(),
        body('isDefault').optional().isBoolean()
      ],
      this._validationMiddleware.validateRequest,
      this._userController.createAddress.bind(this._userController)
    );

    this._router.put(
      '/addresses/:addressId',
      [
        param('addressId').isUUID(),
        body('addressLine1').optional().isLength({ max: 255 }).trim(),
        body('addressLine2').optional().isLength({ max: 255 }).trim(),
        body('city').optional().isLength({ max: 100 }).trim(),
        body('state').optional().isLength({ max: 100 }).trim(),
        body('zipCode').optional().isLength({ max: 20 }).trim(),
        body('country').optional().isLength({ max: 100 }).trim(),
        body('isDefault').optional().isBoolean()
      ],
      this._validationMiddleware.validateRequest,
      this._userController.updateAddress.bind(this._userController)
    );

    this._router.delete(
      '/addresses/:addressId',
      [
        param('addressId').isUUID()
      ],
      this._validationMiddleware.validateRequest,
      this._userController.deleteAddress.bind(this._userController)
    );

    this._router.patch(
      '/addresses/:addressId/default',
      [
        param('addressId').isUUID()
      ],
      this._validationMiddleware.validateRequest,
      this._userController.setDefaultAddress.bind(this._userController)
    );

    // User management routes
    this._router.get(
      '/details',
      this._userController.getUserDetails.bind(this._userController)
    );

    this._router.post(
      '/deactivate',
      this._userController.deactivateAccount.bind(this._userController)
    );
  }

  getRouter() {
    return this._router;
  }
}

module.exports = UserRoutes;