const { JWTProvider } = require('../../infrastructure/auth/jwt-provider');
const { UserRepository } = require('../../infrastructure/persistence/repositories');
const { AppError } = require('../../../../shared/lib/errors/app-error');

const jwtProvider = new JWTProvider();
const userRepository = new UserRepository();

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access token required', 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwtProvider.verifyAccessToken(token);

    // Get user from database
    const user = await userRepository.findById(decoded.userId);
    
    if (!user) {
      throw new AppError('User not found', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 401);
    }

    // Add user to request object
    req.user = {
      userId: user.id,
      email: user.email,
      roles: user.roles,
      isEmailVerified: user.isEmailVerified
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Invalid access token', 401));
    }
  }
};

const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    const decoded = jwtProvider.verifyAccessToken(token);
    const user = await userRepository.findById(decoded.userId);
    
    if (user && user.isActive) {
      req.user = {
        userId: user.id,
        email: user.email,
        roles: user.roles,
        isEmailVerified: user.isEmailVerified
      };
    }

    next();
  } catch (error) {
    // If token is invalid, continue without user
    next();
  }
};

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const hasRole = req.user.roles.some(role => allowedRoles.includes(role));
    
    if (!hasRole) {
      throw new AppError('Insufficient permissions', 403);
    }

    next();
  };
};

const adminMiddleware = roleMiddleware(['Admin']);
const managerMiddleware = roleMiddleware(['Admin', 'Manager']);

module.exports = {
  authMiddleware,
  optionalAuthMiddleware,
  roleMiddleware,
  adminMiddleware,
  managerMiddleware
};