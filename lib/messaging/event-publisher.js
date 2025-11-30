import { messageBroker } from './message-broker.js';
import { EventTypes, EventPayloads } from './event-types.js';
import { logger } from '../logging/logger.js';

export class EventPublisher {
  constructor(serviceName) {
    this.serviceName = serviceName;
  }

  async publishUserRegistered(user, correlationId = null) {
    const payload = EventPayloads.USER_REGISTERED(user);
    await this.publish(EventTypes.USER_REGISTERED, payload, correlationId, user.userId);
  }

  async publishOrderCreated(order, correlationId = null) {
    const payload = EventPayloads.ORDER_CREATED(order);
    await this.publish(EventTypes.ORDER_CREATED, payload, correlationId, order.userId);
  }

  async publishOrderStatusUpdated(order, oldStatus, correlationId = null) {
    const payload = {
      ...EventPayloads.ORDER_STATUS_UPDATED(order),
      oldStatus
    };
    await this.publish(EventTypes.ORDER_STATUS_UPDATED, payload, correlationId, order.userId);
  }

  async publishPaymentProcessed(payment, correlationId = null) {
    const payload = EventPayloads.PAYMENT_PROCESSED(payment);
    await this.publish(EventTypes.PAYMENT_PROCESSED, payload, correlationId, payment.userId);
  }

  async publishProductCreated(product, correlationId = null) {
    const payload = EventPayloads.PRODUCT_CREATED(product);
    await this.publish(EventTypes.PRODUCT_CREATED, payload, correlationId);
  }

  async publishInventoryUpdated(productId, newQuantity, oldQuantity, correlationId = null) {
    const payload = {
      productId,
      newQuantity,
      oldQuantity,
      timestamp: new Date().toISOString()
    };
    await this.publish(EventTypes.INVENTORY_UPDATED, payload, correlationId);
  }

  async publish(eventType, payload, correlationId = null, userId = null) {
    try {
      const metadata = {
        correlationId,
        service: this.serviceName,
        userId
      };

      await messageBroker.publish(eventType, payload, eventType, metadata);
      
      logger.info('Event published successfully', {
        eventType,
        correlationId,
        service: this.serviceName
      });
    } catch (error) {
      logger.error('Failed to publish event:', {
        eventType,
        error: error.message,
        correlationId
      });
      // Don't throw error to avoid breaking main flow
    }
  }
}

// Create pre-configured publishers for each service
export const userEventPublisher = new EventPublisher('user-service');
export const catalogEventPublisher = new EventPublisher('catalog-service');
export const orderEventPublisher = new EventPublisher('order-service');
export const paymentEventPublisher = new EventPublisher('payment-service');