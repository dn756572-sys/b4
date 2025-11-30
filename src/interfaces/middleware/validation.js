const { validationResult } = require('express-validator');
const { AppError } = require('../../../shared/errors/app-error');
const { ErrorCodes } = require('../../../shared/errors/error-codes');

class ValidationMiddleware {
  validateRequest(req, res, next) {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(error => ({
        field: error.param,
        message: error.msg,
        value: error.value
      }));

      throw new AppError(
        'Validation failed',
        ErrorCodes.VALIDATION_ERROR,
        400,
        errorMessages
      );
    }

    next();
  }

  // Specific validators for common patterns
  validatePagination(req, res, next) {
    const { page = 1, limit = 10 } = req.query;
    
    req.query.page = Math.max(1, parseInt(page));
    req.query.limit = Math.min(100, Math.max(1, parseInt(limit)));
    
    next();
  }

  validateUUID(paramName) {
    return (req, res, next) => {
      const value = req.params[paramName];
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      
      if (!uuidRegex.test(value)) {
        throw new AppError(
          `Invalid UUID format for ${paramName}`,
          ErrorCodes.VALIDATION_ERROR,
          400
        );
      }
      
      next();
    };
  }

  validateEmailDomain(allowedDomains = []) {
    return (req, res, next) => {
      const email = req.body.email;
      
      if (email && allowedDomains.length > 0) {
        const domain = email.split('@')[1];
        if (!allowedDomains.includes(domain)) {
          throw new AppError(
            `Email domain not allowed. Allowed domains: ${allowedDomains.join(', ')}`,
            ErrorCodes.VALIDATION_ERROR,
            400
          );
        }
      }
      
      next();
    };
  }

  validateFileUpload(allowedMimeTypes = [], maxSize = 5 * 1024 * 1024) {
    return (req, res, next) => {
      if (!req.file) {
        return next();
      }

      // Check file size
      if (req.file.size > maxSize) {
        throw new AppError(
          `File size too large. Maximum size: ${maxSize / 1024 / 1024}MB`,
          ErrorCodes.VALIDATION_ERROR,
          400
        );
      }

      // Check MIME type
      if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(req.file.mimetype)) {
        throw new AppError(
          `Invalid file type. Allowed types: ${allowedMimeTypes.join(', ')}`,
          ErrorCodes.VALIDATION_ERROR,
          400
        );
      }

      next();
    };
  }

  // Sanitization middleware
  sanitizeInput(req, res, next) {
    // Sanitize string fields in body
    if (req.body) {
      Object.keys(req.body).forEach(key => {
        if (typeof req.body[key] === 'string') {
          req.body[key] = req.body[key].trim();
          
          // Prevent XSS attacks
          req.body[key] = req.body[key]
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
        }
      });
    }

    // Sanitize query parameters
    if (req.query) {
      Object.keys(req.query).forEach(key => {
        if (typeof req.query[key] === 'string') {
          req.query[key] = req.query[key].trim();
        }
      });
    }

    next();
  }

  // Rate limiting validation
  validateRateLimit(requestsPerMinute = 60) {
    const requests = new Map();

    return (req, res, next) => {
      const ip = req.ip;
      const now = Date.now();
      const windowStart = now - 60000; // 1 minute

      // Clean old entries
      for (const [key, value] of requests.entries()) {
        if (value.timestamp < windowStart) {
          requests.delete(key);
        }
      }

      const userRequests = requests.get(ip) || { count: 0, timestamp: now };
      
      if (userRequests.count >= requestsPerMinute) {
        throw new AppError(
          'Too many requests. Please try again later.',
          ErrorCodes.RATE_LIMIT_EXCEEDED,
          429
        );
      }

      userRequests.count++;
      userRequests.timestamp = now;
      requests.set(ip, userRequests);

      // Add rate limit headers
      res.set({
        'X-RateLimit-Limit': requestsPerMinute,
        'X-RateLimit-Remaining': requestsPerMinute - userRequests.count,
        'X-RateLimit-Reset': new Date(now + 60000).toISOString()
      });

      next();
    };
  }
}

module.exports = ValidationMiddleware;