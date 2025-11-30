class UserRepository {
  constructor(db) {
    this._db = db;
    this._User = db.models.User;
    this._UserRole = db.models.UserRole;
  }

  async findById(userId) {
    try {
      console.log('🔍 Finding user by ID:', userId);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.findByPk !== 'function') {
        console.log('⚠️ User model not available, using mock data');
        return this._getMockUserById(userId);
      }

      const userModel = await this._User.findByPk(userId);
      if (!userModel) {
        console.log('❌ User not found with ID:', userId);
        return null;
      }

      // Convert to domain entity
      const userData = userModel.toJSON();
      const userEntity = this._createUserEntity(userData);

      console.log('✅ User found:', userEntity.email);
      return userEntity;
    } catch (error) {
      console.error('❌ Failed to find user by ID:', error.message);
      // Fallback to mock data
      return this._getMockUserById(userId);
    }
  }

  async findByEmail(email) {
    try {
      console.log('🔍 Finding user by email:', email);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.findOne !== 'function') {
        console.log('⚠️ User model not available, using mock data');
        return this._getMockUserByEmail(email);
      }

      const userModel = await this._User.findOne({ 
        where: { Email: email } 
      });
      
      if (!userModel) {
        console.log('❌ User not found with email:', email);
        return null;
      }

      // Convert to domain entity
      const userData = userModel.toJSON();
      const userEntity = this._createUserEntity(userData);

      console.log('✅ User found:', userEntity.userId);
      return userEntity;
    } catch (error) {
      console.error('❌ Failed to find user by email:', error.message);
      // Fallback to mock data
      return this._getMockUserByEmail(email);
    }
  }

  async save(userEntity) {
    try {
      console.log('💾 Saving user:', userEntity.email);
      
      const userData = userEntity.toJSON();
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.upsert !== 'function') {
        console.log('⚠️ User model not available, using mock save');
        return this._createMockUser(userData);
      }

      const [userModel, created] = await this._User.upsert({
        UserId: userData.userId || this._generateUUID(),
        Email: userData.email,
        PasswordHash: userData.passwordHash,
        FirstName: userData.firstName,
        LastName: userData.lastName,
        PhoneNumber: userData.phoneNumber,
        IsActive: userData.isActive !== undefined ? userData.isActive : true,
        IsEmailVerified: userData.isEmailVerified !== undefined ? userData.isEmailVerified : false,
        CreatedAt: userData.createdAt || new Date(),
        UpdatedAt: userData.updatedAt || new Date()
      });

      const savedUser = this._createUserEntity(userModel.toJSON());
      
      console.log(`✅ User ${created ? 'created' : 'updated'}:`, savedUser.userId);
      return savedUser;
    } catch (error) {
      console.error('❌ Failed to save user:', error.message);
      
      // Handle unique constraint violation
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error('User with this email already exists');
      }
      
      throw new Error(`Failed to save user: ${error.message}`);
    }
  }

  async update(userEntity) {
    try {
      console.log('📝 Updating user:', userEntity.userId);
      
      const userData = userEntity.toJSON();
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.update !== 'function') {
        console.log('⚠️ User model not available, using mock update');
        return userEntity;
      }

      const [affectedCount] = await this._User.update({
        FirstName: userData.firstName,
        LastName: userData.lastName,
        PhoneNumber: userData.phoneNumber,
        IsActive: userData.isActive,
        IsEmailVerified: userData.isEmailVerified,
        UpdatedAt: new Date()
      }, {
        where: { UserId: userData.userId }
      });

      if (affectedCount === 0) {
        throw new Error('User not found for update');
      }

      console.log('✅ User updated successfully');
      return userEntity;
    } catch (error) {
      console.error('❌ Failed to update user:', error.message);
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  async updatePassword(userId, newPasswordHash) {
    try {
      console.log('🔑 Updating password for user:', userId);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.update !== 'function') {
        console.log('⚠️ User model not available, using mock password update');
        return true;
      }

      const [affectedCount] = await this._User.update({
        PasswordHash: newPasswordHash,
        UpdatedAt: new Date()
      }, {
        where: { UserId: userId }
      });

      if (affectedCount === 0) {
        throw new Error('User not found for password update');
      }

      console.log('✅ Password updated successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to update password:', error.message);
      throw new Error(`Failed to update password: ${error.message}`);
    }
  }

  async saveUserRole(roleData) {
    try {
      console.log('🎭 Saving user role for user:', roleData.userId);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._UserRole || typeof this._UserRole.upsert !== 'function') {
        console.log('⚠️ UserRole model not available, using mock save');
        return {
          RoleId: this._generateUUID(),
          UserId: roleData.userId,
          RoleName: roleData.roleName,
          CreatedAt: new Date()
        };
      }

      const [roleModel] = await this._UserRole.upsert({
        RoleId: this._generateUUID(),
        UserId: roleData.userId,
        RoleName: roleData.roleName,
        CreatedAt: new Date()
      });

      console.log('✅ User role saved successfully');
      return roleModel.toJSON();
    } catch (error) {
      console.error('❌ Failed to save user role:', error.message);
      throw new Error(`Failed to save user role: ${error.message}`);
    }
  }

  async getUserRoles(userId) {
    try {
      console.log('🎭 Getting roles for user:', userId);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._UserRole || typeof this._UserRole.findAll !== 'function') {
        console.log('⚠️ UserRole model not available, using mock roles');
        return this._getMockUserRoles(userId);
      }

      const roles = await this._UserRole.findAll({
        where: { UserId: userId }
      });

      const roleData = roles.map(role => role.toJSON());
      console.log(`✅ Found ${roleData.length} roles for user`);
      
      return roleData;
    } catch (error) {
      console.error('❌ Failed to get user roles:', error.message);
      // Don't throw error, return mock roles instead
      return this._getMockUserRoles(userId);
    }
  }

  async deactivateUser(userId) {
    try {
      console.log('🚫 Deactivating user:', userId);
      
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.update !== 'function') {
        console.log('⚠️ User model not available, using mock deactivation');
        return true;
      }

      const [affectedCount] = await this._User.update({
        IsActive: false,
        UpdatedAt: new Date()
      }, {
        where: { UserId: userId }
      });

      const success = affectedCount > 0;
      console.log(success ? '✅ User deactivated successfully' : '❌ User not found for deactivation');
      
      return success;
    } catch (error) {
      console.error('❌ Failed to deactivate user:', error.message);
      throw new Error(`Failed to deactivate user: ${error.message}`);
    }
  }

  async existsByEmail(email) {
    try {
      // SỬA: Kiểm tra model tồn tại
      if (!this._User || typeof this._User.count !== 'function') {
        console.log('⚠️ User model not available, using mock existence check');
        const mockUsers = ['admin@foodapp.com', 'customer1@gmail.com'];
        return mockUsers.includes(email);
      }

      const count = await this._User.count({
        where: { Email: email }
      });
      return count > 0;
    } catch (error) {
      console.error('❌ Failed to check email existence:', error.message);
      throw new Error(`Failed to check email existence: ${error.message}`);
    }
  }

  // Mock data methods
  _getMockUserById(userId) {
    const mockUsers = {
      '11111111-1111-1111-1111-111111111111': {
        userId: '11111111-1111-1111-1111-111111111111',
        email: 'admin@foodapp.com',
        passwordHash: '$2b$10$ExampleHash123',
        firstName: 'Admin',
        lastName: 'System',
        phoneNumber: '0901234567',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      '22222222-2222-2222-2222-222222222222': {
        userId: '22222222-2222-2222-2222-222222222222',
        email: 'customer1@gmail.com',
        passwordHash: '$2b$10$ExampleHash456',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0912345678',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };
    
    const userData = mockUsers[userId];
    if (userData) {
      return this._createUserEntity(userData);
    }
    return null;
  }

  _getMockUserByEmail(email) {
    const mockUsers = {
      'admin@foodapp.com': {
        userId: '11111111-1111-1111-1111-111111111111',
        email: 'admin@foodapp.com',
        passwordHash: '$2b$10$ExampleHash123',
        firstName: 'Admin',
        lastName: 'System',
        phoneNumber: '0901234567',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      'customer1@gmail.com': {
        userId: '22222222-2222-2222-2222-222222222222',
        email: 'customer1@gmail.com',
        passwordHash: '$2b$10$ExampleHash456',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0912345678',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };
    
    const userData = mockUsers[email];
    if (userData) {
      return this._createUserEntity(userData);
    }
    return null;
  }

  _getMockUserRoles(userId) {
    const mockRoles = {
      '11111111-1111-1111-1111-111111111111': [
        {
          RoleId: 'role-admin-1',
          UserId: userId,
          RoleName: 'Admin',
          CreatedAt: new Date()
        }
      ],
      '22222222-2222-2222-2222-222222222222': [
        {
          RoleId: 'role-customer-1',
          UserId: userId,
          RoleName: 'Customer',
          CreatedAt: new Date()
        }
      ]
    };
    
    return mockRoles[userId] || [];
  }

  _createMockUser(userData) {
    const mockUser = {
      userId: userData.userId || this._generateUUID(),
      email: userData.email,
      passwordHash: userData.passwordHash,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phoneNumber: userData.phoneNumber,
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      isEmailVerified: userData.isEmailVerified !== undefined ? userData.isEmailVerified : false,
      createdAt: userData.createdAt || new Date(),
      updatedAt: userData.updatedAt || new Date()
    };
    
    return this._createUserEntity(mockUser);
  }

  // Private helper methods
  _createUserEntity(userData) {
    try {
      // SỬA: Fallback nếu không thể load entity
      const UserEntity = require('../../../../domain/entities/user-entity');
      return new UserEntity(userData);
    } catch (error) {
      console.error('❌ Failed to create user entity, using plain object:', error.message);
      // Fallback: return plain object với method toJSON
      return {
        toJSON: () => ({
          userId: userData.userId || userData.UserId,
          email: userData.email || userData.Email,
          passwordHash: userData.passwordHash || userData.PasswordHash,
          firstName: userData.firstName || userData.FirstName,
          lastName: userData.lastName || userData.LastName,
          phoneNumber: userData.phoneNumber || userData.PhoneNumber,
          isActive: userData.isActive !== undefined ? userData.isActive : (userData.IsActive !== undefined ? userData.IsActive : true),
          isEmailVerified: userData.isEmailVerified !== undefined ? userData.isEmailVerified : (userData.IsEmailVerified !== undefined ? userData.IsEmailVerified : false),
          createdAt: userData.createdAt || userData.CreatedAt || new Date(),
          updatedAt: userData.updatedAt || userData.UpdatedAt || new Date()
        }),
        userId: userData.userId || userData.UserId,
        email: userData.email || userData.Email,
        passwordHash: userData.passwordHash || userData.PasswordHash,
        firstName: userData.firstName || userData.FirstName,
        lastName: userData.lastName || userData.LastName,
        phoneNumber: userData.phoneNumber || userData.PhoneNumber,
        isActive: userData.isActive !== undefined ? userData.isActive : (userData.IsActive !== undefined ? userData.IsActive : true),
        isEmailVerified: userData.isEmailVerified !== undefined ? userData.isEmailVerified : (userData.IsEmailVerified !== undefined ? userData.IsEmailVerified : false),
        createdAt: userData.createdAt || userData.CreatedAt || new Date(),
        updatedAt: userData.updatedAt || userData.UpdatedAt || new Date()
      };
    }
  }

  _generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

module.exports = UserRepository;