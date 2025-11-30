const { logger } = require('../logging/logger');
const { AppError } = require('./app-error');

class ErrorHandler {
  static handleError(error, req, res, next) {
    const correlationId = req.correlationId || 'unknown';

    // Log error
    logger.error('Error occurred:', {
      correlationId,
      error: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      userId: req.user?.userId
    });

    // If response already sent, delegate to default error handler
    if (res.headersSent) {
      return next(error);
    }

    // Handle AppError instances
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        ...error.toJSON(),
        correlationId
      });
    }

    // Handle MongoDB duplicate key errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_KEY',
          message: 'Resource already exists',
          details: error.keyValue,
          timestamp: new Date().toISOString()
        },
        correlationId
      });
    }

    // Handle JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid authentication token',
          timestamp: new Date().toISOString()
        },
        correlationId
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Authentication token expired',
          timestamp: new Date().toISOString()
        },
        correlationId
      });
    }

    // Handle validation errors (Joi, etc.)
    if (error.isJoi) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: error.details,
          timestamp: new Date().toISOString()
        },
        correlationId
      });
    }

    // Default error
    const statusCode = error.statusCode || error.status || 500;
    res.status(statusCode).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
        timestamp: new Date().toISOString()
      },
      correlationId
    });
  }

  static async handleUncaughtException(error) {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  }

  static async handleUnhandledRejection(reason, promise) {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  }
}

// Global error handlers
process.on('uncaughtException', ErrorHandler.handleUncaughtException);
process.on('unhandledRejection', ErrorHandler.handleUnhandledRejection);

module.exports = { ErrorHandler, errorHandler: ErrorHandler.handleError };