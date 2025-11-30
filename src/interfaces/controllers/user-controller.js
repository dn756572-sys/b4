// Tạo AppError class local thay thế
class AppError extends Error {
  constructor(code, message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Tạo ErrorCodes local
const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  ADDRESS_NOT_FOUND: 'ADDRESS_NOT_FOUND',
  CREATE_FAILED: 'CREATE_FAILED',
  UPDATE_FAILED: 'UPDATE_FAILED',
  DELETE_FAILED: 'DELETE_FAILED',
  OPERATION_FAILED: 'OPERATION_FAILED'
};

class UserController {
  constructor(
    getUserProfileUseCase,
    updateProfileUseCase,
    manageAddressUseCase,
    userDomainService
  ) {
    this._getUserProfileUseCase = getUserProfileUseCase;
    this._updateProfileUseCase = updateProfileUseCase;
    this._manageAddressUseCase = manageAddressUseCase;
    this._userDomainService = userDomainService;
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user.userId;

      const result = await this._getUserProfileUseCase.execute(userId);
      
      res.json({
        success: true,
        data: result,
        message: 'User profile retrieved successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.USER_NOT_FOUND,
        `Failed to get user profile: ${error.message}`,
        404
      ));
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const updates = req.body;

      // Validate required fields
      if (!updates || Object.keys(updates).length === 0) {
        throw new AppError(
          ErrorCodes.VALIDATION_ERROR,
          'No update data provided',
          400
        );
      }

      const result = await this._updateProfileUseCase.execute(userId, updates);
      
      res.json({
        success: true,
        data: result,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to update profile: ${error.message}`,
        400
      ));
    }
  }

  async getAddresses(req, res, next) {
    try {
      const userId = req.user.userId;

      const addresses = await this._manageAddressUseCase.execute(userId, 'LIST');
      
      res.json({
        success: true,
        data: addresses,
        message: 'Addresses retrieved successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.ADDRESS_NOT_FOUND,
        `Failed to get addresses: ${error.message}`,
        404
      ));
    }
  }

  async createAddress(req, res, next) {
    try {
      const userId = req.user.userId;
      const addressData = req.body;

      const address = await this._manageAddressUseCase.execute(
        userId, 
        'CREATE', 
        addressData
      );
      
      res.status(201).json({
        success: true,
        data: address,
        message: 'Address created successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.CREATE_FAILED,
        `Failed to create address: ${error.message}`,
        400
      ));
    }
  }

  async updateAddress(req, res, next) {
    try {
      const userId = req.user.userId;
      const addressId = req.params.addressId;
      const addressData = req.body;

      const address = await this._manageAddressUseCase.execute(
        userId, 
        'UPDATE', 
        addressData, 
        addressId
      );
      
      res.json({
        success: true,
        data: address,
        message: 'Address updated successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to update address: ${error.message}`,
        400
      ));
    }
  }

  async deleteAddress(req, res, next) {
    try {
      const userId = req.user.userId;
      const addressId = req.params.addressId;

      const result = await this._manageAddressUseCase.execute(
        userId, 
        'DELETE', 
        null, 
        addressId
      );
      
      res.json({
        success: true,
        data: result,
        message: 'Address deleted successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.DELETE_FAILED,
        `Failed to delete address: ${error.message}`,
        400
      ));
    }
  }

  async setDefaultAddress(req, res, next) {
    try {
      const userId = req.user.userId;
      const addressId = req.params.addressId;

      const result = await this._manageAddressUseCase.execute(
        userId, 
        'SET_DEFAULT', 
        null, 
        addressId
      );
      
      res.json({
        success: true,
        data: result,
        message: 'Default address set successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to set default address: ${error.message}`,
        400
      ));
    }
  }

  async getUserDetails(req, res, next) {
    try {
      const userId = req.user.userId;

      const userWithAddresses = await this._userDomainService.getUserWithAddresses(userId);
      
      if (!userWithAddresses) {
        throw new AppError(
          ErrorCodes.USER_NOT_FOUND,
          'User not found',
          404
        );
      }

      res.json({
        success: true,
        data: userWithAddresses,
        message: 'User details retrieved successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.USER_NOT_FOUND,
        `Failed to get user details: ${error.message}`,
        404
      ));
    }
  }

  async deactivateAccount(req, res, next) {
    try {
      const userId = req.user.userId;

      // This would typically call a use case for account deactivation
      // For now, return success message
      
      res.json({
        success: true,
        message: 'Account deactivation request received'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to deactivate account: ${error.message}`,
        400
      ));
    }
  }
}

module.exports = UserController;