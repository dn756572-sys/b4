export const EventTypes = {
  // User Events
  USER_REGISTERED: 'USER_REGISTERED',
  USER_PROFILE_UPDATED: 'USER_PROFILE_UPDATED',
  USER_PASSWORD_CHANGED: 'USER_PASSWORD_CHANGED',

  // Catalog Events
  PRODUCT_CREATED: 'PRODUCT_CREATED',
  PRODUCT_UPDATED: 'PRODUCT_UPDATED',
  PRODUCT_DELETED: 'PRODUCT_DELETED',
  INVENTORY_UPDATED: 'INVENTORY_UPDATED',

  // Order Events
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_STATUS_UPDATED: 'ORDER_STATUS_UPDATED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  ORDER_DELIVERED: 'ORDER_DELIVERED',

  // Payment Events
  PAYMENT_PROCESSED: 'PAYMENT_PROCESSED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  REFUND_PROCESSED: 'REFUND_PROCESSED',

  // Notification Events
  NOTIFICATION_SENT: 'NOTIFICATION_SENT',
  NOTIFICATION_FAILED: 'NOTIFICATION_FAILED'
};

export class EventMessage {
  constructor(type, payload, metadata = {}) {
    this.id = generateEventId();
    this.type = type;
    this.payload = payload;
    this.timestamp = new Date().toISOString();
    this.metadata = {
      correlationId: metadata.correlationId || null,
      service: metadata.service || 'unknown',
      userId: metadata.userId || null,
      ...metadata
    };
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      payload: this.payload,
      timestamp: this.timestamp,
      metadata: this.metadata
    };
  }
}

function generateEventId() {
  return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Event payload schemas
export const EventPayloads = {
  USER_REGISTERED: (user) => ({
    userId: user.userId,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName
  }),

  ORDER_CREATED: (order) => ({
    orderId: order.orderId,
    userId: order.userId,
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount,
    items: order.items
  }),

  ORDER_STATUS_UPDATED: (order) => ({
    orderId: order.orderId,
    orderNumber: order.orderNumber,
    oldStatus: order.oldStatus,
    newStatus: order.newStatus,
    userId: order.userId
  }),

  PAYMENT_PROCESSED: (payment) => ({
    paymentId: payment.paymentId,
    orderId: payment.orderId,
    userId: payment.userId,
    amount: payment.amount,
    paymentMethod: payment.paymentMethod
  })
};