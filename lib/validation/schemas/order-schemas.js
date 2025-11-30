import Joi from 'joi';

export const createOrderSchema = Joi.object({
  deliveryAddress: Joi.object({
    addressLine1: Joi.string().max(255).required(),
    addressLine2: Joi.string().max(255).optional().allow(''),
    city: Joi.string().max(100).required(),
    state: Joi.string().max(100).required(),
    zipCode: Joi.string().max(20).required(),
    country: Joi.string().max(100).default('Vietnam')
  }).required(),
  customerNotes: Joi.string().max(500).optional().allow(''),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      specialInstructions: Joi.string().max(500).optional().allow('')
    })
  ).min(1).required()
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid(
    'Pending', 'Confirmed', 'Preparing', 'Ready', 
    'OutForDelivery', 'Delivered', 'Cancelled'
  ).required(),
  notes: Joi.string().max(500).optional().allow('')
});

export const cartItemSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).required()
});