// user-service/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

class UserServiceApp {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3002;
    this.isHealthy = true;
    this.serviceName = 'user-service';
    
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
    
    console.log('✅ User Service App initialized');
  }

  initializeMiddlewares() {
    // Security middleware
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }
    }));
    
    // CORS configuration - Cho phép tất cả frontend ports
    this.app.use(cors({
      origin: [
        'http://localhost:3000',
        'http://localhost:4000', 
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:3002',
        'http://localhost:3003',
        'http://localhost:3004',
        'http://localhost:3005'
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // Limit each IP to 1000 requests per windowMs
      message: {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests from this IP, please try again later.'
        }
      },
      standardHeaders: true,
      legacyHeaders: false
    });
    this.app.use(limiter);

    // Body parsing middleware
    this.app.use(express.json({ 
      limit: '10mb',
      verify: (req, res, buf) => {
        try {
          if (buf && buf.length > 0) {
            JSON.parse(buf);
          }
        } catch (e) {
          throw new Error('Invalid JSON in request body');
        }
      }
    }));
    
    this.app.use(express.urlencoded({ 
      extended: true, 
      limit: '10mb' 
    }));
    
    this.app.use(cookieParser());
    this.app.use(compression());

    // Request logging middleware
    this.app.use((req, res, next) => {
      const start = Date.now();
      const requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
      
      console.log(`➡️ [${requestId}] ${req.method} ${req.originalUrl}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        contentType: req.get('Content-Type')
      });
      
      // Log request body (trừ password)
      if (req.body && Object.keys(req.body).length > 0) {
        const logBody = { ...req.body };
        if (logBody.password) logBody.password = '***';
        if (logBody.confirmPassword) logBody.confirmPassword = '***';
        console.log(`📦 [${requestId}] Request Body:`, JSON.stringify(logBody).substring(0, 500));
      }
      
      res.on('finish', () => {
        const duration = Date.now() - start;
        const statusIcon = res.statusCode >= 400 ? '❌' : res.statusCode >= 300 ? '⚠️' : '✅';
        console.log(`${statusIcon} [${requestId}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
      });
      
      next();
    });
  }

  initializeRoutes() {
    console.log('🛣️ Initializing User Service routes...');
    
    // ==================== HEALTH & SERVICE ENDPOINTS ====================
    
    // Health check endpoint - Luôn available
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        status: 'healthy',
        service: this.serviceName,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        port: this.port,
        memory: process.memoryUsage(),
        version: '1.0.0'
      });
    });

    // Service discovery registration
    this.app.post('/api/service/register', (req, res) => {
      console.log('📝 Service registration request received:', req.body);
      res.json({
        success: true,
        data: {
          service: this.serviceName,
          status: 'registered',
          port: this.port,
          timestamp: new Date().toISOString(),
          endpoints: {
            health: '/health',
            auth: '/api/auth/*',
            users: '/api/users/*'
          }
        }
      });
    });

    // Service info endpoint
    this.app.get('/api/service/info', (req, res) => {
      res.json({
        success: true,
        data: {
          service: this.serviceName,
          version: '1.0.0',
          status: 'running',
          port: this.port,
          environment: process.env.NODE_ENV || 'development',
          timestamp: new Date().toISOString()
        }
      });
    });

    // ==================== AUTHENTICATION ENDPOINTS ====================
    
    // Mock user database
    const mockUsers = {
      'admin@foodapp.com': {
        userId: '11111111-1111-1111-1111-111111111111',
        email: 'admin@foodapp.com',
        password: 'admin123', // In real app, this would be hashed
        firstName: 'Admin',
        lastName: 'System',
        phoneNumber: '0901234567',
        roles: ['Admin'],
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date()
      },
      'customer1@gmail.com': {
        userId: '22222222-2222-2222-2222-222222222222',
        email: 'customer1@gmail.com',
        password: 'customer123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0912345678',
        roles: ['Customer'],
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date()
      },
      'customer2@gmail.com': {
        userId: '33333333-3333-3333-3333-333333333333',
        email: 'customer2@gmail.com',
        password: 'customer123',
        firstName: 'Jane',
        lastName: 'Smith',
        phoneNumber: '0923456789',
        roles: ['Customer'],
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date()
      }
    };

    // Mock JWT utility
    const jwtUtils = {
      generateToken: (payload) => {
        const header = Buffer.from(JSON.stringify({ 
          alg: 'HS256', 
          typ: 'JWT' 
        })).toString('base64url');
        
        const payloadData = Buffer.from(JSON.stringify({
          ...payload,
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
          iss: 'user-service',
          aud: 'food-ordering-app'
        })).toString('base64url');
        
        const signature = 'mock-signature-for-development';
        
        return `${header}.${payloadData}.${signature}`;
      },
      
      verifyToken: (token) => {
        try {
          const parts = token.split('.');
          if (parts.length !== 3) {
            throw new Error('Invalid token format');
          }
          
          const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
          
          // Check expiration
          if (payload.exp && Date.now() >= payload.exp * 1000) {
            throw new Error('Token expired');
          }
          
          return payload;
        } catch (error) {
          throw new Error('Invalid token: ' + error.message);
        }
      },
      
      isValidToken: (token) => {
        try {
          this.verifyToken(token);
          return true;
        } catch {
          return false;
        }
      }
    };

    // Auth middleware
    const authMiddleware = (req, res, next) => {
      try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({
            success: false,
            error: {
              code: 'MISSING_TOKEN',
              message: 'Authorization token is required'
            }
          });
        }

        const token = authHeader.substring(7);
        
        console.log('🔐 Authenticating token...');
        const decoded = jwtUtils.verifyToken(token);
        
        req.user = decoded;
        console.log('✅ Token authenticated for user:', decoded.userId);
        next();
      } catch (error) {
        console.error('❌ Token authentication failed:', error.message);
        
        let statusCode = 401;
        let errorCode = 'INVALID_TOKEN';
        let errorMessage = 'Invalid token';

        if (error.message.includes('expired')) {
          errorCode = 'TOKEN_EXPIRED';
          errorMessage = 'Token expired';
        }

        res.status(statusCode).json({
          success: false,
          error: {
            code: errorCode,
            message: errorMessage
          }
        });
      }
    };

    // LOGIN endpoint
    this.app.post('/api/auth/login', async (req, res) => {
      try {
        const { email, password } = req.body;
        
        console.log('🔐 Login attempt for:', email);
        
        // Validation
        if (!email || !password) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Email and password are required'
            }
          });
        }

        // Find user
        const user = mockUsers[email];
        if (!user) {
          console.log('❌ User not found:', email);
          return res.status(401).json({
            success: false,
            error: {
              code: 'AUTHENTICATION_ERROR',
              message: 'Invalid email or password'
            }
          });
        }

        // Check password
        if (password !== user.password) {
          console.log('❌ Invalid password for:', email);
          return res.status(401).json({
            success: false,
            error: {
              code: 'AUTHENTICATION_ERROR',
              message: 'Invalid email or password'
            }
          });
        }

        // Check if user is active
        if (!user.isActive) {
          return res.status(403).json({
            success: false,
            error: {
              code: 'ACCOUNT_DISABLED',
              message: 'Account is disabled'
            }
          });
        }

        // Generate token
        const tokenPayload = {
          userId: user.userId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roles: user.roles
        };

        const token = jwtUtils.generateToken(tokenPayload);

        // Prepare user response (exclude password)
        const userResponse = {
          userId: user.userId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          roles: user.roles,
          isEmailVerified: user.isEmailVerified
        };

        console.log('✅ Login successful for:', email);
        
        res.json({
          success: true,
          data: {
            user: userResponse,
            token: token
          },
          message: 'Login successful'
        });

      } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Login failed. Please try again.'
          }
        });
      }
    });

    // REGISTER endpoint
    this.app.post('/api/auth/register', async (req, res) => {
      try {
        const { email, password, firstName, lastName, phoneNumber } = req.body;
        
        console.log('👤 Registration attempt for:', email);
        
        // Validation
        if (!email || !password || !firstName || !lastName) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Email, password, first name, and last name are required'
            }
          });
        }

        // Check if user already exists
        if (mockUsers[email]) {
          return res.status(409).json({
            success: false,
            error: {
              code: 'USER_EXISTS',
              message: 'User with this email already exists'
            }
          });
        }

        // Create new user
        const newUserId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newUser = {
          userId: newUserId,
          email,
          password, // In real app, hash this password
          firstName,
          lastName,
          phoneNumber: phoneNumber || '',
          roles: ['Customer'],
          isActive: true,
          isEmailVerified: false,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        // Add to mock database
        mockUsers[email] = newUser;

        // Generate token
        const tokenPayload = {
          userId: newUser.userId,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          roles: newUser.roles
        };

        const token = jwtUtils.generateToken(tokenPayload);

        // Prepare user response
        const userResponse = {
          userId: newUser.userId,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          phoneNumber: newUser.phoneNumber,
          roles: newUser.roles,
          isEmailVerified: newUser.isEmailVerified
        };

        console.log('✅ Registration successful for:', email);
        
        res.status(201).json({
          success: true,
          data: {
            user: userResponse,
            token: token
          },
          message: 'Registration successful'
        });

      } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Registration failed. Please try again.'
          }
        });
      }
    });

    // LOGOUT endpoint
    this.app.post('/api/auth/logout', authMiddleware, (req, res) => {
      console.log('🚪 Logout for user:', req.user.userId);
      res.json({
        success: true,
        message: 'Logout successful'
      });
    });

    // GET PROFILE endpoint
    this.app.get('/api/auth/profile', authMiddleware, (req, res) => {
      console.log('👤 Get profile for:', req.user.userId);
      
      const userEmail = req.user.email;
      const user = mockUsers[userEmail];
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
      }

      const userResponse = {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };

      res.json({
        success: true,
        data: {
          user: userResponse
        }
      });
    });

    // UPDATE PROFILE endpoint
    this.app.put('/api/auth/profile', authMiddleware, (req, res) => {
      try {
        const { firstName, lastName, phoneNumber } = req.body;
        const userEmail = req.user.email;
        
        console.log('✏️ Update profile for:', userEmail, { firstName, lastName, phoneNumber });
        
        const user = mockUsers[userEmail];
        if (!user) {
          return res.status(404).json({
            success: false,
            error: {
              code: 'USER_NOT_FOUND',
              message: 'User not found'
            }
          });
        }

        // Update user data
        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
        user.updatedAt = new Date();

        const userResponse = {
          userId: user.userId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          roles: user.roles,
          isEmailVerified: user.isEmailVerified,
          updatedAt: user.updatedAt
        };

        res.json({
          success: true,
          data: {
            user: userResponse
          },
          message: 'Profile updated successfully'
        });

      } catch (error) {
        console.error('❌ Profile update error:', error);
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Profile update failed'
          }
        });
      }
    });

    // ==================== USER MANAGEMENT ENDPOINTS ====================
    
    // GET USER PROFILE (public endpoint)
    this.app.get('/api/users/profile', authMiddleware, (req, res) => {
      console.log('👤 Get user profile for:', req.user.userId);
      
      const userEmail = req.user.email;
      const user = mockUsers[userEmail];
      
      const userResponse = {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        isEmailVerified: user.isEmailVerified
      };

      res.json({
        success: true,
        data: {
          user: userResponse
        }
      });
    });

    // GET ALL USERS (admin only)
    this.app.get('/api/users', authMiddleware, (req, res) => {
      // Check if user is admin
      if (!req.user.roles.includes('Admin')) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Insufficient permissions'
          }
        });
      }

      console.log('📊 Get all users requested by admin:', req.user.userId);
      
      const usersList = Object.values(mockUsers).map(user => ({
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt
      }));

      res.json({
        success: true,
        data: {
          users: usersList,
          total: usersList.length
        }
      });
    });

    // ==================== UTILITY ENDPOINTS ====================
    
    // Verify token endpoint
    this.app.post('/api/auth/verify-token', (req, res) => {
      try {
        const { token } = req.body;
        
        if (!token) {
          return res.status(400).json({
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Token is required'
            }
          });
        }

        const decoded = jwtUtils.verifyToken(token);
        
        res.json({
          success: true,
          data: {
            valid: true,
            user: decoded
          }
        });

      } catch (error) {
        res.json({
          success: true,
          data: {
            valid: false,
            error: error.message
          }
        });
      }
    });

    // Refresh token endpoint
    this.app.post('/api/auth/refresh-token', authMiddleware, (req, res) => {
      console.log('🔄 Refresh token for user:', req.user.userId);
      
      const userEmail = req.user.email;
      const user = mockUsers[userEmail];
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
      }

      const tokenPayload = {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles
      };

      const newToken = jwtUtils.generateToken(tokenPayload);

      res.json({
        success: true,
        data: {
          token: newToken
        },
        message: 'Token refreshed successfully'
      });
    });

    // ==================== ROOT & 404 HANDLERS ====================
    
    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'User Service API',
        service: this.serviceName,
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        port: this.port,
        environment: process.env.NODE_ENV || 'development',
        endpoints: {
          health: '/health',
          auth: {
            login: 'POST /api/auth/login',
            register: 'POST /api/auth/register',
            logout: 'POST /api/auth/logout',
            profile: 'GET /api/auth/profile',
            refresh: 'POST /api/auth/refresh-token',
            verify: 'POST /api/auth/verify-token'
          },
          users: {
            profile: 'GET /api/users/profile',
            list: 'GET /api/users (admin only)'
          },
          service: {
            info: 'GET /api/service/info',
            register: 'POST /api/service/register'
          }
        }
      });
    });

    // 404 handler for undefined routes
    this.app.use('*', (req, res) => {
      console.log('❌ Route not found:', req.method, req.originalUrl);
      res.status(404).json({
        success: false,
        error: {
          code: 'ROUTE_NOT_FOUND',
          message: `Route ${req.method} ${req.originalUrl} not found`,
          service: this.serviceName,
          availableEndpoints: [
            'GET /health',
            'GET /',
            'POST /api/auth/login',
            'POST /api/auth/register',
            'GET /api/auth/profile',
            'GET /api/users/profile'
          ]
        }
      });
    });

    console.log('✅ All routes initialized successfully');
  }

  initializeErrorHandling() {
    // Global error handler
    this.app.use((error, req, res, next) => {
      console.error('🚨 Global error handler:', {
        message: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        service: this.serviceName
      });
      
      // Default error response
      let statusCode = 500;
      let errorCode = 'INTERNAL_ERROR';
      let errorMessage = 'Internal server error';

      // Handle specific error types
      if (error.message.includes('Invalid JSON')) {
        statusCode = 400;
        errorCode = 'INVALID_JSON';
        errorMessage = 'Invalid JSON in request body';
      } else if (error.message.includes('Invalid token')) {
        statusCode = 401;
        errorCode = 'INVALID_TOKEN';
        errorMessage = 'Invalid token';
      } else if (error.message.includes('Token expired')) {
        statusCode = 401;
        errorCode = 'TOKEN_EXPIRED';
        errorMessage = 'Token expired';
      } else if (error.message.includes('Validation')) {
        statusCode = 400;
        errorCode = 'VALIDATION_ERROR';
        errorMessage = error.message;
      }

      res.status(statusCode).json({
        success: false,
        error: {
          code: errorCode,
          message: errorMessage,
          service: this.serviceName,
          ...(process.env.NODE_ENV === 'development' && { 
            details: error.message,
            stack: error.stack 
          })
        }
      });
    });
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(this.port, '0.0.0.0', (error) => {
        if (error) {
          console.error('❌ Failed to start User Service:', error);
          reject(error);
          return;
        }

        console.log('\n🚀 User Service Started Successfully!');
        console.log('=========================================');
        console.log(`📍 Port: ${this.port}`);
        console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🏥 Health: http://localhost:${this.port}/health`);
        console.log(`🔐 Login: POST http://localhost:${this.port}/api/auth/login`);
        console.log(`👤 Register: POST http://localhost:${this.port}/api/auth/register`);
        console.log(`📊 Service Info: http://localhost:${this.port}/api/service/info`);
        console.log('=========================================\n');
        
        console.log('🧪 Test Credentials:');
        console.log('   Admin:    admin@foodapp.com / admin123');
        console.log('   Customer: customer1@gmail.com / customer123');
        console.log('   Customer: customer2@gmail.com / customer123\n');
        
        console.log('🎯 Available Endpoints:');
        console.log('   POST /api/auth/login     - User login');
        console.log('   POST /api/auth/register  - User registration');
        console.log('   GET  /api/auth/profile   - Get user profile');
        console.log('   PUT  /api/auth/profile   - Update profile');
        console.log('   POST /api/auth/logout    - User logout');
        console.log('   GET  /api/users/profile  - Get user profile (public)');
        console.log('   GET  /api/users          - Get all users (admin only)\n');

        resolve();
      });

      // Handle server errors
      this.server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
          console.error(`❌ Port ${this.port} is already in use`);
          console.log('💡 Please check if another service is running on this port');
          reject(error);
        } else {
          console.error('❌ Server error:', error);
          reject(error);
        }
      });

      // Graceful shutdown handlers
      process.on('SIGTERM', () => this.gracefulShutdown());
      process.on('SIGINT', () => this.gracefulShutdown());
    });
  }

  async gracefulShutdown() {
    console.log('🛑 Received shutdown signal, gracefully closing User Service...');
    
    this.isHealthy = false;
    
    if (this.server) {
      this.server.close(() => {
        console.log('✅ User Service closed successfully');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('❌ Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    } else {
      process.exit(0);
    }
  }

  getApp() {
    return this.app;
  }
}

// Start the application if this file is run directly
if (require.main === module) {
  const app = new UserServiceApp();
  app.start().catch(error => {
    console.error('❌ Failed to start User Service:', error);
    process.exit(1);
  });
}

module.exports = UserServiceApp;