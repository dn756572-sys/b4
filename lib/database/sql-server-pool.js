const sql = require('mssql');
const { logger } = require('../logging/logger');

// Sử dụng biến môi trường từ file .env
const dbConfig = {
  server: process.env.SQL_SERVER_HOST || 'localhost',
  database: process.env.SQL_SERVER_DATABASE_PREFIX + 'UserServiceDB' || 'master',
  user: process.env.SQL_SERVER_USER || 'sa',
  password: process.env.SQL_SERVER_PASSWORD || '123456',
  port: parseInt(process.env.SQL_SERVER_PORT) || 1433,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  },
  options: {
    encrypt: false, // Tắt encrypt cho local development
    trustServerCertificate: true, // Luôn trust certificate
    enableArithAbort: true,
    connectTimeout: 60000, // Tăng timeout
    requestTimeout: 60000,
    cancelTimeout: 30000
  }
};

class SQLServerPool {
  constructor() {
    this.pool = null;
    this.isConnected = false;
    this.connectionAttempts = 0;
    this.maxConnectionAttempts = 3;
  }

  async connect() {
    try {
      console.log('🔌 Attempting to connect to SQL Server...');
      console.log(`   Server: ${dbConfig.server}:${dbConfig.port}`);
      console.log(`   Database: ${dbConfig.database}`);
      console.log(`   Username: ${dbConfig.user}`);
      
      this.pool = await sql.connect(dbConfig);
      this.isConnected = true;
      this.connectionAttempts = 0;
      console.log('✅ SQL Server connection pool established');
      
      // Test connection với query đơn giản
      const result = await this.pool.request().query('SELECT 1 as test');
      console.log('✅ Database connection test successful');
      
      return this.pool;
    } catch (error) {
      this.connectionAttempts++;
      console.error(`❌ Failed to connect to SQL Server (attempt ${this.connectionAttempts}):`, error.message);
      
      if (this.connectionAttempts < this.maxConnectionAttempts) {
        console.log(`🔄 Retrying connection in 5 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 5000));
        return this.connect();
      }
      
      console.error('\n🔧 TROUBLESHOOTING TIPS:');
      console.error('1. Ensure SQL Server is running');
      console.error('2. Check SQL Server Configuration Manager for TCP/IP status');
      console.error('3. Verify Mixed Mode Authentication is enabled');
      console.error('4. Check if user "sa" is enabled and password is correct');
      
      throw new Error(`Failed to connect to SQL Server after ${this.maxConnectionAttempts} attempts: ${error.message}`);
    }
  }

  async getConnection() {
    if (!this.isConnected || !this.pool) {
      await this.connect();
    }
    return this.pool;
  }

  async query(queryString, parameters = {}) {
    try {
      const pool = await this.getConnection();
      const request = pool.request();
      
      // Add parameters to request
      Object.keys(parameters).forEach(key => {
        request.input(key, parameters[key]);
      });

      const result = await request.query(queryString);
      return result.recordset;
    } catch (error) {
      console.error('Database query error:', { query: queryString, error: error.message });
      throw error;
    }
  }

  async executeStoredProcedure(procedureName, parameters = {}) {
    try {
      const pool = await this.getConnection();
      const request = pool.request();
      
      Object.keys(parameters).forEach(key => {
        request.input(key, parameters[key]);
      });

      const result = await request.execute(procedureName);
      return result.recordset;
    } catch (error) {
      console.error('Stored procedure execution error:', { procedure: procedureName, error: error.message });
      throw error;
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.close();
      this.isConnected = false;
      console.log('SQL Server connection pool closed');
    }
  }
}

const dbPool = new SQLServerPool();

// Test connection khi khởi động (optional)
if (require.main === module) {
  dbPool.connect().catch(console.error);
}

module.exports = { dbPool, SQLServerPool };