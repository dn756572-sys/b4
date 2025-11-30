export const OrderStatus = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready',
  OUT_FOR_DELIVERY: 'OutForDelivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled'
};

export const OrderStatusFlow = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
  [OrderStatus.READY]: [OrderStatus.OUT_FOR_DELIVERY],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: []
};

export class Order {
  constructor(data) {
    this.orderId = data.orderId;
    this.userId = data.userId;
    this.orderNumber = data.orderNumber;
    this.totalAmount = parseFloat(data.totalAmount);
    this.status = data.status || OrderStatus.PENDING;
    this.deliveryAddress = data.deliveryAddress;
    this.customerNotes = data.customerNotes;
    this.estimatedDeliveryTime = data.estimatedDeliveryTime;
    this.actualDeliveryTime = data.actualDeliveryTime;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.items = data.items || [];
  }

  canTransitionTo(newStatus) {
    return OrderStatusFlow[this.status]?.includes(newStatus) || false;
  }
}

export class OrderItem {
  constructor(data) {
    this.orderItemId = data.orderItemId;
    this.orderId = data.orderId;
    this.productId = data.productId;
    this.productName = data.productName;
    this.quantity = data.quantity;
    this.unitPrice = parseFloat(data.unitPrice);
    this.totalPrice = parseFloat(data.totalPrice);
    this.specialInstructions = data.specialInstructions;
  }
}

export class Cart {
  constructor(data) {
    this.cartId = data.cartId;
    this.userId = data.userId;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.items = data.items || [];
  }

  get totalItems() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  get totalAmount() {
    return this.items.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
  }
}

export class CartItem {
  constructor(data) {
    this.cartItemId = data.cartItemId;
    this.cartId = data.cartId;
    this.productId = data.productId;
    this.quantity = data.quantity;
    this.addedAt = data.addedAt;
    this.product = data.product; // Populated product details
  }
}