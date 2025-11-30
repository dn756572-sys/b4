import Joi from 'joi';

export const productCreateSchema = Joi.object({
  categoryId: Joi.string().uuid().required(),
  productName: Joi.string().max(255).required(),
  description: Joi.string().max(1000).optional().allow(''),
  price: Joi.number().positive().precision(2).required(),
  imageUrl: Joi.string().uri().optional().allow(''),
  preparationTime: Joi.number().integer().positive().optional(),
  calories: Joi.number().integer().positive().optional(),
  ingredients: Joi.array().items(Joi.string()).optional(),
  allergens: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

export const productUpdateSchema = Joi.object({
  productName: Joi.string().max(255).optional(),
  description: Joi.string().max(1000).optional().allow(''),
  price: Joi.number().positive().precision(2).optional(),
  imageUrl: Joi.string().uri().optional().allow(''),
  isAvailable: Joi.boolean().optional(),
  preparationTime: Joi.number().integer().positive().optional(),
  calories: Joi.number().integer().positive().optional(),
  ingredients: Joi.array().items(Joi.string()).optional(),
  allergens: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

export const categorySchema = Joi.object({
  categoryName: Joi.string().max(100).required(),
  description: Joi.string().max(500).optional().allow(''),
  imageUrl: Joi.string().uri().optional().allow(''),
  displayOrder: Joi.number().integer().default(0)
});

export const reviewSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().max(1000).optional().allow('')
});

export const inventoryUpdateSchema = Joi.object({
  quantity: Joi.number().integer().min(0).required(),
  minimumStockLevel: Joi.number().integer().min(0).optional()
});