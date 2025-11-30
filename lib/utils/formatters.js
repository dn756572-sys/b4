import { StringUtils } from './string-utils.js';
import { DateUtils } from './date-utils.js';

export class Formatters {
  static formatUserResponse(user) {
    if (!user) return null;
    
    const { passwordHash, ...userData } = user;
    return userData;
  }

  static formatProductResponse(product) {
    if (!product) return null;
    
    return {
      ...product,
      price: parseFloat(product.price),
      formattedPrice: StringUtils.formatCurrency(product.price)
    };
  }

  static formatOrderResponse(order) {
    if (!order) return null;

    return {
      ...order,
      totalAmount: parseFloat(order.totalAmount),
      formattedTotalAmount: StringUtils.formatCurrency(order.totalAmount),
      estimatedDeliveryTime: order.estimatedDeliveryTime 
        ? DateUtils.formatDateTime(order.estimatedDeliveryTime)
        : null,
      actualDeliveryTime: order.actualDeliveryTime
        ? DateUtils.formatDateTime(order.actualDeliveryTime)
        : null,
      createdAt: DateUtils.formatDateTime(order.createdAt),
      updatedAt: DateUtils.formatDateTime(order.updatedAt)
    };
  }

  static formatPaymentResponse(payment) {
    if (!payment) return null;

    return {
      ...payment,
      amount: parseFloat(payment.amount),
      formattedAmount: StringUtils.formatCurrency(payment.amount),
      paymentDate: payment.paymentDate 
        ? DateUtils.formatDateTime(payment.paymentDate)
        : null,
      maskedTransactionId: payment.transactionId 
        ? StringUtils.truncate(payment.transactionId, 20)
        : null
    };
  }

  static formatAddressResponse(address) {
    if (!address) return null;

    const formattedAddress = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.zipCode,
      address.country
    ].filter(Boolean).join(', ');

    return {
      ...address,
      formattedAddress
    };
  }

  static paginateResponse(data, page, limit, totalCount) {
    const totalPages = Math.ceil(totalCount / limit);
    
    return {
      data,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalItems: totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  }
}