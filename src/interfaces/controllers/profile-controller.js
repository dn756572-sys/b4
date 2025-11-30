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
  UPDATE_FAILED: 'UPDATE_FAILED',
  OPERATION_FAILED: 'OPERATION_FAILED'
};

class ProfileController {
  constructor(
    updateProfileUseCase,
    userRepository,
    profileRepository
  ) {
    this._updateProfileUseCase = updateProfileUseCase;
    this._userRepository = userRepository;
    this._profileRepository = profileRepository;
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user.userId;

      const user = await this._userRepository.findById(userId);
      if (!user) {
        throw new AppError(
          ErrorCodes.USER_NOT_FOUND,
          'User not found',
          404
        );
      }

      const profile = await this._profileRepository.findByUserId(userId);

      res.json({
        success: true,
        data: {
          user: user.toJSON(),
          profile: profile ? profile.toJSON() : null
        },
        message: 'Profile retrieved successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.USER_NOT_FOUND,
        `Failed to get profile: ${error.message}`,
        404
      ));
    }
  }

  async updateProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const updates = req.body;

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

  async uploadAvatar(req, res, next) {
    try {
      const userId = req.user.userId;
      
      if (!req.file) {
        throw new AppError(
          ErrorCodes.VALIDATION_ERROR,
          'Avatar file is required',
          400
        );
      }

      const avatarUrl = `/uploads/avatars/${req.file.filename}`;

      // Update profile with new avatar URL
      const result = await this._updateProfileUseCase.execute(userId, {
        avatarUrl
      });

      res.json({
        success: true,
        data: {
          avatarUrl: avatarUrl
        },
        message: 'Avatar uploaded successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to upload avatar: ${error.message}`,
        400
      ));
    }
  }

  async updatePreferences(req, res, next) {
    try {
      const userId = req.user.userId;
      const { preferences } = req.body;

      if (!preferences || typeof preferences !== 'object') {
        throw new AppError(
          ErrorCodes.VALIDATION_ERROR,
          'Preferences object is required',
          400
        );
      }

      const result = await this._updateProfileUseCase.execute(userId, {
        preferences
      });
      
      res.json({
        success: true,
        data: result.profile,
        message: 'Preferences updated successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.UPDATE_FAILED,
        `Failed to update preferences: ${error.message}`,
        400
      ));
    }
  }

  async getPreferences(req, res, next) {
    try {
      const userId = req.user.userId;

      const profile = await this._profileRepository.findByUserId(userId);
      
      const preferences = profile ? profile.preferences : {};

      res.json({
        success: true,
        data: {
          preferences
        },
        message: 'Preferences retrieved successfully'
      });
    } catch (error) {
      next(new AppError(
        ErrorCodes.OPERATION_FAILED,
        `Failed to get preferences: ${error.message}`,
        400
      ));
    }
  }
}

module.exports = ProfileController;