import { ValidationError } from '../errors/app-error.js';

export class SchemaValidator {
  static validate(schema) {
    return (req, res, next) => {
      const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
        allowUnknown: false
      });

      if (error) {
        const details = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          type: detail.type
        }));

        return next(new ValidationError('Validation failed', details));
      }

      // Replace request body with validated data
      req.body = value;
      next();
    };
  }

  static validateParams(schema) {
    return (req, res, next) => {
      const { error, value } = schema.validate(req.params, {
        abortEarly: false,
        stripUnknown: true
      });

      if (error) {
        const details = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          type: detail.type
        }));

        return next(new ValidationError('Invalid parameters', details));
      }

      req.params = value;
      next();
    };
  }

  static validateQuery(schema) {
    return (req, res, next) => {
      const { error, value } = schema.validate(req.query, {
        abortEarly: false,
        stripUnknown: true,
        convert: true
      });

      if (error) {
        const details = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          type: detail.type
        }));

        return next(new ValidationError('Invalid query parameters', details));
      }

      req.query = value;
      next();
    };
  }
}

// Convenience functions
export const validateBody = (schema) => SchemaValidator.validate(schema);
export const validateParams = (schema) => SchemaValidator.validateParams(schema);
export const validateQuery = (schema) => SchemaValidator.validateQuery(schema);