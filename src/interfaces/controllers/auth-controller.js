// Tạo AppError class local thay thế
class AppError extends Error {
  constructor(code, message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

class AuthController {
  constructor(registerUserUseCase, authenticateUserUseCase, authDomainService) {
    this._registerUserUseCase = registerUserUseCase;
    this._authenticateUserUseCase = authenticateUserUseCase;
    this._authDomainService = authDomainService;
  }

  async register(req, res, next) {
    try {
      console.log('📝 Registration request received:', { 
        email: req.body.email, 
        firstName: req.body.firstName,
        lastName: req.body.lastName 
      });

      const { email, password, firstName, lastName, phoneNumber } = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Email, password, first name and last name are required',
          400
        );
      }

      if (password.length < 6) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Password must be at least 6 characters long',
          400
        );
      }

      if (!this._isValidEmail(email)) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Invalid email format',
          400
        );
      }

      // SỬA: Kiểm tra nếu use case không tồn tại
      if (!this._registerUserUseCase) {
        console.log('⚠️ Register use case not available, using mock registration');
        
        // Mock registration response
        const mockUser = {
          UserId: 'mock-user-' + Date.now(),
          Email: email,
          FirstName: firstName,
          LastName: lastName,
          PhoneNumber: phoneNumber,
          IsActive: true,
          IsEmailVerified: false,
          roles: ['Customer'] // 🔥 THÊM ROLE MẶC ĐỊNH
        };

        // Mock token generation
        const mockToken = 'mock-jwt-token-' + Date.now();

        console.log('✅ Mock user registered successfully:', mockUser.UserId);

        return res.status(201).json({
          success: true,
          data: {
            user: {
              userId: mockUser.UserId,
              email: mockUser.Email,
              firstName: mockUser.FirstName,
              lastName: mockUser.LastName,
              phoneNumber: mockUser.PhoneNumber,
              roles: mockUser.roles, // 🔥 TRẢ VỀ ROLES
              role: 'Customer' // 🔥 THÊM ROLE ĐỂ TƯƠNG THÍCH
            },
            token: mockToken
          },
          message: 'User registered successfully (mock)'
        });
      }

      const result = await this._registerUserUseCase.execute({
        email,
        password,
        firstName,
        lastName,
        phoneNumber
      });

      console.log('✅ User registered successfully:', result.user.UserId);

      res.status(201).json({
        success: true,
        data: {
          user: {
            userId: result.user.UserId,
            email: result.user.Email,
            firstName: result.user.FirstName,
            lastName: result.user.LastName,
            phoneNumber: result.user.PhoneNumber,
            roles: result.user.roles || ['Customer'], // 🔥 ĐẢM BẢO CÓ ROLES
            role: (result.user.roles && result.user.roles[0]) || 'Customer' // 🔥 THÊM ROLE ĐỂ TƯƠNG THÍCH
          },
          token: result.token
        },
        message: 'User registered successfully'
      });
    } catch (error) {
      console.error('❌ Registration error:', error.message);
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      console.log('🔐 Login request received:', { email: req.body.email });

      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Email and password are required',
          400
        );
      }

      if (!this._isValidEmail(email)) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Invalid email format',
          400
        );
      }

      // SỬA: Kiểm tra nếu use case không tồn tại
      if (!this._authenticateUserUseCase) {
        console.log('⚠️ Authenticate use case not available, using mock authentication');
        
        // Mock authentication logic - 🔥 SỬA: THÊM ROLE CHÍNH XÁC
        const mockUsers = {
          'admin@foodapp.com': { 
            password: 'admin123', 
            userId: '11111111-1111-1111-1111-111111111111', 
            roles: ['Admin'], // 🔥 ROLE ADMIN
            userData: {
              UserId: '11111111-1111-1111-1111-111111111111',
              Email: 'admin@foodapp.com',
              FirstName: 'Admin',
              LastName: 'System',
              PhoneNumber: '0901234567',
              IsActive: true,
              IsEmailVerified: true
            }
          },
          'customer1@gmail.com': { 
            password: 'customer123', 
            userId: '22222222-2222-2222-2222-222222222222', 
            roles: ['Customer'], // 🔥 ROLE CUSTOMER
            userData: {
              UserId: '22222222-2222-2222-2222-222222222222',
              Email: 'customer1@gmail.com',
              FirstName: 'John',
              LastName: 'Doe',
              PhoneNumber: '0912345678',
              IsActive: true,
              IsEmailVerified: true
            }
          }
        };

        const user = mockUsers[email];
        
        if (!user) {
          throw new AppError(
            'AUTHENTICATION_ERROR',
            'Invalid email or password',
            401
          );
        }

        if (password !== user.password) {
          throw new AppError(
            'AUTHENTICATION_ERROR',
            'Invalid email or password',
            401
          );
        }

        const mockToken = 'mock-jwt-token-' + Date.now();

        console.log('✅ Mock login successful for user:', user.userId);

        return res.json({
          success: true,
          data: {
            user: {
              userId: user.userId,
              email: user.userData.Email,
              firstName: user.userData.FirstName,
              lastName: user.userData.LastName,
              phoneNumber: user.userData.PhoneNumber,
              roles: user.roles, // 🔥 TRẢ VỀ ROLES
              role: user.roles[0] // 🔥 THÊM ROLE ĐỂ TƯƠNG THÍCH
            },
            token: mockToken
          },
          message: 'Login successful (mock)'
        });
      }

      const result = await this._authenticateUserUseCase.execute({
        email,
        password
      });

      console.log('✅ Login successful for user:', result.user.UserId);

      res.json({
        success: true,
        data: {
          user: {
            userId: result.user.UserId,
            email: result.user.Email,
            firstName: result.user.FirstName,
            lastName: result.user.LastName,
            phoneNumber: result.user.PhoneNumber,
            roles: result.user.roles || ['Customer'], // 🔥 ĐẢM BẢO CÓ ROLES
            role: (result.user.roles && result.user.roles[0]) || 'Customer' // 🔥 THÊM ROLE ĐỂ TƯƠNG THÍCH
          },
          token: result.token
        },
        message: 'Login successful'
      });
    } catch (error) {
      console.error('❌ Login error:', error.message);
      
      // Provide more specific error messages
      if (error.message.includes('Invalid credentials') || error.message.includes('User not found')) {
        next(new AppError(
          'AUTHENTICATION_ERROR',
          'Invalid email or password',
          401
        ));
      } else if (error.message.includes('Inactive')) {
        next(new AppError(
          'ACCOUNT_INACTIVE',
          'Account is inactive',
          403
        ));
      } else {
        next(error);
      }
    }
  }

  async logout(req, res, next) {
    try {
      console.log('🚪 Logout request received');
      
      // In a stateless JWT system, logout is handled client-side
      res.json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      console.error('❌ Logout error:', error.message);
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Refresh token is required',
          400
        );
      }

      // Implementation would depend on your refresh token strategy
      throw new AppError(
        'NOT_IMPLEMENTED',
        'Refresh token functionality not implemented',
        501
      );
    } catch (error) {
      console.error('❌ Refresh token error:', error.message);
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      // req.user should be set by auth middleware
      const user = req.user;

      if (!user) {
        throw new AppError(
          'UNAUTHORIZED',
          'User not authenticated',
          401
        );
      }

      console.log('👤 Profile request for user:', user.userId);

      res.json({
        success: true,
        data: {
          user: {
            userId: user.userId,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber,
            roles: user.roles || ['Customer'], // 🔥 ĐẢM BẢO CÓ ROLES
            role: user.role || (user.roles && user.roles[0]) || 'Customer' // 🔥 THÊM ROLE ĐỂ TƯƠNG THÍCH
          }
        }
      });
    } catch (error) {
      console.error('❌ Get profile error:', error.message);
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.userId;

      if (!currentPassword || !newPassword) {
        throw new AppError(
          'VALIDATION_ERROR',
          'Current password and new password are required',
          400
        );
      }

      if (newPassword.length < 6) {
        throw new AppError(
          'VALIDATION_ERROR',
          'New password must be at least 6 characters long',
          400
        );
      }

      // Implementation would go here
      throw new AppError(
        'NOT_IMPLEMENTED',
        'Change password functionality not implemented',
        501
      );
    } catch (error) {
      console.error('❌ Change password error:', error.message);
      next(error);
    }
  }

  // Utility method for email validation
  _isValidEmail(email) {
    if (!email || typeof email !== 'string') {
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Health check endpoint
  async healthCheck(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          service: 'auth-service',
          status: 'healthy',
          timestamp: new Date().toISOString(),
          version: '1.0.0'
        }
      });
    } catch (error) {
      console.error('❌ Health check error:', error.message);
      next(error);
    }
  }
}

module.exports = AuthController;