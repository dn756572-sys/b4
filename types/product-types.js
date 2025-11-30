export const ProductStatus = {
  AVAILABLE: 'available',
  UNAVAILABLE: 'unavailable',
  DISCONTINUED: 'discontinued'
};

export class Product {
  constructor(data) {
    this.productId = data.productId;
    this.categoryId = data.categoryId;
    this.productName = data.productName;
    this.description = data.description;
    this.price = parseFloat(data.price);
    this.imageUrl = data.imageUrl;
    this.isAvailable = data.isAvailable ?? true;
    this.preparationTime = data.preparationTime;
    this.calories = data.calories;
    this.ingredients = data.ingredients || [];
    this.allergens = data.allergens || [];
    this.tags = data.tags || [];
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }
}

export class Category {
  constructor(data) {
    this.categoryId = data.categoryId;
    this.categoryName = data.categoryName;
    this.description = data.description;
    this.imageUrl = data.imageUrl;
    this.displayOrder = data.displayOrder || 0;
    this.isActive = data.isActive ?? true;
    this.createdAt = data.createdAt;
  }
}

export class Inventory {
  constructor(data) {
    this.inventoryId = data.inventoryId;
    this.productId = data.productId;
    this.quantity = data.quantity;
    this.reservedQuantity = data.reservedQuantity || 0;
    this.minimumStockLevel = data.minimumStockLevel || 5;
    this.updatedAt = data.updatedAt;
  }

  get availableQuantity() {
    return this.quantity - this.reservedQuantity;
  }

  hasSufficientStock(required) {
    return this.availableQuantity >= required;
  }
}

export class Review {
  constructor(data) {
    this.reviewId = data.reviewId;
    this.productId = data.productId;
    this.userId = data.userId;
    this.rating = data.rating;
    this.comment = data.comment;
    this.isVerified = data.isVerified || false;
    this.createdAt = data.createdAt;
  }
}