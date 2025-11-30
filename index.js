// shared/index.js

// Re-export tất cả modules từ các thư mục con
export * from './lib/database/index.js';
export * from './lib/logging/index.js';
export * from './lib/errors/index.js';
export * from './lib/validation/index.js';
export * from './lib/utils/index.js';
export * from './lib/messaging/index.js';
export * from './types/index.js';

// Export các utilities thường dùng nhất
import { dbPool } from './lib/database/index.js';
import { createLogger, logger } from './lib/logging/index.js';
import { ErrorHandler } from './lib/errors/index.js';
import { validateBody, validateParams, validateQuery } from './lib/validation/index.js';
import { DateUtils, StringUtils, CryptoUtils, Formatters } from './lib/utils/index.js';
import { messageBroker, EventPublisher } from './lib/messaging/index.js';
import { ApiResponse, PaginationParams } from './types/index.js';

// Default exports cho các utilities phổ biến
export {
  // Database
  dbPool,
  
  // Logging
  createLogger,
  logger,
  
  // Error Handling
  ErrorHandler,
  
  // Validation
  validateBody,
  validateParams,
  validateQuery,
  
  // Utilities
  DateUtils,
  StringUtils,
  CryptoUtils,
  Formatters,
  
  // Messaging
  messageBroker,
  EventPublisher,
  
  // Common Types
  ApiResponse,
  PaginationParams
};

// Khởi tạo mặc định
export default {
  // Database
  dbPool,
  
  // Logging
  createLogger,
  logger,
  
  // Error Handling
  ErrorHandler,
  
  // Validation
  validateBody,
  validateParams,
  validateQuery,
  
  // Utilities
  DateUtils,
  StringUtils,
  CryptoUtils,
  Formatters,
  
  // Messaging
  messageBroker,
  EventPublisher,
  
  // Common Types
  ApiResponse,
  PaginationParams
};