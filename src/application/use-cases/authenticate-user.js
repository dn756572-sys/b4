class AuthenticateUserUseCase {
  constructor(authDomainService) {
    this._authDomainService = authDomainService;
  }

  async execute(credentials) {
    const { email, password } = credentials;

    console.log('🔐 Starting user authentication for:', email);

    if (!email || !password) {
      console.error('❌ Authentication failed: Email and password are required');
      throw new Error('Email and password are required');
    }

    if (typeof email !== 'string' || typeof password !== 'string') {
      console.error('❌ Authentication failed: Email and password must be strings');
      throw new Error('Email and password must be strings');
    }

    if (email.trim() === '' || password.trim() === '') {
      console.error('❌ Authentication failed: Email and password cannot be empty');
      throw new Error('Email and password cannot be empty');
    }

    try {
      const result = await this._authDomainService.authenticateUser(email, password);
      
      if (!result || !result.user || !result.token) {
        console.error('❌ Authentication failed: Invalid response from domain service');
        throw new Error('Authentication failed');
      }

      // 🔥 ĐẢM BẢO USER CÓ ROLES
      if (!result.user.roles || !Array.isArray(result.user.roles)) {
        console.warn('⚠️ User roles not found, setting default role');
        result.user.roles = ['Customer'];
      }

      console.log('✅ User authenticated successfully:', {
        userId: result.user.UserId,
        roles: result.user.roles
      });
      return result;
    } catch (error) {
      console.error('❌ Authentication use case error:', error.message);
      
      // Re-throw the error with proper context
      if (error.message.includes('Invalid credentials') || error.message.includes('not found')) {
        throw new Error('Invalid email or password');
      } else if (error.message.includes('inactive')) {
        throw new Error('Account is inactive');
      } else {
        throw new Error(`Authentication failed: ${error.message}`);
      }
    }
  }

  // Additional method for token validation
  async validateToken(token) {
    try {
      if (!token) {
        throw new Error('Token is required');
      }

      const result = await this._authDomainService.validateToken(token);
      return result;
    } catch (error) {
      console.error('❌ Token validation error:', error.message);
      throw error;
    }
  }

  // Method for getting user by token
  async getUserByToken(token) {
    try {
      if (!token) {
        throw new Error('Token is required');
      }

      const result = await this._authDomainService.getUserByToken(token);
      return result;
    } catch (error) {
      console.error('❌ Get user by token error:', error.message);
      throw error;
    }
  }
}

module.exports = AuthenticateUserUseCase;