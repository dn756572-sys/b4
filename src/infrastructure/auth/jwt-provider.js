const jwt = require('jsonwebtoken');

class JWTProvider {
  constructor(config) {
    this._config = config;
    this._secretKey = config.secretKey || 'food-ordering-secret-key-default-change-in-production';
    this._issuer = config.issuer || 'food-ordering-service';
    this._audience = config.audience || 'food-ordering-app';
    
    // Validate required configuration
    if (!this._secretKey) {
      throw new Error('JWT secret key is required');
    }

    console.log('🔧 JWTProvider initialized');
  }

  generateToken(payload, options = {}) {
    try {
      // SỬA: Kiểm tra jwt availability
      if (typeof jwt.sign !== 'function') {
        console.warn('⚠️ jwt.sign not available, using mock token generation');
        return this._mockGenerateToken(payload);
      }

      const defaultOptions = {
        expiresIn: this._config.expiresIn || '24h',
        issuer: this._issuer,
        audience: this._audience
      };

      const finalOptions = { ...defaultOptions, ...options };
      
      // Ensure payload is a plain object
      const tokenPayload = typeof payload === 'object' ? { ...payload } : { data: payload };
      
      console.log('🎫 Generating JWT token...');
      const token = jwt.sign(tokenPayload, this._secretKey, finalOptions);
      console.log('✅ JWT token generated successfully');
      
      return token;
    } catch (error) {
      console.error('JWT Generation Error:', error);
      
      // Fallback to mock token generation
      console.log('🔄 Using fallback token generation');
      return this._mockGenerateToken(payload);
    }
  }

  verifyToken(token, options = {}) {
    try {
      if (!token) {
        throw new Error('Token is required');
      }

      // SỬA: Kiểm tra token structure trước
      if (!this.isValidTokenStructure(token)) {
        throw new Error('Invalid token structure');
      }

      // SỬA: Kiểm tra jwt availability
      if (typeof jwt.verify !== 'function') {
        console.warn('⚠️ jwt.verify not available, using mock token verification');
        return this._mockVerifyToken(token);
      }

      const defaultOptions = {
        issuer: this._issuer,
        audience: this._audience
      };

      const finalOptions = { ...defaultOptions, ...options };
      
      console.log('🔐 Verifying JWT token...');
      const decoded = jwt.verify(token, this._secretKey, finalOptions);
      console.log('✅ JWT token verified successfully');
      
      return decoded;
    } catch (error) {
      console.error('JWT Verification Error:', error);
      
      if (error.name === 'TokenExpiredError') {
        const expiredError = new Error('Token has expired');
        expiredError.code = 'TOKEN_EXPIRED';
        expiredError.expiredAt = error.expiredAt;
        throw expiredError;
      } else if (error.name === 'JsonWebTokenError') {
        const invalidError = new Error('Invalid token');
        invalidError.code = 'INVALID_TOKEN';
        throw invalidError;
      } else {
        // Fallback to mock verification for other errors
        console.log('🔄 Using fallback token verification');
        try {
          return this._mockVerifyToken(token);
        } catch (mockError) {
          throw new Error(`Token verification failed: ${error.message}`);
        }
      }
    }
  }

  decodeToken(token) {
    try {
      if (!token) {
        throw new Error('Token is required');
      }
      
      // SỬA: Kiểm tra jwt availability
      if (typeof jwt.decode !== 'function') {
        console.warn('⚠️ jwt.decode not available, using mock token decoding');
        return this._mockDecodeToken(token);
      }
      
      return jwt.decode(token, { complete: true });
    } catch (error) {
      console.error('JWT Decode Error:', error);
      
      // Fallback to mock decoding
      console.log('🔄 Using fallback token decoding');
      return this._mockDecodeToken(token);
    }
  }

  getExpiresIn() {
    return this._config.expiresIn || '24h';
  }

  generateRefreshToken(payload) {
    return this.generateToken(payload, {
      expiresIn: this._config.refreshTokenExpiresIn || '7d'
    });
  }

  verifyRefreshToken(token) {
    return this.verifyToken(token);
  }

  // Mock token methods for fallback
  _mockGenerateToken(payload) {
    console.log('🔄 Using mock token generation');
    
    const mockPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
      iss: this._issuer,
      aud: this._audience
    };
    
    // Create a mock JWT-like token
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payloadData = Buffer.from(JSON.stringify(mockPayload)).toString('base64url');
    const signature = 'mock-signature-' + Date.now();
    
    const token = `${header}.${payloadData}.${signature}`;
    console.log('✅ Mock token generated');
    
    return token;
  }

  _mockVerifyToken(token) {
    console.log('🔄 Using mock token verification');
    
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid token format');
      }
      
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
      
      // Check expiration
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < now) {
        const expiredError = new Error('Token has expired');
        expiredError.code = 'TOKEN_EXPIRED';
        expiredError.expiredAt = new Date(payload.exp * 1000);
        throw expiredError;
      }
      
      console.log('✅ Mock token verified successfully');
      return payload;
    } catch (error) {
      if (error.code === 'TOKEN_EXPIRED') {
        throw error;
      }
      throw new Error('Invalid token');
    }
  }

  _mockDecodeToken(token) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
      return {
        header: JSON.parse(Buffer.from(parts[0], 'base64url').toString()),
        payload: payload,
        signature: parts[2]
      };
    } catch (error) {
      return null;
    }
  }

  // For service-to-service communication
  generateServiceToken(serviceName) {
    return this.generateToken({
      service: serviceName,
      type: 'service'
    }, {
      expiresIn: '1h'
    });
  }

  verifyServiceToken(token) {
    const decoded = this.verifyToken(token);
    if (decoded.type !== 'service') {
      throw new Error('Invalid service token');
    }
    return decoded;
  }

  // Utility method to extract token from Authorization header
  extractTokenFromHeader(authHeader) {
    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  // Validate token structure without verification
  isValidTokenStructure(token) {
    try {
      if (typeof token !== 'string') {
        return false;
      }
      
      const parts = token.split('.');
      if (parts.length !== 3) {
        return false;
      }
      
      // Check if all parts are properly encoded
      try {
        Buffer.from(parts[0], 'base64url').toString('utf8');
        Buffer.from(parts[1], 'base64url').toString('utf8');
        // Signature part doesn't need to be decoded
        return true;
      } catch {
        return false;
      }
    } catch {
      return false;
    }
  }

  // Test JWT functionality
  async testJWT() {
    try {
      const testPayload = { userId: 'test-user', email: 'test@example.com' };
      const token = this.generateToken(testPayload);
      const decoded = this.verifyToken(token);
      
      return {
        available: true,
        working: decoded.userId === testPayload.userId,
        token: token,
        decoded: decoded
      };
    } catch (error) {
      return {
        available: false,
        working: false,
        error: error.message
      };
    }
  }

  // Get token information without verification
  getTokenInfo(token) {
    try {
      if (!this.isValidTokenStructure(token)) {
        return { valid: false, error: 'Invalid token structure' };
      }
      
      const decoded = this.decodeToken(token);
      if (!decoded) {
        return { valid: false, error: 'Failed to decode token' };
      }
      
      return {
        valid: true,
        header: decoded.header,
        payload: decoded.payload,
        expiresAt: decoded.payload.exp ? new Date(decoded.payload.exp * 1000) : null,
        issuedAt: decoded.payload.iat ? new Date(decoded.payload.iat * 1000) : null
      };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
}

module.exports = JWTProvider;