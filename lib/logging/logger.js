const winston = require('winston');
const { v4: uuidv4 } = require('uuid');

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Generate correlation ID for request tracing
const generateCorrelationId = () => uuidv4();

const logFormat = printf(({ level, message, timestamp, stack, correlationId, service }) => {
  return `${timestamp} [${correlationId || 'system'}] ${service || 'unknown'} ${level}: ${stack || message}`;
});

class Logger {
  constructor(serviceName = 'unknown') {
    this.serviceName = serviceName;
    this.correlationId = null;

    try {
      // Ensure logs directory exists
      const fs = require('fs');
      const path = require('path');
      const logsDir = path.join(process.cwd(), 'logs');
      if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
      }

      this.logger = winston.createLogger({
        level: process.env.LOG_LEVEL || 'info',
        format: combine(
          errors({ stack: true }),
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          logFormat
        ),
        defaultMeta: { service: this.serviceName },
        transports: [
          new winston.transports.Console({
            format: combine(colorize(), logFormat)
          }),
          new winston.transports.File({ 
            filename: `logs/${serviceName}-error.log`, 
            level: 'error' 
          }),
          new winston.transports.File({ 
            filename: `logs/${serviceName}-combined.log` 
          })
        ],
        // Thêm exception handlers để tránh crash
        exceptionHandlers: [
          new winston.transports.Console({
            format: combine(colorize(), logFormat)
          }),
          new winston.transports.File({ 
            filename: `logs/${serviceName}-exceptions.log` 
          })
        ],
        rejectionHandlers: [
          new winston.transports.Console({
            format: combine(colorize(), logFormat)
          }),
          new winston.transports.File({ 
            filename: `logs/${serviceName}-rejections.log` 
          })
        ]
      });

      // Test logger hoạt động
      this.logger.info(`Logger initialized for service: ${serviceName}`);
    } catch (error) {
      // Fallback logger nếu winston fail
      console.error(`Failed to initialize logger for ${serviceName}:`, error);
      this.logger = {
        info: (msg, meta) => console.log(`[INFO] ${serviceName}:`, msg, meta),
        error: (msg, meta) => console.error(`[ERROR] ${serviceName}:`, msg, meta),
        warn: (msg, meta) => console.warn(`[WARN] ${serviceName}:`, msg, meta),
        debug: (msg, meta) => console.log(`[DEBUG] ${serviceName}:`, msg, meta),
        http: (msg, meta) => console.log(`[HTTP] ${serviceName}:`, msg, meta)
      };
    }
  }

  setCorrelationId(id) {
    this.correlationId = id;
    return this;
  }

  info(message, meta = {}) {
    try {
      this.logger.info(message, { ...meta, correlationId: this.correlationId });
    } catch (error) {
      console.log(`[INFO] ${this.serviceName}:`, message, meta);
    }
  }

  error(message, meta = {}) {
    try {
      this.logger.error(message, { ...meta, correlationId: this.correlationId });
    } catch (error) {
      console.error(`[ERROR] ${this.serviceName}:`, message, meta);
    }
  }

  warn(message, meta = {}) {
    try {
      this.logger.warn(message, { ...meta, correlationId: this.correlationId });
    } catch (error) {
      console.warn(`[WARN] ${this.serviceName}:`, message, meta);
    }
  }

  debug(message, meta = {}) {
    try {
      this.logger.debug(message, { ...meta, correlationId: this.correlationId });
    } catch (error) {
      console.log(`[DEBUG] ${this.serviceName}:`, message, meta);
    }
  }

  http(message, meta = {}) {
    try {
      this.logger.http(message, { ...meta, correlationId: this.correlationId });
    } catch (error) {
      console.log(`[HTTP] ${this.serviceName}:`, message, meta);
    }
  }
}

// Tạo logger với error handling
let logger;
try {
  logger = new Logger('shared-lib');
} catch (error) {
  console.error('Failed to create shared-lib logger, using console fallback:', error);
  logger = {
    info: (msg, meta) => console.log('[INFO] shared-lib:', msg, meta),
    error: (msg, meta) => console.error('[ERROR] shared-lib:', msg, meta),
    warn: (msg, meta) => console.warn('[WARN] shared-lib:', msg, meta),
    debug: (msg, meta) => console.log('[DEBUG] shared-lib:', msg, meta),
    http: (msg, meta) => console.log('[HTTP] shared-lib:', msg, meta),
    setCorrelationId: (id) => logger
  };
}

const createLogger = (serviceName) => {
  try {
    return new Logger(serviceName);
  } catch (error) {
    console.error(`Failed to create logger for ${serviceName}, using console fallback:`, error);
    return {
      info: (msg, meta) => console.log(`[INFO] ${serviceName}:`, msg, meta),
      error: (msg, meta) => console.error(`[ERROR] ${serviceName}:`, msg, meta),
      warn: (msg, meta) => console.warn(`[WARN] ${serviceName}:`, msg, meta),
      debug: (msg, meta) => console.log(`[DEBUG] ${serviceName}:`, msg, meta),
      http: (msg, meta) => console.log(`[HTTP] ${serviceName}:`, msg, meta),
      setCorrelationId: (id) => ({ 
        info: (msg, meta) => console.log(`[INFO] ${serviceName}:`, msg, meta),
        error: (msg, meta) => console.error(`[ERROR] ${serviceName}:`, msg, meta),
        warn: (msg, meta) => console.warn(`[WARN] ${serviceName}:`, msg, meta),
        debug: (msg, meta) => console.log(`[DEBUG] ${serviceName}:`, msg, meta),
        http: (msg, meta) => console.log(`[HTTP] ${serviceName}:`, msg, meta)
      })
    };
  }
};

module.exports = { createLogger, logger, generateCorrelationId };