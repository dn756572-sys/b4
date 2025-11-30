const Joi = require('joi');
const { AppError } = require('../../../shared/lib/errors/app-error');

const serviceRegistrationSchema = Joi.object({
  serviceName: Joi.string().min(1).max(50).required(),
  serviceVersion: Joi.string().pattern(/^\d+\.\d+\.\d+$/).required(),
  serviceIp: Joi.string().ip().required(),
  servicePort: Joi.number().integer().min(1).max(65535).required()
});

const validateServiceRegistration = (req, res, next) => {
  const { error } = serviceRegistrationSchema.validate(req.body);
  
  if (error) {
    throw new AppError(`Validation error: ${error.details[0].message}`, 400);
  }
  
  next();
};

const serviceDiscoverySchema = Joi.object({
  serviceName: Joi.string().min(1).max(50).required(),
  serviceVersion: Joi.string().pattern(/^\d+\.\d+\.\d+$/).required()
});

const validateServiceDiscovery = (req, res, next) => {
  const { error } = serviceDiscoverySchema.validate(req.params);
  
  if (error) {
    throw new AppError(`Validation error: ${error.details[0].message}`, 400);
  }
  
  next();
};

module.exports = {
  validateServiceRegistration,
  validateServiceDiscovery
};