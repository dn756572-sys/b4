const sql = require('mssql');

class HealthChecker {
  constructor(serviceName, dbConfig = null) {
    this.serviceName = serviceName;
    this.dbConfig = dbConfig;
    this.checks = [];
  }

  addCheck(name, checkFunction) {
    this.checks.push({ name, checkFunction });
  }

  async checkDatabase() {
    if (!this.dbConfig) {
      return { status: 'not_configured', message: 'No database configuration' };
    }

    try {
      const pool = await sql.connect(this.dbConfig);
      const result = await pool.request().query('SELECT 1 as health_check');
      await pool.close();
      
      return { 
        status: 'healthy', 
        message: 'Database connection successful',
        details: { server: this.dbConfig.server, database: this.dbConfig.database }
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: 'Database connection failed',
        error: error.message,
        details: { server: this.dbConfig.server, database: this.dbConfig.database }
      };
    }
  }

  async checkExternalService(url, timeout = 5000) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'X-Health-Check': 'true' }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return { status: 'healthy', message: 'Service responsive' };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: 'Service unreachable',
        error: error.message 
      };
    }
  }

  async performHealthCheck() {
    const results = {
      service: this.serviceName,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {}
    };

    // Kiểm tra database nếu có cấu hình
    if (this.dbConfig) {
      results.checks.database = await this.checkDatabase();
      if (results.checks.database.status === 'unhealthy') {
        results.status = 'degraded';
      }
    }

    // Thực hiện các kiểm tra bổ sung
    for (const check of this.checks) {
      try {
        results.checks[check.name] = await check.checkFunction();
        if (results.checks[check.name].status === 'unhealthy') {
          results.status = 'degraded';
        }
      } catch (error) {
        results.checks[check.name] = {
          status: 'unhealthy',
          error: error.message
        };
        results.status = 'degraded';
      }
    }

    return results;
  }
}

module.exports = HealthChecker;