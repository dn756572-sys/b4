import { AppError, ValidationError, NotFoundError, ConflictError } from './app-error.js';

// User Service Domain Errors
export class UserNotFoundError extends NotFoundError {
  constructor(userId) {
    super(`User with ID ${userId} not found`);
  }
}

export class EmailAlreadyExistsError extends ConflictError {
  constructor(email) {
    super(`Email ${email} is already registered`);
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
}

// Catalog Service Domain Errors
export class ProductNotFoundError extends NotFoundError {
  constructor(productId) {
    super(`Product with ID ${productId} not found`);
  }
}

export class InsufficientStockError extends AppError {
  constructor(productName, requested, available) {
    super(
      `Insufficient stock for ${productName}. Requested: ${requested}, Available: ${available}`,
      422,
      'INSUFFICIENT_STOCK'
    );
  }
}

// Order Service Domain Errors
export class OrderNotFoundError extends NotFoundError {
  constructor(orderId) {
    super(`Order with ID ${orderId} not found`);
  }
}

export class InvalidOrderStatusError extends ValidationError {
  constructor(currentStatus, expectedStatus) {
    super(`Invalid order status. Current: ${currentStatus}, Expected: ${expectedStatus}`);
  }
}

// Payment Service Domain Errors
export class PaymentFailedError extends AppError {
  constructor(gatewayMessage) {
    super('Payment processing failed', 402, 'PAYMENT_FAILED', { gatewayMessage });
  }
}

export class PaymentNotFoundError extends NotFoundError {
  constructor(paymentId) {
    super(`Payment with ID ${paymentId} not found`);
  }
}