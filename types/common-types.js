export class PaginationParams {
  constructor(page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC') {
    this.page = Math.max(1, parseInt(page));
    this.limit = Math.min(Math.max(1, parseInt(limit)), 100);
    this.sortBy = sortBy;
    this.sortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    this.offset = (this.page - 1) * this.limit;
  }
}

export class ApiResponse {
  constructor(success, data = null, message = '', pagination = null) {
    this.success = success;
    this.data = data;
    this.message = message;
    this.pagination = pagination;
    this.timestamp = new Date().toISOString();
  }

  static success(data, message = 'Success', pagination = null) {
    return new ApiResponse(true, data, message, pagination);
  }

  static error(message = 'Error', data = null) {
    return new ApiResponse(false, data, message);
  }
}

export class SearchCriteria {
  constructor(filters = {}, pagination = new PaginationParams()) {
    this.filters = filters;
    this.pagination = pagination;
  }

  addFilter(field, value, operator = '=') {
    this.filters[field] = { value, operator };
    return this;
  }

  toQueryObject() {
    return {
      ...this.filters,
      page: this.pagination.page,
      limit: this.pagination.limit,
      sortBy: this.pagination.sortBy,
      sortOrder: this.pagination.sortOrder
    };
  }
}

export const PaymentMethods = {
  CREDIT_CARD: 'CreditCard',
  DEBIT_CARD: 'DebitCard',
  PAYPAL: 'PayPal',
  MOMO: 'MoMo',
  CASH: 'Cash'
};

export const NotificationTypes = {
  EMAIL: 'Email',
  SMS: 'SMS',
  PUSH: 'Push',
  IN_APP: 'InApp'
};