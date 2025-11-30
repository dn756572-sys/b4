export const UserRoles = {
  CUSTOMER: 'Customer',
  ADMIN: 'Admin',
  MANAGER: 'Manager'
};

export const UserStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended'
};

export class User {
  constructor(data) {
    this.userId = data.userId;
    this.email = data.email;
    this.passwordHash = data.passwordHash;
    this.firstName = data.firstName;
    this.lastName = data.lastName;
    this.phoneNumber = data.phoneNumber;
    this.isActive = data.isActive ?? true;
    this.isEmailVerified = data.isEmailVerified ?? false;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.roles = data.roles || [UserRoles.CUSTOMER];
  }
}

export class UserProfile {
  constructor(data) {
    this.profileId = data.profileId;
    this.userId = data.userId;
    this.dateOfBirth = data.dateOfBirth;
    this.avatarUrl = data.avatarUrl;
    this.preferences = data.preferences || {};
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }
}

export class Address {
  constructor(data) {
    this.addressId = data.addressId;
    this.userId = data.userId;
    this.addressLine1 = data.addressLine1;
    this.addressLine2 = data.addressLine2;
    this.city = data.city;
    this.state = data.state;
    this.zipCode = data.zipCode;
    this.country = data.country || 'Vietnam';
    this.isDefault = data.isDefault || false;
    this.createdAt = data.createdAt;
  }
}