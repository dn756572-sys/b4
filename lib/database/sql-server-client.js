
const { dbPool } = require('./sql-server-pool');
const { logger } = require('../logging/logger');
const { AppError } = require('../errors/app-error');

class SQLServerClient {
  constructor(serviceName) {
    this.serviceName = serviceName;
    this.dbConfig = this.getDatabaseConfig();
  }

  getDatabaseConfig() {
    const dbPrefix = process.env.SQL_SERVER_DATABASE_PREFIX || '';
    let databaseName;

    switch (this.serviceName) {
      case 'user-service':
        databaseName = `${dbPrefix}UserServiceDB`;
        break;
      case 'catalog-service':
        databaseName = `${dbPrefix}CatalogServiceDB`;
        break;
      case 'order-service':
        databaseName = `${dbPrefix}OrderServiceDB`;
        break;
      case 'payment-service':
        databaseName = `${dbPrefix}PaymentServiceDB`;
        break;
      case 'notification-service':
        databaseName = `${dbPrefix}NotificationServiceDB`;
        break;
      case 'service-discovery':
        databaseName = `${dbPrefix}ServiceDiscoveryDB`;
        break;
      default:
        databaseName = 'master';
    }

    return {
      server: process.env.SQL_SERVER_HOST || 'localhost',
      database: databaseName,
      user: process.env.SQL_SERVER_USER || 'sa',
      password: process.env.SQL_SERVER_PASSWORD || '123456',
      port: parseInt(process.env.SQL_SERVER_PORT) || 1433,
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
      },
      options: {
        encrypt: process.env.SQL_SERVER_ENCRYPT === 'true',
        trustServerCertificate: process.env.SQL_SERVER_TRUST_CERT === 'true' || true,
        enableArithAbort: true,
        connectTimeout: 60000,
        requestTimeout: 60000
      }
    };
  }

  async connect() {
    try {
      logger.info(`🔌 Connecting to database: ${this.dbConfig.database}`, {
        service: this.serviceName,
        server: this.dbConfig.server,
        database: this.dbConfig.database
      });

      await dbPool.connect();
      
      logger.info(`✅ Database connection established for ${this.serviceName}`, {
        service: this.serviceName,
        database: this.dbConfig.database
      });

      return true;
    } catch (error) {
      logger.error(`❌ Database connection failed for ${this.serviceName}`, {
        service: this.serviceName,
        database: this.dbConfig.database,
        error: error.message
      });
      
      throw new AppError(
        `Database connection failed: ${error.message}`,
        'DATABASE_CONNECTION_ERROR',
        503
      );
    }
  }

  async healthCheck() {
    try {
      const result = await dbPool.query('SELECT 1 as health_status');
      return {
        status: 'healthy',
        database: this.dbConfig.database,
        service: this.serviceName,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        database: this.dbConfig.database,
        service: this.serviceName,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async query(queryString, parameters = {}) {
    const startTime = Date.now();
    
    try {
      logger.debug('Executing database query', {
        service: this.serviceName,
        query: queryString,
        parameters: this.sanitizeParameters(parameters)
      });

      const result = await dbPool.query(queryString, parameters);
      
      const executionTime = Date.now() - startTime;
      logger.debug('Database query completed', {
        service: this.serviceName,
        executionTime: `${executionTime}ms`,
        rowsAffected: result.length
      });

      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      logger.error('Database query failed', {
        service: this.serviceName,
        query: queryString,
        parameters: this.sanitizeParameters(parameters),
        executionTime: `${executionTime}ms`,
        error: error.message
      });

      throw this.handleDatabaseError(error);
    }
  }

  async executeStoredProcedure(procedureName, parameters = {}) {
    const startTime = Date.now();
    
    try {
      logger.debug('Executing stored procedure', {
        service: this.serviceName,
        procedure: procedureName,
        parameters: this.sanitizeParameters(parameters)
      });

      const result = await dbPool.executeStoredProcedure(procedureName, parameters);
      
      const executionTime = Date.now() - startTime;
      logger.debug('Stored procedure completed', {
        service: this.serviceName,
        procedure: procedureName,
        executionTime: `${executionTime}ms`,
        rowsAffected: result.length
      });

      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      logger.error('Stored procedure failed', {
        service: this.serviceName,
        procedure: procedureName,
        parameters: this.sanitizeParameters(parameters),
        executionTime: `${executionTime}ms`,
        error: error.message
      });

      throw this.handleDatabaseError(error);
    }
  }

  async beginTransaction() {
    try {
      const pool = await dbPool.getConnection();
      const transaction = new sql.Transaction(pool);
      await transaction.begin();
      
      logger.debug('Database transaction started', {
        service: this.serviceName
      });

      return transaction;
    } catch (error) {
      logger.error('Failed to begin transaction', {
        service: this.serviceName,
        error: error.message
      });
      throw this.handleDatabaseError(error);
    }
  }

  async commitTransaction(transaction) {
    try {
      await transaction.commit();
      logger.debug('Database transaction committed', {
        service: this.serviceName
      });
    } catch (error) {
      logger.error('Failed to commit transaction', {
        service: this.serviceName,
        error: error.message
      });
      throw this.handleDatabaseError(error);
    }
  }

  async rollbackTransaction(transaction) {
    try {
      await transaction.rollback();
      logger.warn('Database transaction rolled back', {
        service: this.serviceName
      });
    } catch (error) {
      logger.error('Failed to rollback transaction', {
        service: this.serviceName,
        error: error.message
      });
    }
  }

  handleDatabaseError(error) {
    // SQL Server error code mapping
    const errorMappings = {
      18456: { code: 'INVALID_CREDENTIALS', statusCode: 401, message: 'Database authentication failed' },
      4060: { code: 'DATABASE_NOT_FOUND', statusCode: 503, message: 'Database not found' },
      10928: { code: 'RESOURCE_LIMIT', statusCode: 503, message: 'Database resource limit reached' },
      10929: { code: 'RESOURCE_LIMIT', statusCode: 503, message: 'Database resource limit reached' },
      40197: { code: 'SERVICE_ERROR', statusCode: 503, message: 'Database service error' },
      40501: { code: 'SERVICE_BUSY', statusCode: 503, message: 'Database service is busy' },
      4221: { code: 'CONNECTION_FAILED', statusCode: 503, message: 'Database connection failed' },
      1205: { code: 'DEADLOCK_VICTIM', statusCode: 409, message: 'Database deadlock occurred' },
      2627: { code: 'DUPLICATE_ENTRY', statusCode: 409, message: 'Duplicate entry' },
      547: { code: 'FOREIGN_KEY_VIOLATION', statusCode: 400, message: 'Foreign key constraint violation' },
      515: { code: 'NULL_CONSTRAINT', statusCode: 400, message: 'Null constraint violation' }
    };

    const errorCode = error.number || error.code;
    const errorMapping = errorMappings[errorCode];

    if (errorMapping) {
      return new AppError(
        `${errorMapping.message}: ${error.message}`,
        errorMapping.code,
        errorMapping.statusCode,
        { originalError: error.message, errorCode }
      );
    }

    // Default database error
    return new AppError(
      `Database operation failed: ${error.message}`,
      'DATABASE_ERROR',
      500,
      { originalError: error.message, errorCode }
    );
  }

  sanitizeParameters(parameters) {
    const sanitized = { ...parameters };
    
    // Remove sensitive data from logs
    if (sanitized.password) {
      sanitized.password = '***';
    }
    if (sanitized.token) {
      sanitized.token = '***';
    }
    if (sanitized.email) {
      sanitized.email = sanitized.email.replace(/(?<=.).(?=.*@)/g, '*');
    }

    return sanitized;
  }

  async close() {
    try {
      await dbPool.close();
      logger.info(`Database connection closed for ${this.serviceName}`, {
        service: this.serviceName
      });
    } catch (error) {
      logger.error('Error closing database connection', {
        service: this.serviceName,
        error: error.message
      });
    }
  }

  // Utility methods for common operations
  async findOne(table, whereClause, parameters = {}) {
    const whereConditions = Object.keys(whereClause)
      .map(key => `${key} = @${key}`)
      .join(' AND ');

    const query = `SELECT TOP 1 * FROM ${table} WHERE ${whereConditions}`;
    
    Object.keys(whereClause).forEach(key => {
      parameters[key] = whereClause[key];
    });

    const results = await this.query(query, parameters);
    return results[0] || null;
  }

  async findAll(table, whereClause = {}, parameters = {}, options = {}) {
    const whereConditions = Object.keys(whereClause)
      .map(key => `${key} = @${key}`)
      .join(' AND ');

    const whereClauseStr = whereConditions ? `WHERE ${whereConditions}` : '';
    const orderByClause = options.orderBy ? `ORDER BY ${options.orderBy}` : '';
    const limitClause = options.limit ? `TOP ${options.limit}` : '';

    const query = `SELECT ${limitClause} * FROM ${table} ${whereClauseStr} ${orderByClause}`.trim();
    
    Object.keys(whereClause).forEach(key => {
      parameters[key] = whereClause[key];
    });

    return await this.query(query, parameters);
  }

  async insert(table, data) {
    const columns = Object.keys(data).join(', ');
    const values = Object.keys(data).map(key => `@${key}`).join(', ');

    const query = `INSERT INTO ${table} (${columns}) OUTPUT INSERTED.* VALUES (${values})`;
    
    const results = await this.query(query, data);
    return results[0];
  }

  async update(table, data, whereClause) {
    const setClause = Object.keys(data)
      .map(key => `${key} = @${key}`)
      .join(', ');

    const whereConditions = Object.keys(whereClause)
      .map(key => `${key} = @where_${key}`)
      .join(' AND ');

    const query = `UPDATE ${table} SET ${setClause} OUTPUT INSERTED.* WHERE ${whereConditions}`;
    
    const parameters = { ...data };
    Object.keys(whereClause).forEach(key => {
      parameters[`where_${key}`] = whereClause[key];
    });

    const results = await this.query(query, parameters);
    return results[0];
  }

  async delete(table, whereClause) {
    const whereConditions = Object.keys(whereClause)
      .map(key => `${key} = @${key}`)
      .join(' AND ');

    const query = `DELETE FROM ${table} OUTPUT DELETED.* WHERE ${whereConditions}`;
    
    const results = await this.query(query, whereClause);
    return results;
  }
}

// Factory function to create client for specific service
function createDatabaseClient(serviceName) {
  return new SQLServerClient(serviceName);
}

module.exports = {
  SQLServerClient,
  createDatabaseClient,
  dbPool // Export the pool for direct access if needed
};
